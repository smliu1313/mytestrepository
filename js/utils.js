/**
 * Utility functions for Flight Tracker
 */

const Utils = {
    /**
     * Format minutes to hours and minutes string
     * @param {number} totalMinutes - Total minutes
     * @returns {string} Formatted string like "5h 30m"
     */
    formatDuration: function(totalMinutes) {
        if (!totalMinutes || totalMinutes < 0) {
            return '0h 0m';
        }
        
        const hours = Math.floor(totalMinutes / 60);
        const minutes = Math.round(totalMinutes % 60);
        
        return `${hours}h ${minutes}m`;
    },
    
    /**
     * Format date to readable string
     * @param {string} dateString - ISO date string
     * @returns {string} Formatted date like "Jan 15, 2025"
     */
    formatDate: function(dateString) {
        if (!dateString) return '';
        
        const date = new Date(dateString);
        const options = { month: 'short', day: 'numeric', year: 'numeric' };
        return date.toLocaleDateString('en-US', options);
    },
    
    /**
     * Format time to readable string
     * @param {string} timeString - Time string in HH:MM format
     * @returns {string} Formatted time like "10:30 AM"
     */
    formatTime: function(timeString) {
        if (!timeString) return '';
        
        const [hours, minutes] = timeString.split(':');
        const hour = parseInt(hours, 10);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const hour12 = hour % 12 || 12;
        
        return `${hour12}:${minutes} ${ampm}`;
    },
    
    /**
     * Show toast notification
     * @param {string} message - Message to display
     * @param {string} type - Type: 'success', 'error', 'info', 'warning'
     * @param {number} duration - Duration in milliseconds (default 3000)
     */
    showToast: function(message, type = 'info', duration = 3000) {
        const container = document.getElementById('toast-container');
        if (!container) return;
        
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        
        container.appendChild(toast);
        
        // Auto remove after duration
        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease forwards';
            setTimeout(() => {
                container.removeChild(toast);
            }, 300);
        }, duration);
    },
    
    /**
     * Validate airline code format
     * @param {string} code - Airline code to validate
     * @returns {boolean} True if valid
     */
    validateAirlineCode: function(code) {
        if (!code) return false;
        // Airline codes are typically 2-3 uppercase letters
        return /^[A-Z0-9]{2,3}$/i.test(code.trim());
    },
    
    /**
     * Validate flight number format
     * @param {string} number - Flight number to validate
     * @returns {boolean} True if valid
     */
    validateFlightNumber: function(number) {
        if (!number) return false;
        // Flight numbers are typically 1-4 digits, sometimes with a letter suffix
        return /^[0-9]{1,4}[A-Z]?$/i.test(number.trim());
    },
    
    /**
     * Validate airport code format
     * @param {string} code - Airport code to validate
     * @returns {boolean} True if valid
     */
    validateAirportCode: function(code) {
        if (!code) return false;
        // IATA codes are 3 letters, ICAO codes are 4 letters
        return /^[A-Z]{3,4}$/i.test(code.trim());
    },
    
    /**
     * Sanitize input string
     * @param {string} input - Input string to sanitize
     * @returns {string} Sanitized string
     */
    sanitizeInput: function(input) {
        if (!input) return '';
        return input.trim().replace(/[<>]/g, '');
    },
    
    /**
     * Capitalize first letter of each word
     * @param {string} str - String to capitalize
     * @returns {string} Capitalized string
     */
    capitalize: function(str) {
        if (!str) return '';
        return str.split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join(' ');
    },
    
    /**
     * Check if a flight is international based on airport codes
     * Simple heuristic: compare first letters of airport codes
     * This is a simplified version - in production, use a proper airport database
     * @param {string} departure - Departure airport code
     * @param {string} arrival - Arrival airport code
     * @returns {boolean} True if likely international
     */
    isLikelyInternational: function(departure, arrival) {
        // US domestic airport codes that start with certain letters
        const usAirportPatterns = ['JFK', 'LAX', 'ORD', 'ATL', 'DFW', 'DEN', 'SFO', 'SEA', 'MIA', 'BOS', 
                                   'LAS', 'PHX', 'MCO', 'EWR', 'CLT', 'MSP', 'DTW', 'PHL', 'LGA', 'IAD',
                                   'DCA', 'SAN', 'SLC', 'HOU', 'IAH', 'AUS', 'TPA', 'PDX', 'BNA', 'STL'];
        
        const depUpper = departure.toUpperCase();
        const arrUpper = arrival.toUpperCase();
        
        const depIsUS = usAirportPatterns.some(code => depUpper === code) || 
                        (depUpper.length === 3 && /^[KMOP]/.test(depUpper));
        const arrIsUS = usAirportPatterns.some(code => arrUpper === code) || 
                        (arrUpper.length === 3 && /^[KMOP]/.test(arrUpper));
        
        // If both are clearly US airports, it's domestic
        // If either appears to be non-US, consider it international
        return !(depIsUS && arrIsUS);
    },
    
    /**
     * Debounce function to limit rate of execution
     * @param {Function} func - Function to debounce
     * @param {number} wait - Wait time in milliseconds
     * @returns {Function} Debounced function
     */
    debounce: function(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    
    /**
     * Generate HTML-safe ID from string
     * @param {string} str - Input string
     * @returns {string} HTML-safe ID
     */
    generateSafeId: function(str) {
        if (!str) return '';
        return str.toLowerCase().replace(/[^a-z0-9]/g, '-');
    },
    
    /**
     * Get current date in YYYY-MM-DD format
     * @returns {string} Current date string
     */
    getCurrentDate: function() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    },
    
    /**
     * Parse date string to Date object
     * @param {string} dateStr - Date string in various formats
     * @returns {Date|null} Date object or null if invalid
     */
    parseDate: function(dateStr) {
        if (!dateStr) return null;
        
        // Try parsing as ISO format first
        let date = new Date(dateStr);
        if (!isNaN(date.getTime())) {
            return date;
        }
        
        // Try common formats
        const formats = [
            /(\w+)\s+(\d{1,2}),?\s+(\d{4})/,  // January 15, 2025
            /(\d{1,2})\/(\d{1,2})\/(\d{4})/,   // 01/15/2025 or 1/15/2025
            /(\d{4})-(\d{2})-(\d{2})/          // 2025-01-15
        ];
        
        for (const format of formats) {
            const match = dateStr.match(format);
            if (match) {
                if (format === formats[0]) {
                    date = new Date(`${match[1]} ${match[2]}, ${match[3]}`);
                } else if (format === formats[1]) {
                    date = new Date(parseInt(match[3]), parseInt(match[1]) - 1, parseInt(match[2]));
                } else {
                    date = new Date(parseInt(match[1]), parseInt(match[2]) - 1, parseInt(match[3]));
                }
                if (!isNaN(date.getTime())) {
                    return date;
                }
            }
        }
        
        return null;
    }
};
