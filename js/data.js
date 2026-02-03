/**
 * Data management module for Flight Tracker
 * Handles data persistence using localStorage
 */

const FlightData = {
    STORAGE_KEY: 'flight_tracker_data',
    
    /**
     * Get all flights from localStorage
     * @returns {Array} Array of flight objects
     */
    getAllFlights: function() {
        const data = localStorage.getItem(this.STORAGE_KEY);
        if (!data) {
            return [];
        }
        try {
            return JSON.parse(data);
        } catch (e) {
            console.error('Error parsing flight data:', e);
            return [];
        }
    },
    
    /**
     * Save all flights to localStorage
     * @param {Array} flights - Array of flight objects
     */
    saveFlights: function(flights) {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(flights));
            return true;
        } catch (e) {
            console.error('Error saving flight data:', e);
            return false;
        }
    },
    
    /**
     * Add a new flight
     * @param {Object} flight - Flight object to add
     * @returns {Object} The added flight with generated ID
     */
    addFlight: function(flight) {
        const flights = this.getAllFlights();
        
        // Generate unique ID
        flight.id = this.generateId();
        flight.createdAt = new Date().toISOString();
        
        flights.push(flight);
        this.saveFlights(flights);
        
        return flight;
    },
    
    /**
     * Get a single flight by ID
     * @param {string} id - Flight ID
     * @returns {Object|null} Flight object or null if not found
     */
    getFlightById: function(id) {
        const flights = this.getAllFlights();
        return flights.find(flight => flight.id === id) || null;
    },
    
    /**
     * Update an existing flight
     * @param {string} id - Flight ID to update
     * @param {Object} updates - Object containing fields to update
     * @returns {Object|null} Updated flight or null if not found
     */
    updateFlight: function(id, updates) {
        const flights = this.getAllFlights();
        const index = flights.findIndex(flight => flight.id === id);
        
        if (index === -1) {
            return null;
        }
        
        flights[index] = { ...flights[index], ...updates, updatedAt: new Date().toISOString() };
        this.saveFlights(flights);
        
        return flights[index];
    },
    
    /**
     * Delete a flight by ID
     * @param {string} id - Flight ID to delete
     * @returns {boolean} True if deleted, false if not found
     */
    deleteFlight: function(id) {
        const flights = this.getAllFlights();
        const index = flights.findIndex(flight => flight.id === id);
        
        if (index === -1) {
            return false;
        }
        
        flights.splice(index, 1);
        this.saveFlights(flights);
        
        return true;
    },
    
    /**
     * Search flights by query string
     * @param {string} query - Search query
     * @returns {Array} Filtered array of flights
     */
    searchFlights: function(query) {
        const flights = this.getAllFlights();
        const lowerQuery = query.toLowerCase();
        
        return flights.filter(flight => {
            return (
                flight.airlineCode.toLowerCase().includes(lowerQuery) ||
                flight.flightNumber.toLowerCase().includes(lowerQuery) ||
                flight.departureAirport.toLowerCase().includes(lowerQuery) ||
                flight.arrivalAirport.toLowerCase().includes(lowerQuery) ||
                (flight.airlineCode + flight.flightNumber).toLowerCase().includes(lowerQuery)
            );
        });
    },
    
    /**
     * Sort flights by specified criteria
     * @param {Array} flights - Array of flights to sort
     * @param {string} sortBy - Sort criteria: 'date-desc', 'date-asc', 'airline'
     * @returns {Array} Sorted array of flights
     */
    sortFlights: function(flights, sortBy) {
        const sortedFlights = [...flights];
        
        switch (sortBy) {
            case 'date-desc':
                sortedFlights.sort((a, b) => new Date(b.flightDate) - new Date(a.flightDate));
                break;
            case 'date-asc':
                sortedFlights.sort((a, b) => new Date(a.flightDate) - new Date(b.flightDate));
                break;
            case 'airline':
                sortedFlights.sort((a, b) => {
                    const airlineCompare = a.airlineCode.localeCompare(b.airlineCode);
                    if (airlineCompare !== 0) return airlineCompare;
                    return a.flightNumber.localeCompare(b.flightNumber);
                });
                break;
        }
        
        return sortedFlights;
    },
    
    /**
     * Generate a unique ID
     * @returns {string} Unique identifier
     */
    generateId: function() {
        return 'flight_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    },
    
    /**
     * Clear all flight data
     * @returns {boolean} True if cleared successfully
     */
    clearAllData: function() {
        try {
            localStorage.removeItem(this.STORAGE_KEY);
            return true;
        } catch (e) {
            console.error('Error clearing flight data:', e);
            return false;
        }
    },
    
    /**
     * Export all flight data as JSON string
     * @returns {string} JSON string of all flight data
     */
    exportData: function() {
        const flights = this.getAllFlights();
        return JSON.stringify(flights, null, 2);
    },
    
    /**
     * Import flight data from JSON string
     * @param {string} jsonData - JSON string containing flight data
     * @returns {boolean} True if imported successfully
     */
    importData: function(jsonData) {
        try {
            const flights = JSON.parse(jsonData);
            if (!Array.isArray(flights)) {
                throw new Error('Invalid data format');
            }
            this.saveFlights(flights);
            return true;
        } catch (e) {
            console.error('Error importing flight data:', e);
            return false;
        }
    }
};
