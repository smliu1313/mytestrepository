/**
 * Main Application module for Flight Tracker
 * Handles UI interactions and application logic
 */

const App = {
    // Current state
    currentTab: 'dashboard',
    flightToDelete: null,
    parsedFlightData: null,
    
    /**
     * Initialize the application
     */
    init: function() {
        this.bindEvents();
        this.setDefaultDate();
        this.updateDashboard();
        this.renderFlightsList();
    },
    
    /**
     * Bind all event listeners
     */
    bindEvents: function() {
        // Tab navigation
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e.target.dataset.tab));
        });
        
        // Add flight form
        const addFlightForm = document.getElementById('add-flight-form');
        if (addFlightForm) {
            addFlightForm.addEventListener('submit', (e) => this.handleAddFlight(e));
        }
        
        // Search and sort
        const searchInput = document.getElementById('search-flights');
        const sortSelect = document.getElementById('sort-flights');
        
        if (searchInput) {
            searchInput.addEventListener('input', Utils.debounce(() => this.renderFlightsList(), 300));
        }
        
        if (sortSelect) {
            sortSelect.addEventListener('change', () => this.renderFlightsList());
        }
        
        // Email parsing
        const parseEmailBtn = document.getElementById('parse-email-btn');
        if (parseEmailBtn) {
            parseEmailBtn.addEventListener('click', () => this.handleParseEmail());
        }
        
        const importFlightBtn = document.getElementById('import-flight-btn');
        if (importFlightBtn) {
            importFlightBtn.addEventListener('click', () => this.handleImportFlight());
        }
        
        const cancelImportBtn = document.getElementById('cancel-import-btn');
        if (cancelImportBtn) {
            cancelImportBtn.addEventListener('click', () => this.cancelImport());
        }
        
        // Delete modal
        const confirmDeleteBtn = document.getElementById('confirm-delete-btn');
        const cancelDeleteBtn = document.getElementById('cancel-delete-btn');
        
        if (confirmDeleteBtn) {
            confirmDeleteBtn.addEventListener('click', () => this.confirmDelete());
        }
        
        if (cancelDeleteBtn) {
            cancelDeleteBtn.addEventListener('click', () => this.cancelDelete());
        }
        
        // Close modal on background click
        const deleteModal = document.getElementById('delete-modal');
        if (deleteModal) {
            deleteModal.addEventListener('click', (e) => {
                if (e.target === deleteModal) {
                    this.cancelDelete();
                }
            });
        }
        
        // Flight type auto-detection
        const departureAirport = document.getElementById('departure-airport');
        const arrivalAirport = document.getElementById('arrival-airport');
        
        if (departureAirport && arrivalAirport) {
            const detectFlightType = () => {
                const dep = departureAirport.value.trim();
                const arr = arrivalAirport.value.trim();
                if (dep.length >= 3 && arr.length >= 3) {
                    const flightTypeSelect = document.getElementById('flight-type');
                    if (flightTypeSelect) {
                        flightTypeSelect.value = Utils.isLikelyInternational(dep, arr) 
                            ? 'international' 
                            : 'domestic';
                    }
                }
            };
            
            departureAirport.addEventListener('blur', detectFlightType);
            arrivalAirport.addEventListener('blur', detectFlightType);
        }
    },
    
    /**
     * Set default date to today
     */
    setDefaultDate: function() {
        const dateInput = document.getElementById('flight-date');
        if (dateInput) {
            dateInput.value = Utils.getCurrentDate();
        }
    },
    
    /**
     * Switch between tabs
     * @param {string} tabId - ID of tab to switch to
     */
    switchTab: function(tabId) {
        // Update current tab
        this.currentTab = tabId;
        
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tabId);
        });
        
        // Update tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.toggle('active', content.id === tabId);
        });
        
        // Refresh content based on tab
        if (tabId === 'dashboard') {
            this.updateDashboard();
        } else if (tabId === 'flights') {
            this.renderFlightsList();
        }
    },
    
    /**
     * Update dashboard statistics
     */
    updateDashboard: function() {
        const flights = FlightData.getAllFlights();
        const summary = FlightCalculations.calculateSummary(flights);
        const formatted = FlightCalculations.formatSummary(summary);
        
        // Update dashboard cards
        this.updateElement('total-flights', formatted.totalFlights);
        this.updateElement('total-flight-hours', formatted.totalFlightHours);
        this.updateElement('total-airport-hours', formatted.totalAirportHours);
        this.updateElement('total-travel-time', formatted.totalTravelTime);
        
        // Update breakdown
        this.updateElement('domestic-pre-time', formatted.domesticPreTime);
        this.updateElement('international-pre-time', formatted.internationalPreTime);
        this.updateElement('inflight-time', formatted.totalFlightHours);
        this.updateElement('post-arrival-time', formatted.postArrivalTime);
    },
    
    /**
     * Update element text content safely
     * @param {string} id - Element ID
     * @param {string} value - New text content
     */
    updateElement: function(id, value) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
        }
    },
    
    /**
     * Render the flights list
     */
    renderFlightsList: function() {
        const container = document.getElementById('flights-list');
        if (!container) return;
        
        // Get search and sort values
        const searchQuery = document.getElementById('search-flights')?.value || '';
        const sortBy = document.getElementById('sort-flights')?.value || 'date-desc';
        
        // Get and filter flights
        let flights = searchQuery 
            ? FlightData.searchFlights(searchQuery)
            : FlightData.getAllFlights();
        
        // Sort flights
        flights = FlightData.sortFlights(flights, sortBy);
        
        // Render
        if (flights.length === 0) {
            container.innerHTML = '<p class="no-flights">No flights recorded yet. Add your first flight!</p>';
            return;
        }
        
        container.innerHTML = flights.map(flight => this.createFlightCard(flight)).join('');
        
        // Bind delete buttons
        container.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const flightId = e.target.dataset.flightId;
                this.showDeleteModal(flightId);
            });
        });
    },
    
    /**
     * Create HTML for a flight card
     * @param {Object} flight - Flight object
     * @returns {string} HTML string
     */
    createFlightCard: function(flight) {
        const duration = FlightCalculations.getFlightDuration(flight);
        const formattedDuration = Utils.formatDuration(duration);
        const formattedDate = Utils.formatDate(flight.flightDate);
        const departureTime = flight.departureTime ? Utils.formatTime(flight.departureTime) : '';
        const arrivalTime = flight.arrivalTime ? Utils.formatTime(flight.arrivalTime) : '';
        
        return `
            <div class="flight-card" data-flight-id="${flight.id}">
                <div class="flight-info">
                    <div class="flight-route">
                        <span class="airport">${flight.departureAirport}</span>
                        <span class="arrow">→</span>
                        <span class="airport">${flight.arrivalAirport}</span>
                    </div>
                    <div class="flight-details">
                        <span>📅 ${formattedDate}</span>
                        ${departureTime ? `<span>🛫 ${departureTime}</span>` : ''}
                        ${arrivalTime ? `<span>🛬 ${arrivalTime}</span>` : ''}
                        <span>⏱️ ${formattedDuration}</span>
                    </div>
                </div>
                <div class="flight-meta">
                    <span class="flight-number">${flight.airlineCode} ${flight.flightNumber}</span>
                    <span class="flight-type-badge ${flight.flightType}">${flight.flightType}</span>
                    <div class="flight-actions">
                        <button class="btn-delete" data-flight-id="${flight.id}">Delete</button>
                    </div>
                </div>
            </div>
        `;
    },
    
    /**
     * Handle add flight form submission
     * @param {Event} e - Form submit event
     */
    handleAddFlight: function(e) {
        e.preventDefault();
        
        // Get form values
        const airlineCode = Utils.sanitizeInput(document.getElementById('airline-code')?.value).toUpperCase();
        const flightNumber = Utils.sanitizeInput(document.getElementById('flight-number')?.value);
        const departureAirport = Utils.sanitizeInput(document.getElementById('departure-airport')?.value).toUpperCase();
        const arrivalAirport = Utils.sanitizeInput(document.getElementById('arrival-airport')?.value).toUpperCase();
        const flightDate = document.getElementById('flight-date')?.value;
        const departureTime = document.getElementById('departure-time')?.value;
        const arrivalTime = document.getElementById('arrival-time')?.value;
        const flightType = document.getElementById('flight-type')?.value || 'domestic';
        const duration = parseInt(document.getElementById('flight-duration')?.value, 10) || 0;
        
        // Validate
        const errors = [];
        
        if (!Utils.validateAirlineCode(airlineCode)) {
            errors.push('Please enter a valid airline code (2-3 letters)');
        }
        
        if (!Utils.validateFlightNumber(flightNumber)) {
            errors.push('Please enter a valid flight number');
        }
        
        if (!Utils.validateAirportCode(departureAirport)) {
            errors.push('Please enter a valid departure airport code (3-4 letters)');
        }
        
        if (!Utils.validateAirportCode(arrivalAirport)) {
            errors.push('Please enter a valid arrival airport code (3-4 letters)');
        }
        
        if (!flightDate) {
            errors.push('Please select a flight date');
        }
        
        if (errors.length > 0) {
            Utils.showToast(errors[0], 'error');
            return;
        }
        
        // Create flight object
        const flight = {
            airlineCode,
            flightNumber,
            departureAirport,
            arrivalAirport,
            flightDate,
            departureTime: departureTime || null,
            arrivalTime: arrivalTime || null,
            flightType,
            duration: duration || null
        };
        
        // Save flight
        FlightData.addFlight(flight);
        
        // Show success message
        Utils.showToast('Flight added successfully!', 'success');
        
        // Reset form
        e.target.reset();
        this.setDefaultDate();
        
        // Update dashboard
        this.updateDashboard();
    },
    
    /**
     * Handle email parsing
     */
    handleParseEmail: function() {
        const emailContent = document.getElementById('email-content')?.value;
        
        if (!emailContent || emailContent.trim().length === 0) {
            Utils.showToast('Please paste email content to parse', 'warning');
            return;
        }
        
        // Parse the email
        const parsed = EmailParser.parseEmail(emailContent);
        
        if (!parsed) {
            Utils.showToast('Could not extract flight details from the email. Please try a different format.', 'error');
            return;
        }
        
        // Validate parsed data
        const validation = EmailParser.validateParsedData(parsed);
        
        if (!validation.isValid) {
            Utils.showToast(`Partial data extracted. Missing: ${validation.errors.join(', ')}`, 'warning');
        }
        
        // Store parsed data
        this.parsedFlightData = parsed;
        
        // Show results
        this.showParsedResults(parsed);
    },
    
    /**
     * Show parsed email results
     * @param {Object} parsed - Parsed flight data
     */
    showParsedResults: function(parsed) {
        const resultsContainer = document.getElementById('parsed-results');
        const detailsContainer = resultsContainer?.querySelector('.parsed-flight-details');
        
        if (!resultsContainer || !detailsContainer) return;
        
        // Build details HTML
        const fields = [
            { label: 'Airline', value: parsed.airlineCode ? `${parsed.airlineCode} (${EmailParser.getAirlineName(parsed.airlineCode)})` : 'Not found' },
            { label: 'Flight Number', value: parsed.flightNumber || 'Not found' },
            { label: 'From', value: parsed.departureAirport || 'Not found' },
            { label: 'To', value: parsed.arrivalAirport || 'Not found' },
            { label: 'Date', value: parsed.flightDate ? Utils.formatDate(parsed.flightDate) : 'Not found' },
            { label: 'Departure Time', value: parsed.departureTime ? Utils.formatTime(parsed.departureTime) : 'Not found' },
            { label: 'Arrival Time', value: parsed.arrivalTime ? Utils.formatTime(parsed.arrivalTime) : 'Not found' },
            { label: 'Flight Type', value: Utils.capitalize(parsed.flightType) },
            { label: 'Confidence', value: `${parsed.confidence}%` }
        ];
        
        detailsContainer.innerHTML = fields.map(field => `
            <div class="parsed-detail">
                <div class="label">${field.label}</div>
                <div class="value">${field.value}</div>
            </div>
        `).join('');
        
        // Show container
        resultsContainer.style.display = 'block';
    },
    
    /**
     * Handle importing parsed flight data
     */
    handleImportFlight: function() {
        if (!this.parsedFlightData) {
            Utils.showToast('No flight data to import', 'error');
            return;
        }
        
        const parsed = this.parsedFlightData;
        
        // Validate minimum required fields
        if (!parsed.airlineCode || !parsed.departureAirport || !parsed.arrivalAirport) {
            Utils.showToast('Missing required flight information. Please add the flight manually.', 'error');
            return;
        }
        
        // Create flight object
        const flight = {
            airlineCode: parsed.airlineCode,
            flightNumber: parsed.flightNumber || '0000',
            departureAirport: parsed.departureAirport,
            arrivalAirport: parsed.arrivalAirport,
            flightDate: parsed.flightDate || Utils.getCurrentDate(),
            departureTime: parsed.departureTime || null,
            arrivalTime: parsed.arrivalTime || null,
            flightType: parsed.flightType || 'domestic',
            duration: null,
            importedFromEmail: true
        };
        
        // Save flight
        FlightData.addFlight(flight);
        
        // Show success message
        Utils.showToast('Flight imported successfully!', 'success');
        
        // Clear parsed data and results
        this.cancelImport();
        
        // Clear email content
        const emailContent = document.getElementById('email-content');
        if (emailContent) {
            emailContent.value = '';
        }
        
        // Update dashboard
        this.updateDashboard();
    },
    
    /**
     * Cancel import and hide results
     */
    cancelImport: function() {
        this.parsedFlightData = null;
        
        const resultsContainer = document.getElementById('parsed-results');
        if (resultsContainer) {
            resultsContainer.style.display = 'none';
        }
    },
    
    /**
     * Show delete confirmation modal
     * @param {string} flightId - ID of flight to delete
     */
    showDeleteModal: function(flightId) {
        this.flightToDelete = flightId;
        
        const modal = document.getElementById('delete-modal');
        if (modal) {
            modal.classList.add('active');
        }
    },
    
    /**
     * Confirm and execute flight deletion
     */
    confirmDelete: function() {
        if (this.flightToDelete) {
            const success = FlightData.deleteFlight(this.flightToDelete);
            
            if (success) {
                Utils.showToast('Flight deleted successfully', 'success');
                this.renderFlightsList();
                this.updateDashboard();
            } else {
                Utils.showToast('Failed to delete flight', 'error');
            }
        }
        
        this.cancelDelete();
    },
    
    /**
     * Cancel delete operation
     */
    cancelDelete: function() {
        this.flightToDelete = null;
        
        const modal = document.getElementById('delete-modal');
        if (modal) {
            modal.classList.remove('active');
        }
    }
};

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    App.init();
});
