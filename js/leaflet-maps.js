/**
 * LEAFLET MAPS INTEGRATION FOR CIVIC REPORTER
 * Free alternative using OpenStreetMap data with full functionality
 */

class LeafletMapsManager {
    constructor() {
        this.map = null;
        this.markers = [];
        this.userLocationMarker = null;
        this.currentPosition = null;
        this.watchId = null;
        this.markerClusters = null;
        this.locationPinMap = null;
        this.locationPinMarker = null;
    }

    // Initialize Leaflet Map
    async initMap() {
        try {
            // Default center (Jharkhand, India)
            const jharkhandCenter = [23.3441, 85.3096];

            // Create map
            this.map = L.map('leafletMap').setView(jharkhandCenter, 8);

            // Add OpenStreetMap tiles
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
                maxZoom: 19
            }).addTo(this.map);

            // Add custom controls
            this.addCustomControls();

            // Get user location
            await this.getUserLocation();

            // Load issue markers
            this.loadIssueMarkers();

            console.log('✅ Leaflet Maps initialized successfully');
        } catch (error) {
            console.error('❌ Error initializing Leaflet Maps:', error);
            this.showToast('Failed to load maps. Please check your internet connection.', 'error');
        }
    }

    // Add custom map controls
    addCustomControls() {
        // Locate user button
        L.Control.LocateUser = L.Control.extend({
            onAdd: function(map) {
                const container = L.DomUtil.create('div', 'leaflet-control-locate');
                container.innerHTML = '<button onclick="leafletMapsManager.getUserLocation()" title="Find My Location">📍</button>';
                
                L.DomEvent.disableClickPropagation(container);
                return container;
            }
        });

        L.control.locateUser = function(opts) {
            return new L.Control.LocateUser(opts);
        };

        L.control.locateUser({ position: 'topright' }).addTo(this.map);

        // Add custom CSS for controls
        this.addCustomCSS();
    }

    // Add custom CSS styles
    addCustomCSS() {
        const style = document.createElement('style');
        style.textContent = `
            .leaflet-control-locate {
                background: white;
                border-radius: 4px;
                box-shadow: 0 1px 5px rgba(0,0,0,0.4);
            }
            
            .leaflet-control-locate button {
                width: 30px;
                height: 30px;
                border: none;
                background: white;
                cursor: pointer;
                border-radius: 4px;
                font-size: 14px;
            }
            
            .leaflet-control-locate button:hover {
                background: #f0f0f0;
            }
            
            .custom-popup {
                font-family: Arial, sans-serif;
            }
            
            .popup-status {
                display: inline-block;
                padding: 2px 8px;
                border-radius: 12px;
                color: white;
                font-size: 11px;
                margin-right: 5px;
            }
            
            .status-pending { background-color: #DC2626; }
            .status-in-progress { background-color: #F59E0B; }
            .status-resolved { background-color: #10B981; }
            
            .priority-emergency { background-color: #DC2626; }
            .priority-high { background-color: #F59E0B; }
            .priority-medium { background-color: #3B82F6; }
            .priority-low { background-color: #10B981; }
        `;
        document.head.appendChild(style);
    }

    // Get user's current location
    async getUserLocation() {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                this.showToast('Geolocation not supported by browser', 'error');
                reject(new Error('Geolocation not supported'));
                return;
            }

            this.showToast('Getting your location...', 'info');

            const options = {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 300000 // 5 minutes
            };

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude, accuracy } = position.coords;
                    const userLocation = [latitude, longitude];

                    this.currentPosition = { lat: latitude, lng: longitude };
                    
                    // Center map on user location
                    this.map.setView(userLocation, 14);

                    // Add user location marker
                    this.addUserLocationMarker(userLocation, accuracy);

                    // Reverse geocode to get address
                    this.reverseGeocode(latitude, longitude);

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
            this.map.removeLayer(this.userLocationMarker);
        }

        // Create user location marker
        const userIcon = L.divIcon({
            className: 'user-location-marker',
            html: '<div style="width: 20px; height: 20px; background: #4285F4; border: 3px solid white; border-radius: 50%; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>',
            iconSize: [20, 20],
            iconAnchor: [10, 10]
        });

        this.userLocationMarker = L.marker(location, { icon: userIcon })
            .addTo(this.map)
            .bindPopup(this.createUserLocationPopup(location, accuracy))
            .on('click', function() {
                this.openPopup();
            });

        // Add accuracy circle
        L.circle(location, {
            radius: accuracy,
            fillColor: '#4285F4',
            fillOpacity: 0.15,
            color: '#4285F4',
            weight: 1,
            opacity: 0.3
        }).addTo(this.map);
    }

    // Create user location popup content
    createUserLocationPopup(location, accuracy) {
        return `
            <div class="custom-popup" style="text-align: center; padding: 10px;">
                <h3 style="margin: 0 0 10px 0; color: #333;">📍 Your Location</h3>
                <p style="margin: 5px 0;"><strong>Accuracy:</strong> ±${Math.round(accuracy)}m</p>
                <p style="margin: 5px 0; font-size: 12px; color: #666;">
                    ${location[0].toFixed(6)}, ${location[1].toFixed(6)}
                </p>
                <button onclick="leafletMapsManager.reportIssueAtLocation(${location[0]}, ${location[1]})" 
                        style="margin-top: 10px; padding: 8px 16px; background: #4285F4; color: white; border: none; border-radius: 4px; cursor: pointer;">
                    Report Issue Here
                </button>
            </div>
        `;
    }

    // Load issue markers from Supabase database
    async loadIssueMarkers() {
        // Clear existing markers
        this.clearIssueMarkers();

        try {
            // Try to fetch real data from Supabase first
            const realIssues = await this.fetchIssuesFromSupabase();
            
            if (realIssues && realIssues.length > 0) {
                console.log(`📍 Loading ${realIssues.length} real issues from database`);
                realIssues.forEach((issue) => {
                    const coordinates = this.getCoordinatesForIssue(issue);
                    this.addIssueMarker(issue, coordinates);
                });
                
                // Update global data for other components
                window.sharedIssuesData = realIssues;
            } else {
                // Fallback to mock data if no real data available
                console.log('⚠️ No real issues found, using mock data');
                this.loadMockIssueMarkers();
            }
        } catch (error) {
            console.error('❌ Error loading issues from database:', error);
            // Fallback to mock data on error
            this.loadMockIssueMarkers();
        }
    }
    
    // Fallback function for mock data
    loadMockIssueMarkers() {
        if (!window.sharedIssuesData) return;

        window.sharedIssuesData.forEach((issue) => {
            // Generate realistic coordinates for Jharkhand districts
            const coordinates = this.generateCoordinatesForLocation(issue.location, issue.district);
            this.addIssueMarker(issue, coordinates);
        });
    }

    // ===================================
    // SUPABASE DATABASE INTEGRATION
    // ===================================

    // Get shared Supabase client (prevents multiple instances)
    getSupabaseClient() {
        if (typeof window.getSharedSupabaseClient === 'function') {
            return window.getSharedSupabaseClient();
        }
        
        console.error('❌ Shared Supabase client not available for maps');
        return null;
    }

    // Fetch all issues from Supabase database
    async fetchIssuesFromSupabase() {
        const supabase = this.getSupabaseClient();
        if (!supabase) {
            console.log('⚠️ Supabase client not available');
            return null;
        }

        try {
            console.log('🔄 Fetching issues from Supabase database...');
            
            const { data, error } = await supabase
                .from('issues')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) {
                console.error('❌ Supabase query error:', error);
                return null;
            }

            console.log(`✅ Successfully fetched ${data?.length || 0} issues from database`);
            return data;
        } catch (err) {
            console.error('❌ Exception fetching issues:', err);
            return null;
        }
    }

    // Get coordinates for an issue (from database or generate)
    getCoordinatesForIssue(issue) {
        // If issue has stored coordinates, use them
        if (issue.latitude && issue.longitude) {
            return {
                lat: parseFloat(issue.latitude),
                lng: parseFloat(issue.longitude)
            };
        }
        
        // Otherwise generate realistic coordinates based on location and district
        return this.generateCoordinatesForLocation(issue.location, issue.district);
    }

    // Add individual issue marker
    addIssueMarker(issue, coordinates) {
        const markerIcon = this.createIssueMarkerIcon(issue.status, issue.priority);
        
        const marker = L.marker([coordinates.lat, coordinates.lng], { icon: markerIcon })
            .addTo(this.map)
            .bindPopup(this.createIssuePopupContent(issue, coordinates))
            .on('click', function() {
                this.openPopup();
            });

        // Store marker reference
        this.markers.push({
            marker: marker,
            issue: issue,
            coordinates: coordinates
        });
    }

    // Create custom marker icon for issues using CDN icons
    createIssueMarkerIcon(status, priority) {
        // Define custom colored marker icons from CDN
        const statusIcons = {
            pending: {
                iconUrl: 'https://cdn.jsdelivr.net/gh/pointhi/leaflet-color-markers@master/img/marker-icon-red.png',
                shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png'
            },
            in_progress: {
                iconUrl: 'https://cdn.jsdelivr.net/gh/pointhi/leaflet-color-markers@master/img/marker-icon-orange.png',
                shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png'
            },
            resolved: {
                iconUrl: 'https://cdn.jsdelivr.net/gh/pointhi/leaflet-color-markers@master/img/marker-icon-green.png',
                shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png'
            }
        };

        const iconConfig = statusIcons[status] || statusIcons['pending'];
        const size = priority === 'emergency' ? [30, 45] : priority === 'high' ? [25, 38] : [20, 30];

        return L.icon({
            iconUrl: iconConfig.iconUrl,
            shadowUrl: iconConfig.shadowUrl,
            iconSize: size,
            iconAnchor: [size[0]/2, size[1]],
            popupAnchor: [1, -size[1] + 10],
            shadowSize: [size[1], size[1]]
        });
    }

    // Create issue popup content
    createIssuePopupContent(issue, coordinates) {
        const statusClass = `status-${issue.status.replace('_', '-')}`;
        const priorityClass = `priority-${issue.priority}`;

        return `
            <div class="custom-popup" style="max-width: 300px; font-family: Arial, sans-serif;">
                <h3 style="margin: 0 0 10px 0; color: #333;">${issue.title}</h3>
                
                <div style="margin: 10px 0;">
                    <span class="popup-status ${statusClass}">
                        ${this.formatStatus(issue.status)}
                    </span>
                    <span class="popup-status ${priorityClass}">
                        ${this.formatPriority(issue.priority)}
                    </span>
                </div>

                <p style="margin: 10px 0; color: #666; font-size: 14px; line-height: 1.4;">${issue.description}</p>
                
                <div style="margin: 10px 0; color: #888; font-size: 12px; line-height: 1.6;">
                    <div>📍 ${issue.location}</div>
                    <div>📅 ${this.formatDate(issue.date)}</div>
                    <div>👤 ${issue.reporter}</div>
                    ${issue.voteCount ? `<div>👍 ${issue.voteCount} votes</div>` : ''}
                </div>

                <div style="margin-top: 15px; text-align: center;">
                    <button onclick="window.CommunityManager?.openIssueModal(${issue.id})" 
                            style="background: #4285F4; color: white; border: none; padding: 8px 16px; border-radius: 4px; margin-right: 5px; cursor: pointer;">
                        View Details
                    </button>
                    <button onclick="leafletMapsManager.getDirections(${coordinates.lat}, ${coordinates.lng})" 
                            style="background: #34A853; color: white; border: none; padding: 8px 16px; border-radius: 4px; cursor: pointer;">
                        Get Directions
                    </button>
                </div>
            </div>
        `;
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

    // Reverse geocode coordinates to address using Nominatim API
    async reverseGeocode(lat, lng) {
        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`);
            const data = await response.json();
            
            if (data && data.display_name) {
                const address = data.display_name;
                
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

    // Geocode address to coordinates using Nominatim API
    async geocodeAddress(address) {
        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`);
            const data = await response.json();
            
            if (data && data[0]) {
                return {
                    lat: parseFloat(data[0].lat),
                    lng: parseFloat(data[0].lon)
                };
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

        // Open OpenStreetMap directions
        const url = `https://www.openstreetmap.org/directions?from=${this.currentPosition.lat},${this.currentPosition.lng}&to=${destLat},${destLng}&route=foot`;
        window.open(url, '_blank');
    }

    // Report issue at specific location
    reportIssueAtLocation(lat, lng) {
        // Pre-fill location and switch to report section
        const locationInput = document.getElementById('locationAddress');
        if (locationInput) {
            locationInput.value = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
            this.reverseGeocode(lat, lng); // Get proper address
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

            if (show) {
                this.map.addLayer(marker);
            } else {
                this.map.removeLayer(marker);
            }
        });
    }

    // Clear all issue markers
    clearIssueMarkers() {
        this.markers.forEach(({ marker }) => {
            this.map.removeLayer(marker);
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

    // ===================================
    // LOCATION PINPOINTING FUNCTIONALITY
    // ===================================

    // Initialize location pinpointing map
    initLocationPinMap() {
        if (!document.getElementById('locationPinMap')) return;

        try {
            const jharkhandCenter = [23.3441, 85.3096];
            
            this.locationPinMap = L.map('locationPinMap').setView(jharkhandCenter, 13);
            
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© OpenStreetMap contributors',
                maxZoom: 19
            }).addTo(this.locationPinMap);

            // Create draggable marker
            this.locationPinMarker = L.marker(jharkhandCenter, {
                draggable: true
            }).addTo(this.locationPinMap);

            this.locationPinMarker.bindPopup('Drag me to pinpoint the problem location!').openPopup();

            // Add dragend event listener
            this.locationPinMarker.on('dragend', (event) => {
                const position = event.target.getLatLng();
                this.updateLocationCoordinates(position.lat, position.lng);
                
                // Update address field with reverse geocoding
                this.updateAddressFromCoordinates(position.lat, position.lng);
                
                this.locationPinMarker.bindPopup(`Problem location pinpointed!<br>Lat: ${position.lat.toFixed(6)}<br>Lng: ${position.lng.toFixed(6)}`);
            });

            // Add click event to map to move marker
            this.locationPinMap.on('click', (event) => {
                const lat = event.latlng.lat;
                const lng = event.latlng.lng;
                
                this.locationPinMarker.setLatLng([lat, lng]);
                this.updateLocationCoordinates(lat, lng);
                
                // Update address field with reverse geocoding
                this.updateAddressFromCoordinates(lat, lng);
                
                this.locationPinMarker.bindPopup(`Problem location pinpointed!<br>Lat: ${lat.toFixed(6)}<br>Lng: ${lng.toFixed(6)}`).openPopup();
            });

            // Initialize coordinates
            this.updateLocationCoordinates(jharkhandCenter[0], jharkhandCenter[1]);

            console.log('✅ Location pinpointing map initialized');
        } catch (error) {
            console.error('❌ Error initializing location pin map:', error);
        }
    }

    // Update coordinate displays and hidden inputs
    updateLocationCoordinates(lat, lng) {
        // Update display coordinates
        const latDisplay = document.getElementById('selectedLat');
        const lngDisplay = document.getElementById('selectedLng');
        
        if (latDisplay) latDisplay.textContent = lat.toFixed(6);
        if (lngDisplay) lngDisplay.textContent = lng.toFixed(6);

        // Update hidden form inputs
        const latInput = document.getElementById('reportLatitude');
        const lngInput = document.getElementById('reportLongitude');
        
        if (latInput) latInput.value = lat;
        if (lngInput) lngInput.value = lng;
    }

    // Update address field from coordinates using reverse geocoding
    async updateAddressFromCoordinates(lat, lng) {
        try {
            const address = await this.reverseGeocode(lat, lng);
            
            if (address) {
                const addressInput = document.getElementById('locationAddress');
                if (addressInput && (!addressInput.value || addressInput.value.trim().length < 5)) {
                    // Only update if field is empty or very short
                    addressInput.value = address;
                    console.log('🏠 Address auto-updated:', address);
                }
            }
        } catch (error) {
            console.log('⚠️ Could not get address from coordinates:', error);
        }
    }

    // Update map statistics
    async updateMapStatistics() {
        console.log('📊 Updating map statistics with real database data...');
        
        // ALWAYS fetch fresh data from Supabase for statistics
        let issuesData = await this.fetchIssuesFromSupabase();
        
        // Fallback to global data only if database fetch fails
        if (!issuesData || issuesData.length === 0) {
            console.log('⚠️ Database fetch failed, trying global data...');
            issuesData = window.sharedIssuesData;
        }
        
        // Update global data with fresh database data
        if (issuesData && issuesData.length > 0) {
            window.sharedIssuesData = issuesData;
        }
        
        if (!issuesData || issuesData.length === 0) {
            console.log('⚠️ No issues data available for statistics');
            return;
        }

        const stats = {
            total: issuesData.length,
            pending: issuesData.filter(issue => issue.status === 'pending').length,
            in_progress: issuesData.filter(issue => issue.status === 'in_progress').length,
            resolved: issuesData.filter(issue => issue.status === 'resolved').length
        };

        // Update main map statistics with validation
        const totalElement = document.getElementById('totalMapCount');
        const pendingElement = document.getElementById('pendingMapCount');
        const progressElement = document.getElementById('progressMapCount');
        const resolvedElement = document.getElementById('resolvedMapCount');

        console.log('📊 Calculated statistics from', issuesData.length, 'issues:', stats);
        
        // Update elements with validation
        if (totalElement) {
            totalElement.textContent = stats.total;
            console.log('\u2705 Updated total count:', stats.total);
        } else {
            console.log('\u274c Total element not found');
        }
        
        if (pendingElement) {
            pendingElement.textContent = stats.pending;
            console.log('\u2705 Updated pending count:', stats.pending);
        } else {
            console.log('\u274c Pending element not found');
        }
        
        if (progressElement) {
            progressElement.textContent = stats.in_progress;
            console.log('\u2705 Updated in-progress count:', stats.in_progress);
        } else {
            console.log('\u274c Progress element not found');
        }
        
        if (resolvedElement) {
            resolvedElement.textContent = stats.resolved;
            console.log('\u2705 Updated resolved count:', stats.resolved);
        } else {
            console.log('\u274c Resolved element not found');
        }

        console.log('\u2705 Map statistics update completed with real data from database');
    }

    // Center location pin map on user's current location
    centerLocationPinOnUser() {
        if (!this.locationPinMap) return;

        this.getUserLocation().then((location) => {
            this.locationPinMap.setView(location, 15);
            this.locationPinMarker.setLatLng(location);
            this.updateLocationCoordinates(location[0], location[1]);
            this.reverseGeocode(location[0], location[1]);
        }).catch((error) => {
            console.error('Failed to get user location for pin map:', error);
        });
    }

    // ===================================
    // MAP REFRESH FUNCTIONALITY
    // ===================================

    // Refresh map data from database
    async refreshMapData() {
        console.log('🔄 Refreshing map data from database...');
        
        try {
            // Clear current data
            this.clearIssueMarkers();
            
            // Fetch fresh data
            const freshIssues = await this.fetchIssuesFromSupabase();
            
            if (freshIssues && freshIssues.length > 0) {
                // Update global data
                window.sharedIssuesData = freshIssues;
                
                // Reload markers
                freshIssues.forEach((issue) => {
                    const coordinates = this.getCoordinatesForIssue(issue);
                    this.addIssueMarker(issue, coordinates);
                });
                
                // Update statistics
                await this.updateMapStatistics();
                
                console.log(`✅ Map refreshed with ${freshIssues.length} issues`);
                this.showToast(`Map updated with ${freshIssues.length} issues`, 'success');
            } else {
                console.log('⚠️ No issues found during refresh');
                this.showToast('No issues found', 'info');
            }
        } catch (error) {
            console.error('❌ Error refreshing map data:', error);
            this.showToast('Failed to refresh map data', 'error');
        }
    }
}

// Create global instance
window.leafletMapsManager = new LeafletMapsManager();

console.log('✅ Leaflet Maps Manager loaded');