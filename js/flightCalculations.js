/**
 * Flight Time Calculations module for Flight Tracker
 * Handles calculation of flight durations and airport times
 */

const FlightCalculations = {
    /**
     * Airport time estimates in minutes
     */
    AIRPORT_TIMES: {
        DOMESTIC_PRE_DEPARTURE: 120,      // 2 hours before domestic flights
        INTERNATIONAL_PRE_DEPARTURE: 180, // 3 hours before international flights
        POST_ARRIVAL: 30                   // 30 minutes post-arrival for baggage/customs
    },
    
    /**
     * Estimated flight durations between common airport pairs (in minutes)
     * This is a simplified lookup - in production, use a proper API or database
     */
    ESTIMATED_DURATIONS: {
        // US Domestic routes (approximate times)
        'JFK-LAX': 330, 'LAX-JFK': 300,
        'JFK-SFO': 360, 'SFO-JFK': 320,
        'JFK-MIA': 180, 'MIA-JFK': 180,
        'JFK-ORD': 150, 'ORD-JFK': 150,
        'JFK-ATL': 150, 'ATL-JFK': 150,
        'JFK-DFW': 240, 'DFW-JFK': 210,
        'JFK-DEN': 270, 'DEN-JFK': 240,
        'JFK-SEA': 360, 'SEA-JFK': 330,
        'JFK-BOS': 60, 'BOS-JFK': 60,
        'LAX-SFO': 75, 'SFO-LAX': 75,
        'LAX-SEA': 150, 'SEA-LAX': 150,
        'LAX-DEN': 150, 'DEN-LAX': 150,
        'LAX-PHX': 75, 'PHX-LAX': 75,
        'LAX-LAS': 60, 'LAS-LAX': 60,
        'ORD-LAX': 240, 'LAX-ORD': 210,
        'ORD-DFW': 150, 'DFW-ORD': 150,
        'ORD-MIA': 180, 'MIA-ORD': 180,
        'ATL-MIA': 120, 'MIA-ATL': 120,
        'DFW-MIA': 180, 'MIA-DFW': 180,
        
        // International routes (approximate times)
        'JFK-LHR': 420, 'LHR-JFK': 480,
        'JFK-CDG': 450, 'CDG-JFK': 510,
        'JFK-FRA': 480, 'FRA-JFK': 540,
        'LAX-LHR': 600, 'LHR-LAX': 660,
        'LAX-NRT': 720, 'NRT-LAX': 660,
        'LAX-HKG': 900, 'HKG-LAX': 780,
        'LAX-SYD': 900, 'SYD-LAX': 840,
        'SFO-NRT': 660, 'NRT-SFO': 600,
        'ORD-LHR': 480, 'LHR-ORD': 540,
        'MIA-GRU': 540, 'GRU-MIA': 540,
        'JFK-DXB': 780, 'DXB-JFK': 840,
        'LAX-DXB': 960, 'DXB-LAX': 1020
    },
    
    /**
     * Calculate flight duration between two airports
     * @param {string} departure - Departure airport code
     * @param {string} arrival - Arrival airport code
     * @param {string} departureTime - Departure time (HH:MM)
     * @param {string} arrivalTime - Arrival time (HH:MM)
     * @returns {number} Duration in minutes
     */
    calculateFlightDuration: function(departure, arrival, departureTime, arrivalTime) {
        // If we have actual times, calculate from them
        if (departureTime && arrivalTime) {
            const depMinutes = this.timeToMinutes(departureTime);
            const arrMinutes = this.timeToMinutes(arrivalTime);
            
            let duration = arrMinutes - depMinutes;
            
            // Handle overnight flights
            if (duration < 0) {
                duration += 24 * 60;
            }
            
            // Sanity check - if duration seems unreasonable, use estimate
            if (duration > 0 && duration < 1440) { // Less than 24 hours
                return duration;
            }
        }
        
        // Try to get from our estimates
        const routeKey = `${departure.toUpperCase()}-${arrival.toUpperCase()}`;
        if (this.ESTIMATED_DURATIONS[routeKey]) {
            return this.ESTIMATED_DURATIONS[routeKey];
        }
        
        // Calculate rough estimate based on whether it's domestic or international
        const isInternational = Utils.isLikelyInternational(departure, arrival);
        return isInternational ? 480 : 180; // Default: 8 hours international, 3 hours domestic
    },
    
    /**
     * Convert time string to minutes since midnight
     * @param {string} time - Time in HH:MM format
     * @returns {number} Minutes since midnight
     */
    timeToMinutes: function(time) {
        if (!time) return 0;
        const [hours, minutes] = time.split(':').map(n => parseInt(n, 10));
        return hours * 60 + minutes;
    },
    
    /**
     * Calculate pre-departure airport time
     * @param {string} flightType - 'domestic' or 'international'
     * @returns {number} Pre-departure time in minutes
     */
    calculatePreDepartureTime: function(flightType) {
        return flightType === 'international' 
            ? this.AIRPORT_TIMES.INTERNATIONAL_PRE_DEPARTURE 
            : this.AIRPORT_TIMES.DOMESTIC_PRE_DEPARTURE;
    },
    
    /**
     * Calculate post-arrival airport time
     * @param {string} flightType - 'domestic' or 'international'
     * @returns {number} Post-arrival time in minutes
     */
    calculatePostArrivalTime: function(flightType) {
        // Could add extra time for international due to customs/immigration
        const baseTime = this.AIRPORT_TIMES.POST_ARRIVAL;
        return flightType === 'international' ? baseTime + 30 : baseTime;
    },
    
    /**
     * Calculate total airport time for a flight
     * @param {Object} flight - Flight object
     * @returns {number} Total airport time in minutes
     */
    calculateTotalAirportTime: function(flight) {
        const preDeparture = this.calculatePreDepartureTime(flight.flightType);
        const postArrival = this.calculatePostArrivalTime(flight.flightType);
        return preDeparture + postArrival;
    },
    
    /**
     * Calculate summary statistics for all flights
     * @param {Array} flights - Array of flight objects
     * @returns {Object} Summary statistics
     */
    calculateSummary: function(flights) {
        const summary = {
            totalFlights: flights.length,
            totalFlightMinutes: 0,
            domesticFlights: 0,
            internationalFlights: 0,
            domesticPreDepartureMinutes: 0,
            internationalPreDepartureMinutes: 0,
            postArrivalMinutes: 0,
            totalAirportMinutes: 0,
            totalTravelMinutes: 0
        };
        
        if (!flights || flights.length === 0) {
            return summary;
        }
        
        flights.forEach(flight => {
            // Calculate flight duration
            let flightDuration;
            if (flight.duration && flight.duration > 0) {
                flightDuration = flight.duration;
            } else {
                flightDuration = this.calculateFlightDuration(
                    flight.departureAirport,
                    flight.arrivalAirport,
                    flight.departureTime,
                    flight.arrivalTime
                );
            }
            
            summary.totalFlightMinutes += flightDuration;
            
            // Count flight types
            if (flight.flightType === 'international') {
                summary.internationalFlights++;
                summary.internationalPreDepartureMinutes += this.AIRPORT_TIMES.INTERNATIONAL_PRE_DEPARTURE;
                summary.postArrivalMinutes += this.calculatePostArrivalTime('international');
            } else {
                summary.domesticFlights++;
                summary.domesticPreDepartureMinutes += this.AIRPORT_TIMES.DOMESTIC_PRE_DEPARTURE;
                summary.postArrivalMinutes += this.calculatePostArrivalTime('domestic');
            }
        });
        
        // Calculate totals
        summary.totalAirportMinutes = summary.domesticPreDepartureMinutes + 
                                      summary.internationalPreDepartureMinutes + 
                                      summary.postArrivalMinutes;
        
        summary.totalTravelMinutes = summary.totalFlightMinutes + summary.totalAirportMinutes;
        
        return summary;
    },
    
    /**
     * Get flight duration for a single flight
     * @param {Object} flight - Flight object
     * @returns {number} Duration in minutes
     */
    getFlightDuration: function(flight) {
        if (flight.duration && flight.duration > 0) {
            return flight.duration;
        }
        
        return this.calculateFlightDuration(
            flight.departureAirport,
            flight.arrivalAirport,
            flight.departureTime,
            flight.arrivalTime
        );
    },
    
    /**
     * Format summary for display
     * @param {Object} summary - Summary object from calculateSummary
     * @returns {Object} Formatted summary with string values
     */
    formatSummary: function(summary) {
        return {
            totalFlights: summary.totalFlights,
            totalFlightHours: Utils.formatDuration(summary.totalFlightMinutes),
            totalAirportHours: Utils.formatDuration(summary.totalAirportMinutes),
            totalTravelTime: Utils.formatDuration(summary.totalTravelMinutes),
            domesticPreTime: Utils.formatDuration(summary.domesticPreDepartureMinutes),
            internationalPreTime: Utils.formatDuration(summary.internationalPreDepartureMinutes),
            postArrivalTime: Utils.formatDuration(summary.postArrivalMinutes),
            domesticFlights: summary.domesticFlights,
            internationalFlights: summary.internationalFlights
        };
    },
    
    /**
     * Estimate when to arrive at airport
     * @param {string} departureTime - Departure time (HH:MM)
     * @param {string} flightType - 'domestic' or 'international'
     * @returns {string} Recommended arrival time at airport (HH:MM)
     */
    estimateAirportArrival: function(departureTime, flightType) {
        if (!departureTime) return null;
        
        const depMinutes = this.timeToMinutes(departureTime);
        const preDeparture = this.calculatePreDepartureTime(flightType);
        
        let arrivalMinutes = depMinutes - preDeparture;
        if (arrivalMinutes < 0) {
            arrivalMinutes += 24 * 60;
        }
        
        const hours = Math.floor(arrivalMinutes / 60);
        const minutes = arrivalMinutes % 60;
        
        return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
    }
};
