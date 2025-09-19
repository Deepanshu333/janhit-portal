/**
 * GOOGLE MAPS INTEGRATION FOR CIVIC REPORTER
 * Comprehensive implementation with markers, geolocation, and issue tracking
 */

class GoogleMapsManager {
    constructor() {
        this.map = null;
        this.markers = [];
        this.userLocationMarker = null;
        this.geocoder = null;
        this.infoWindow = null;
        this.currentPosition = null;
        this.watchId = null;
    }

    // Initialize Google Maps
    async initMap() {
        try {
            // Default center (Jharkhand, India)
            const jharkhandCenter = { lat: 23.3441, lng: 85.3096 };

            // Create map
            this.map = new google.maps.Map(document.getElementById('googleMap'), {
                zoom: 8,
                center: jharkhandCenter,
                styles: [
                    {
                        featureType: "administrative",
                        elementType: "geometry",
                        stylers: [{ visibility: "off" }]
                    },
                    {
                        featureType: "poi",
                        stylers: [{ visibility: "off" }]
                    }
                ],
                mapTypeControl: true,
                streetViewControl: true,
                fullscreenControl: true,
                zoomControl: true
            });

            // Initialize services
            this.geocoder = new google.maps.Geocoder();
            this.infoWindow = new google.maps.InfoWindow();

            // Get user location
            await this.getUserLocation();

            // Load issue markers
            this.loadIssueMarkers();

            console.log('✅ Google Maps initialized successfully');
        } catch (error) {
            console.error('❌ Error initializing Google Maps:', error);
            this.showToast('Failed to load maps. Please check your internet connection.', 'error');
        }
    }

    // Get user's current location with high accuracy
    async getUserLocation() {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                this.showToast('Geolocation not supported by browser', 'error');
                reject(new Error('Geolocation not supported'));
                return;
            }

