/**
 * Email Parser module for Flight Tracker
 * Parses flight booking confirmation emails to extract flight details
 */

const EmailParser = {
    /**
     * Common airline codes and their full names
     */
    airlines: {
        'AA': 'American Airlines',
        'UA': 'United Airlines',
        'DL': 'Delta Air Lines',
        'WN': 'Southwest Airlines',
        'B6': 'JetBlue Airways',
        'AS': 'Alaska Airlines',
        'NK': 'Spirit Airlines',
        'F9': 'Frontier Airlines',
        'HA': 'Hawaiian Airlines',
        'G4': 'Allegiant Air',
        'SY': 'Sun Country Airlines',
        'BA': 'British Airways',
        'AF': 'Air France',
        'LH': 'Lufthansa',
        'AC': 'Air Canada',
        'EK': 'Emirates',
        'QF': 'Qantas',
        'CX': 'Cathay Pacific',
        'SQ': 'Singapore Airlines',
        'JL': 'Japan Airlines',
        'NH': 'All Nippon Airways'
    },
    
    /**
     * Parse email content to extract flight information
     * @param {string} emailContent - Raw email content
     * @returns {Object|null} Parsed flight data or null if parsing failed
     */
    parseEmail: function(emailContent) {
        if (!emailContent || typeof emailContent !== 'string') {
            return null;
        }
        
        const content = emailContent.toUpperCase();
        const originalContent = emailContent;
        
        const result = {
            airlineCode: null,
            flightNumber: null,
            departureAirport: null,
            arrivalAirport: null,
            flightDate: null,
            departureTime: null,
            arrivalTime: null,
            flightType: 'domestic',
            confidence: 0,
            parsedFields: []
        };
        
        // Extract airline code and flight number
        const flightInfo = this.extractFlightInfo(content, originalContent);
        if (flightInfo) {
            result.airlineCode = flightInfo.airlineCode;
            result.flightNumber = flightInfo.flightNumber;
            result.parsedFields.push('flightInfo');
            result.confidence += 25;
        }
        
        // Extract airports
        const airports = this.extractAirports(content);
        if (airports) {
            result.departureAirport = airports.departure;
            result.arrivalAirport = airports.arrival;
            result.parsedFields.push('airports');
            result.confidence += 25;
            
            // Determine if international
            if (airports.departure && airports.arrival) {
                result.flightType = Utils.isLikelyInternational(airports.departure, airports.arrival) 
                    ? 'international' 
                    : 'domestic';
            }
        }
        
        // Extract date
        const date = this.extractDate(originalContent);
        if (date) {
            result.flightDate = date;
            result.parsedFields.push('date');
            result.confidence += 25;
        }
        
        // Extract times
        const times = this.extractTimes(originalContent);
        if (times) {
            result.departureTime = times.departure;
            result.arrivalTime = times.arrival;
            result.parsedFields.push('times');
            result.confidence += 25;
        }
        
        // Return null if we couldn't extract minimum required info
        if (!result.airlineCode && !result.departureAirport) {
            return null;
        }
        
        return result;
    },
    
    /**
     * Extract flight number and airline code from email content
     * @param {string} content - Uppercase email content
     * @param {string} originalContent - Original email content
     * @returns {Object|null} Object with airlineCode and flightNumber
     */
    extractFlightInfo: function(content, originalContent) {
        // Common patterns for flight numbers
        const patterns = [
            // "Flight: AA 1234" or "Flight AA1234" or "Flight #AA1234"
            /FLIGHT[:\s#]*([A-Z]{2})\s*(\d{1,4}[A-Z]?)/i,
            // "AA 1234" or "AA1234" standalone
            /\b([A-Z]{2})\s*(\d{1,4}[A-Z]?)\b/,
            // "Flight Number: 1234" with airline mentioned separately
            /FLIGHT\s*(NUMBER|NO\.?|#)?[:\s]*(\d{1,4}[A-Z]?)/i,
            // "American Airlines Flight 1234"
            /(?:AMERICAN|UNITED|DELTA|SOUTHWEST|JETBLUE|ALASKA|SPIRIT|FRONTIER|HAWAIIAN)\s*(?:AIRLINES?)?\s*(?:FLIGHT)?\s*#?\s*(\d{1,4}[A-Z]?)/i
        ];
        
        for (const pattern of patterns) {
            const match = content.match(pattern);
            if (match) {
                if (match[1] && match[2] && /^[A-Z]{2}$/i.test(match[1])) {
                    return {
                        airlineCode: match[1].toUpperCase(),
                        flightNumber: match[2].replace(/\D/g, '')
                    };
                } else if (match[1] && /^\d+$/.test(match[1])) {
                    // Only flight number found, try to find airline separately
                    const airline = this.extractAirlineFromContext(content);
                    if (airline) {
                        return {
                            airlineCode: airline,
                            flightNumber: match[1]
                        };
                    }
                }
            }
        }
        
        // Try to find any 2-letter code followed by numbers
        const simpleMatch = content.match(/\b([A-Z]{2})[\s-]?(\d{1,4})\b/);
        if (simpleMatch && this.airlines[simpleMatch[1]]) {
            return {
                airlineCode: simpleMatch[1],
                flightNumber: simpleMatch[2]
            };
        }
        
        return null;
    },
    
    /**
     * Extract airline code from context when only flight number is found
     * @param {string} content - Email content
     * @returns {string|null} Airline code
     */
    extractAirlineFromContext: function(content) {
        const airlineNames = {
            'AMERICAN': 'AA',
            'UNITED': 'UA',
            'DELTA': 'DL',
            'SOUTHWEST': 'WN',
            'JETBLUE': 'B6',
            'ALASKA': 'AS',
            'SPIRIT': 'NK',
            'FRONTIER': 'F9',
            'HAWAIIAN': 'HA',
            'BRITISH': 'BA',
            'AIR FRANCE': 'AF',
            'LUFTHANSA': 'LH',
            'AIR CANADA': 'AC',
            'EMIRATES': 'EK',
            'QANTAS': 'QF',
            'SINGAPORE': 'SQ'
        };
        
        for (const [name, code] of Object.entries(airlineNames)) {
            if (content.includes(name)) {
                return code;
            }
        }
        
        return null;
    },
    
    /**
     * Extract departure and arrival airports from email content
     * @param {string} content - Uppercase email content
     * @returns {Object|null} Object with departure and arrival airport codes
     */
    extractAirports: function(content) {
        const patterns = [
            // "From: JFK To: LAX" or "FROM JFK TO LAX"
            /FROM[:\s]+([A-Z]{3,4})\s+(?:TO|→|->|-)\s*[:\s]*([A-Z]{3,4})/i,
            // "JFK → LAX" or "JFK -> LAX" or "JFK - LAX"
            /\b([A-Z]{3,4})\s*(?:→|->|-|TO)\s*([A-Z]{3,4})\b/i,
            // "Departing: JFK ... Arriving: LAX"
            /DEPART(?:ING|URE)?[:\s]+([A-Z]{3,4})[\s\S]*?ARRIV(?:ING|AL)?[:\s]+([A-Z]{3,4})/i,
            // "Origin: JFK Destination: LAX"
            /ORIGIN[:\s]+([A-Z]{3,4})[\s\S]*?DESTINATION[:\s]+([A-Z]{3,4})/i
        ];
        
        for (const pattern of patterns) {
            const match = content.match(pattern);
            if (match) {
                return {
                    departure: match[1].toUpperCase(),
                    arrival: match[2].toUpperCase()
                };
            }
        }
        
        // Look for common airport codes in sequence
        const airportCodes = content.match(/\b([A-Z]{3})\b/g);
        if (airportCodes && airportCodes.length >= 2) {
            // Filter to likely airport codes (common patterns)
            const commonAirports = ['JFK', 'LAX', 'ORD', 'ATL', 'DFW', 'DEN', 'SFO', 'SEA', 'MIA', 'BOS',
                                    'LAS', 'PHX', 'MCO', 'EWR', 'CLT', 'MSP', 'DTW', 'PHL', 'LGA', 'IAD',
                                    'LHR', 'CDG', 'FRA', 'AMS', 'HKG', 'SIN', 'NRT', 'ICN', 'SYD', 'DXB'];
            
            const foundAirports = airportCodes.filter(code => commonAirports.includes(code));
            if (foundAirports.length >= 2) {
                return {
                    departure: foundAirports[0],
                    arrival: foundAirports[1]
                };
            }
        }
        
        return null;
    },
    
    /**
     * Extract flight date from email content
     * @param {string} content - Original email content
     * @returns {string|null} Date in YYYY-MM-DD format
     */
    extractDate: function(content) {
        const patterns = [
            // "Date: January 15, 2025" or "January 15, 2025"
            /(?:DATE|DEPART(?:URE)?|FLIGHT DATE)[:\s]*(\w+\s+\d{1,2},?\s+\d{4})/i,
            /\b((?:JANUARY|FEBRUARY|MARCH|APRIL|MAY|JUNE|JULY|AUGUST|SEPTEMBER|OCTOBER|NOVEMBER|DECEMBER)\s+\d{1,2},?\s+\d{4})\b/i,
            // "01/15/2025" or "1/15/2025"
            /(?:DATE|DEPART(?:URE)?)[:\s]*(\d{1,2}\/\d{1,2}\/\d{4})/i,
            /\b(\d{1,2}\/\d{1,2}\/\d{4})\b/,
            // "2025-01-15"
            /\b(\d{4}-\d{2}-\d{2})\b/,
            // "15 January 2025"
            /\b(\d{1,2}\s+(?:JANUARY|FEBRUARY|MARCH|APRIL|MAY|JUNE|JULY|AUGUST|SEPTEMBER|OCTOBER|NOVEMBER|DECEMBER)\s+\d{4})\b/i
        ];
        
        for (const pattern of patterns) {
            const match = content.match(pattern);
            if (match) {
                const parsedDate = Utils.parseDate(match[1]);
                if (parsedDate) {
                    const year = parsedDate.getFullYear();
                    const month = String(parsedDate.getMonth() + 1).padStart(2, '0');
                    const day = String(parsedDate.getDate()).padStart(2, '0');
                    return `${year}-${month}-${day}`;
                }
            }
        }
        
        return null;
    },
    
    /**
     * Extract departure and arrival times from email content
     * @param {string} content - Original email content
     * @returns {Object|null} Object with departure and arrival times in HH:MM format
     */
    extractTimes: function(content) {
        const result = {
            departure: null,
            arrival: null
        };
        
        // Look for departure time
        const departurePatterns = [
            /DEPART(?:URE|S)?[:\s]+(?:AT\s+)?(\d{1,2}:\d{2})\s*(AM|PM)?/i,
            /DEPART(?:URE|S)?[:\s]+(?:AT\s+)?(\d{1,2})\s*(AM|PM)/i,
            /LEAVES?[:\s]+(?:AT\s+)?(\d{1,2}:\d{2})\s*(AM|PM)?/i
        ];
        
        for (const pattern of departurePatterns) {
            const match = content.match(pattern);
            if (match) {
                result.departure = this.normalizeTime(match[1], match[2]);
                break;
            }
        }
        
        // Look for arrival time
        const arrivalPatterns = [
            /ARRIV(?:AL|ES?)?[:\s]+(?:AT\s+)?(\d{1,2}:\d{2})\s*(AM|PM)?/i,
            /ARRIV(?:AL|ES?)?[:\s]+(?:AT\s+)?(\d{1,2})\s*(AM|PM)/i,
            /LANDS?[:\s]+(?:AT\s+)?(\d{1,2}:\d{2})\s*(AM|PM)?/i
        ];
        
        for (const pattern of arrivalPatterns) {
            const match = content.match(pattern);
            if (match) {
                result.arrival = this.normalizeTime(match[1], match[2]);
                break;
            }
        }
        
        // Try to find any time patterns if specific patterns didn't match
        if (!result.departure && !result.arrival) {
            const timePattern = /(\d{1,2}:\d{2})\s*(AM|PM)/gi;
            const times = [];
            let match;
            
            while ((match = timePattern.exec(content)) !== null) {
                times.push(this.normalizeTime(match[1], match[2]));
            }
            
            if (times.length >= 2) {
                result.departure = times[0];
                result.arrival = times[1];
            } else if (times.length === 1) {
                result.departure = times[0];
            }
        }
        
        return (result.departure || result.arrival) ? result : null;
    },
    
    /**
     * Normalize time to 24-hour HH:MM format
     * @param {string} time - Time string (can be HH:MM or just HH)
     * @param {string} ampm - AM/PM indicator
     * @returns {string} Time in HH:MM format
     */
    normalizeTime: function(time, ampm) {
        let hours, minutes;
        
        if (time.includes(':')) {
            [hours, minutes] = time.split(':').map(n => parseInt(n, 10));
        } else {
            hours = parseInt(time, 10);
            minutes = 0;
        }
        
        if (ampm) {
            ampm = ampm.toUpperCase();
            if (ampm === 'PM' && hours < 12) {
                hours += 12;
            } else if (ampm === 'AM' && hours === 12) {
                hours = 0;
            }
        }
        
        return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
    },
    
    /**
     * Get airline name from code
     * @param {string} code - Airline code
     * @returns {string} Airline name or code if not found
     */
    getAirlineName: function(code) {
        return this.airlines[code] || code;
    },
    
    /**
     * Validate parsed flight data
     * @param {Object} parsedData - Parsed flight data object
     * @returns {Object} Validation result with isValid and errors array
     */
    validateParsedData: function(parsedData) {
        const errors = [];
        
        if (!parsedData) {
            return { isValid: false, errors: ['No data to validate'] };
        }
        
        if (!parsedData.airlineCode) {
            errors.push('Airline code not found');
        } else if (!Utils.validateAirlineCode(parsedData.airlineCode)) {
            errors.push('Invalid airline code format');
        }
        
        if (!parsedData.flightNumber) {
            errors.push('Flight number not found');
        }
        
        if (!parsedData.departureAirport) {
            errors.push('Departure airport not found');
        } else if (!Utils.validateAirportCode(parsedData.departureAirport)) {
            errors.push('Invalid departure airport code');
        }
        
        if (!parsedData.arrivalAirport) {
            errors.push('Arrival airport not found');
        } else if (!Utils.validateAirportCode(parsedData.arrivalAirport)) {
            errors.push('Invalid arrival airport code');
        }
        
        if (!parsedData.flightDate) {
            errors.push('Flight date not found');
        }
        
        return {
            isValid: errors.length === 0,
            errors: errors
        };
    }
};