            const options = {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 300000 // 5 minutes
            };

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude, accuracy } = position.coords;
                    const userLocation = { lat: latitude, lng: longitude };

                    this.currentPosition = userLocation;
                    
                    // Center map on user location
                    this.map.setCenter(userLocation);
                    this.map.setZoom(12);

                    // Add user location marker
                    this.addUserLocationMarker(userLocation, accuracy);

                    // Reverse geocode to get address
                    this.reverseGeocode(userLocation);

                    this.showToast(`Location found with ${Math.round(accuracy)}m accuracy`, 'success');
                    resolve(userLocation);
                },
                (error) => {
                    this.handleGeolocationError(error);
                    reject(error);
                },
                options
            );
        });
    }

    // Add user location marker with accuracy circle
    addUserLocationMarker(location, accuracy) {
        // Remove existing marker
        if (this.userLocationMarker) {
            this.userLocationMarker.setMap(null);
        }

        // Create user location marker
        this.userLocationMarker = new google.maps.Marker({
            position: location,
            map: this.map,
            title: 'Your Location',
            icon: {
                path: google.maps.SymbolPath.CIRCLE,
                scale: 12,
                fillColor: '#4285F4',
                fillOpacity: 1,
                strokeColor: '#ffffff',
                strokeWeight: 2
            },
            zIndex: 1000
        });

        // Add accuracy circle
        const accuracyCircle = new google.maps.Circle({
            center: location,
            radius: accuracy,
            map: this.map,
            fillColor: '#4285F4',
            fillOpacity: 0.15,
            strokeColor: '#4285F4',
            strokeOpacity: 0.3,
            strokeWeight: 1
        });

        // Info window for user location
        this.userLocationMarker.addListener('click', () => {
            this.infoWindow.setContent(`
                <div style="padding: 10px;">
                    <h3 style="margin: 0 0 10px 0;">📍 Your Location</h3>
                    <p style="margin: 5px 0;"><strong>Accuracy:</strong> ±${Math.round(accuracy)}m</p>
                    <p style="margin: 5px 0;"><strong>Coordinates:</strong><br>
                    ${location.lat.toFixed(6)}, ${location.lng.toFixed(6)}</p>
                    <button onclick="googleMapsManager.reportIssueAtLocation(${location.lat}, ${location.lng})" 
                            style="margin-top: 10px; padding: 5px 10px; background: #4285F4; color: white; border: none; border-radius: 4px;">
                        Report Issue Here
                    </button>
                </div>
            `);
            this.infoWindow.open(this.map, this.userLocationMarker);
        });
    }

    // Load issue markers from data
    loadIssueMarkers() {
        // Clear existing markers
        this.clearIssueMarkers();

        if (!window.sharedIssuesData) return;

        window.sharedIssuesData.forEach((issue, index) => {
            // Generate realistic coordinates for Jharkhand districts
            const coordinates = this.generateCoordinatesForLocation(issue.location, issue.district);
            this.addIssueMarker(issue, coordinates);
        });
    }

    // Add individual issue marker
    addIssueMarker(issue, coordinates) {
        const marker = new google.maps.Marker({
            position: coordinates,
            map: this.map,
            title: issue.title,
            icon: this.getMarkerIcon(issue.status, issue.priority),
            zIndex: this.getMarkerZIndex(issue.priority)
        });

        // Create info window content
        const infoContent = this.createIssueInfoWindow(issue);
        
        marker.addListener('click', () => {
            this.infoWindow.setContent(infoContent);
            this.infoWindow.open(this.map, marker);
        });

        // Store marker reference
        this.markers.push({
            marker: marker,
            issue: issue,
            coordinates: coordinates
        });
    }

    // Create info window content for issue
    createIssueInfoWindow(issue) {
        const statusColor = this.getStatusColor(issue.status);
        const priorityColor = this.getPriorityColor(issue.priority);

        return `
            <div style="padding: 15px; max-width: 300px; font-family: Arial, sans-serif;">
                <h3 style="margin: 0 0 10px 0; color: #333;">${issue.title}</h3>
                
                <div style="margin: 10px 0;">
                    <span style="background: ${statusColor}; color: white; padding: 3px 8px; border-radius: 12px; font-size: 12px;">
                        ${this.formatStatus(issue.status)}
                    </span>
                    <span style="background: ${priorityColor}; color: white; padding: 3px 8px; border-radius: 12px; font-size: 12px; margin-left: 5px;">
                        ${this.formatPriority(issue.priority)}
                    </span>
                </div>

                <p style="margin: 10px 0; color: #666; font-size: 14px;">${issue.description}</p>
                
                <div style="margin: 10px 0; color: #888; font-size: 12px;">
                    <div>📍 ${issue.location}</div>
                    <div>📅 ${this.formatDate(issue.date)}</div>
                    <div>👤 Reported by: ${issue.reporter}</div>
                    ${issue.voteCount ? `<div>👍 ${issue.voteCount} votes</div>` : ''}
                </div>

                <div style="margin-top: 15px; text-align: center;">
                    <button onclick="window.CommunityManager?.openIssueModal(${issue.id})" 
                            style="background: #4285F4; color: white; border: none; padding: 8px 16px; border-radius: 4px; margin-right: 5px;">
                        View Details
                    </button>
                    <button onclick="googleMapsManager.getDirections(${this.currentPosition?.lat || 23.3441}, ${this.currentPosition?.lng || 85.3096})" 
                            style="background: #34A853; color: white; border: none; padding: 8px 16px; border-radius: 4px;">
                        Get Directions
                    </button>
                </div>
            </div>
        `;
    }

    // Get marker icon based on status and priority
    getMarkerIcon(status, priority) {
        const colors = {
            pending: '#DC2626',
            in_progress: '#F59E0B', 
            resolved: '#10B981'
        };

        const size = priority === 'emergency' ? 16 : priority === 'high' ? 14 : 12;
        
        return {
            path: google.maps.SymbolPath.CIRCLE,
            scale: size,
            fillColor: colors[status] || '#6B7280',
            fillOpacity: 0.9,
            strokeColor: '#ffffff',
            strokeWeight: 2,
            strokeOpacity: 1
        };
    }

    // Generate realistic coordinates for Jharkhand locations
    generateCoordinatesForLocation(location, district) {
        const districtCenters = {
            'ranchi': { lat: 23.3441, lng: 85.3096 },
            'jamshedpur': { lat: 22.8046, lng: 86.2029 },
            'dhanbad': { lat: 23.7957, lng: 86.4304 },
            'bokaro': { lat: 23.6693, lng: 86.1511 },
            'deoghar': { lat: 24.4823, lng: 86.6961 },
            'hazaribagh': { lat: 23.9929, lng: 85.3647 }
        };

        const center = districtCenters[district?.toLowerCase()] || districtCenters['ranchi'];
        
        // Add some random offset for realistic positioning
        return {
            lat: center.lat + (Math.random() - 0.5) * 0.1,
            lng: center.lng + (Math.random() - 0.5) * 0.1
        };
    }

    // Reverse geocode coordinates to address
    async reverseGeocode(location) {
        try {
            const response = await this.geocoder.geocode({ location: location });
            
            if (response.results[0]) {
                const address = response.results[0].formatted_address;
                
                // Update location input if available
                const locationInput = document.getElementById('locationAddress');
                const locationDisplay = document.getElementById('locationDisplay');
                
                if (locationInput && !locationInput.value) {
                    locationInput.value = address;
                }
                
                if (locationDisplay) {
                    locationDisplay.textContent = `Location: ${address}`;
                    locationDisplay.classList.add('show');
                }

                return address;
            }
        } catch (error) {
            console.error('Reverse geocoding failed:', error);
        }
        return null;
    }

    // Geocode address to coordinates
    async geocodeAddress(address) {
        try {
            const response = await this.geocoder.geocode({ address: address });
            
            if (response.results[0]) {
                return response.results[0].geometry.location.toJSON();
            }
        } catch (error) {
            console.error('Geocoding failed:', error);
        }
        return null;
    }

    // Get directions to a location
    getDirections(destLat, destLng) {
        if (!this.currentPosition) {
            this.showToast('Current location not available', 'error');
            return;
        }

        const url = `https://www.google.com/maps/dir/${this.currentPosition.lat},${this.currentPosition.lng}/${destLat},${destLng}`;
        window.open(url, '_blank');
    }

    // Report issue at specific location
    reportIssueAtLocation(lat, lng) {
        // Pre-fill location and switch to report section
        const locationInput = document.getElementById('locationAddress');
        if (locationInput) {
            locationInput.value = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
            this.reverseGeocode({ lat, lng }); // Get proper address
        }

        // Switch to report section
        if (typeof showSection === 'function') {
            showSection('report');
        }

        this.showToast('Location pre-filled in report form', 'success');
    }

    // Filter markers by status and category
    filterMarkers(statusFilter, categoryFilter) {
        this.markers.forEach(({ marker, issue }) => {
            let show = true;

            if (statusFilter && statusFilter.length > 0) {
                show = show && statusFilter.includes(issue.status);
            }

            if (categoryFilter && categoryFilter !== '') {
                show = show && issue.category === categoryFilter;
            }

            marker.setVisible(show);
        });
    }

    // Clear all issue markers
    clearIssueMarkers() {
        this.markers.forEach(({ marker }) => {
            marker.setMap(null);
        });
        this.markers = [];
    }

    // Handle geolocation errors
    handleGeolocationError(error) {
        let message = '';
        switch (error.code) {
            case error.PERMISSION_DENIED:
                message = 'Location access denied. Please enable location services.';
                break;
            case error.POSITION_UNAVAILABLE:
                message = 'Location information unavailable.';
                break;
            case error.TIMEOUT:
                message = 'Location request timed out.';
                break;
            default:
                message = 'An unknown error occurred while getting location.';
                break;
        }
        this.showToast(message, 'error');
    }

    // Utility functions
    getStatusColor(status) {
        const colors = {
            pending: '#DC2626',
            in_progress: '#F59E0B',
            resolved: '#10B981'
        };
        return colors[status] || '#6B7280';
    }

    getPriorityColor(priority) {
        const colors = {
            emergency: '#DC2626',
            high: '#F59E0B',
            medium: '#3B82F6',
            low: '#10B981'
        };
        return colors[priority] || '#6B7280';
    }

    getMarkerZIndex(priority) {
        const zIndexMap = {
            emergency: 1000,
            high: 900,
            medium: 800,
            low: 700
        };
        return zIndexMap[priority] || 700;
    }

    formatStatus(status) {
        const statusMap = {
            pending: 'Pending',
            in_progress: 'In Progress',
            resolved: 'Resolved'
        };
        return statusMap[status] || status;
    }

    formatPriority(priority) {
        return priority.charAt(0).toUpperCase() + priority.slice(1);
    }

    formatDate(dateStr) {
        return new Date(dateStr).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    showToast(message, type = 'info') {
        if (typeof showToast === 'function') {
            showToast(message, type);
        } else {
            console.log(`${type.toUpperCase()}: ${message}`);
        }
    }
}

// Create global instance
window.googleMapsManager = new GoogleMapsManager();

// Initialize when Google Maps API is loaded
window.initGoogleMaps = () => {
    window.googleMapsManager.initMap();
};

console.log('✅ Google Maps Manager loaded');