/**
 * ENHANCED GEOLOCATION UTILITIES FOR CIVIC REPORTER
 * Advanced geolocation features with error handling, caching, and location services
 */

class EnhancedGeolocation {
    constructor() {
        this.currentPosition = null;
        this.watchId = null;
        this.locationHistory = [];
        this.isWatching = false;
        this.lastLocationTime = null;
        this.locationCache = new Map();
    }

    // Check if geolocation is supported
    isSupported() {
        return 'geolocation' in navigator;
    }

    // Get current position with enhanced options
    async getCurrentPosition(options = {}) {
        return new Promise((resolve, reject) => {
            if (!this.isSupported()) {
                reject(new Error('Geolocation not supported'));
                return;
            }

            const defaultOptions = {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 300000 // 5 minutes
            };

            const finalOptions = { ...defaultOptions, ...options };

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const locationData = this.processPosition(position);
                    this.currentPosition = locationData;
                    this.lastLocationTime = Date.now();
                    this.locationHistory.push(locationData);
                    
                    // Keep only last 10 locations
                    if (this.locationHistory.length > 10) {
                        this.locationHistory.shift();
                    }

                    resolve(locationData);
                },
                (error) => {
                    reject(this.processGeolocationError(error));
                },
                finalOptions
            );
        });
    }

    // Watch position changes
    watchPosition(callback, errorCallback, options = {}) {
        if (!this.isSupported()) {
            errorCallback?.(new Error('Geolocation not supported'));
            return null;
        }

        if (this.isWatching) {
            this.stopWatching();
        }

        const defaultOptions = {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 60000 // 1 minute for watching
        };

        const finalOptions = { ...defaultOptions, ...options };

        this.watchId = navigator.geolocation.watchPosition(
            (position) => {
                const locationData = this.processPosition(position);
                this.currentPosition = locationData;
                this.lastLocationTime = Date.now();
                this.locationHistory.push(locationData);
                
                // Keep only last 10 locations
                if (this.locationHistory.length > 10) {
                    this.locationHistory.shift();
                }

                callback(locationData);
            },
            (error) => {
                errorCallback?.(this.processGeolocationError(error));
            },
            finalOptions
        );

        this.isWatching = true;
        return this.watchId;
    }

    // Stop watching position
    stopWatching() {
        if (this.watchId !== null) {
            navigator.geolocation.clearWatch(this.watchId);
            this.watchId = null;
            this.isWatching = false;
        }
    }

    // Process position object into useful data
    processPosition(position) {
        const { coords, timestamp } = position;
        
        return {
            latitude: coords.latitude,
            longitude: coords.longitude,
            accuracy: coords.accuracy,
            altitude: coords.altitude,
            altitudeAccuracy: coords.altitudeAccuracy,
            heading: coords.heading,
            speed: coords.speed,
            timestamp: timestamp,
            formattedLocation: `${coords.latitude.toFixed(6)}, ${coords.longitude.toFixed(6)}`,
            accuracyLevel: this.getAccuracyLevel(coords.accuracy)
        };
    }

    // Get accuracy level description
    getAccuracyLevel(accuracy) {
        if (accuracy <= 5) return 'Excellent';
        if (accuracy <= 20) return 'Good';
        if (accuracy <= 100) return 'Fair';
        return 'Poor';
    }

    // Process geolocation errors
    processGeolocationError(error) {
        const errorInfo = {
            code: error.code,
            message: error.message,
            timestamp: Date.now()
        };

        switch (error.code) {
            case error.PERMISSION_DENIED:
                errorInfo.userMessage = 'Location access denied. Please enable location services in your browser settings.';
                errorInfo.solution = 'Enable location permissions and try again';
                break;
            case error.POSITION_UNAVAILABLE:
                errorInfo.userMessage = 'Location information unavailable. Check your internet connection and GPS.';
                errorInfo.solution = 'Ensure GPS is enabled and you have a stable internet connection';
                break;
            case error.TIMEOUT:
                errorInfo.userMessage = 'Location request timed out. This may be due to poor GPS signal.';
                errorInfo.solution = 'Try moving to an area with better GPS reception';
                break;
            default:
                errorInfo.userMessage = 'An unknown error occurred while getting your location.';
                errorInfo.solution = 'Please try again later';
                break;
        }

        return errorInfo;
    }

    // Calculate distance between two points (Haversine formula)
    calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371; // Earth's radius in kilometers
        const dLat = this.degToRad(lat2 - lat1);
        const dLon = this.degToRad(lon2 - lon1);
        
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                  Math.cos(this.degToRad(lat1)) * Math.cos(this.degToRad(lat2)) *
                  Math.sin(dLon / 2) * Math.sin(dLon / 2);
        
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const distance = R * c; // Distance in kilometers
        
        return {
            kilometers: distance,
            meters: distance * 1000,
            miles: distance * 0.621371,
            formatted: this.formatDistance(distance)
        };
    }

    // Convert degrees to radians
    degToRad(degrees) {
        return degrees * (Math.PI / 180);
    }

    // Format distance for display
    formatDistance(distanceKm) {
        if (distanceKm < 1) {
            return `${Math.round(distanceKm * 1000)}m`;
        } else if (distanceKm < 10) {
            return `${distanceKm.toFixed(1)}km`;
        } else {
            return `${Math.round(distanceKm)}km`;
        }
    }

    // Find nearby issues within a radius
    findNearbyIssues(issues, radius = 5) {
        if (!this.currentPosition || !issues) return [];

        return issues.filter(issue => {
            if (!issue.coordinates && !issue.latitude) return false;
            
            const issueLat = issue.coordinates?.lat || issue.latitude;
            const issueLng = issue.coordinates?.lng || issue.longitude;
            
            if (!issueLat || !issueLng) return false;

            const distance = this.calculateDistance(
                this.currentPosition.latitude,
                this.currentPosition.longitude,
                issueLat,
                issueLng
            );

            return distance.kilometers <= radius;
        }).map(issue => {
            const issueLat = issue.coordinates?.lat || issue.latitude;
            const issueLng = issue.coordinates?.lng || issue.longitude;
            
            const distance = this.calculateDistance(
                this.currentPosition.latitude,
                this.currentPosition.longitude,
                issueLat,
                issueLng
            );

            return {
                ...issue,
                distance: distance
            };
        }).sort((a, b) => a.distance.kilometers - b.distance.kilometers);
    }

    // Get cached location or fetch new one
    async getCachedLocation(maxAge = 300000) { // 5 minutes default
        if (this.currentPosition && 
            this.lastLocationTime && 
            (Date.now() - this.lastLocationTime) < maxAge) {
            return this.currentPosition;
        }

        return await this.getCurrentPosition();
    }

    // Reverse geocoding with caching
    async reverseGeocode(lat, lng, useCache = true) {
        const cacheKey = `${lat.toFixed(4)},${lng.toFixed(4)}`;
        
        if (useCache && this.locationCache.has(cacheKey)) {
            return this.locationCache.get(cacheKey);
        }

        try {
            // Try multiple geocoding services for reliability
            let address = null;

            // Try Nominatim first (free)
            try {
                const response = await fetch(
                    `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
                    {
                        headers: {
                            'User-Agent': 'CivicReporter/1.0'
                        }
                    }
                );
                const data = await response.json();
                
                if (data && data.display_name) {
                    address = data.display_name;
                }
            } catch (error) {
                console.warn('Nominatim geocoding failed:', error);
            }

            // If Nominatim failed, you could add other services here
            // For example, Google Geocoding API (requires API key)

            if (address && useCache) {
                this.locationCache.set(cacheKey, address);
                
                // Clear old cache entries (keep max 100)
                if (this.locationCache.size > 100) {
                    const firstKey = this.locationCache.keys().next().value;
                    this.locationCache.delete(firstKey);
                }
            }

            return address;
        } catch (error) {
            console.error('Reverse geocoding failed:', error);
            return null;
        }
    }

    // Forward geocoding
    async geocodeAddress(address) {
        try {
            const response = await fetch(
                `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=5&addressdetails=1`,
                {
                    headers: {
                        'User-Agent': 'CivicReporter/1.0'
                    }
                }
            );
            const data = await response.json();
            
            if (data && data.length > 0) {
                return data.map(result => ({
                    latitude: parseFloat(result.lat),
                    longitude: parseFloat(result.lon),
                    address: result.display_name,
                    importance: result.importance || 0,
                    boundingBox: result.boundingbox
                })).sort((a, b) => b.importance - a.importance);
            }
        } catch (error) {
            console.error('Forward geocoding failed:', error);
        }
        return [];
    }

    // Check if location services are available
    async checkLocationServices() {
        if (!this.isSupported()) {
            return {
                supported: false,
                available: false,
                message: 'Geolocation not supported by this browser'
            };
        }

        try {
            // Try to get a quick position to test availability
            const position = await this.getCurrentPosition({ timeout: 5000, maximumAge: 600000 });
            
            return {
                supported: true,
                available: true,
                accuracy: position.accuracy,
                accuracyLevel: position.accuracyLevel,
                message: 'Location services available and working'
            };
        } catch (error) {
            return {
                supported: true,
                available: false,
                error: error,
                message: error.userMessage || 'Location services unavailable'
            };
        }
    }

    // Get location history
    getLocationHistory() {
        return [...this.locationHistory];
    }

    // Clear location history
    clearLocationHistory() {
        this.locationHistory = [];
        this.locationCache.clear();
    }

    // Get current position summary
    getPositionSummary() {
        if (!this.currentPosition) return null;

        return {
            coordinates: {
                latitude: this.currentPosition.latitude,
                longitude: this.currentPosition.longitude
            },
            accuracy: this.currentPosition.accuracy,
            accuracyLevel: this.currentPosition.accuracyLevel,
            timestamp: this.currentPosition.timestamp,
            age: this.lastLocationTime ? Date.now() - this.lastLocationTime : null,
            formattedLocation: this.currentPosition.formattedLocation,
            isRecent: this.lastLocationTime ? (Date.now() - this.lastLocationTime) < 300000 : false // 5 minutes
        };
    }

    // Format coordinates for display
    formatCoordinates(lat, lng, precision = 6) {
        return `${lat.toFixed(precision)}, ${lng.toFixed(precision)}`;
    }

    // Convert coordinates to various formats
    convertCoordinates(lat, lng) {
        return {
            decimal: { lat: lat, lng: lng },
            dms: this.toDMS(lat, lng),
            formatted: this.formatCoordinates(lat, lng),
            googleMapsUrl: `https://maps.google.com/maps?q=${lat},${lng}`,
            openStreetMapUrl: `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}&zoom=16`
        };
    }

    // Convert decimal coordinates to DMS (Degrees Minutes Seconds)
    toDMS(lat, lng) {
        const convertToDMS = (coordinate, isLatitude) => {
            const absolute = Math.abs(coordinate);
            const degrees = Math.floor(absolute);
            const minutesFloat = (absolute - degrees) * 60;
            const minutes = Math.floor(minutesFloat);
            const seconds = Math.round((minutesFloat - minutes) * 60 * 100) / 100;
            
            const direction = isLatitude ? (coordinate >= 0 ? 'N' : 'S') : (coordinate >= 0 ? 'E' : 'W');
            
            return `${degrees}°${minutes}'${seconds}"${direction}`;
        };

        return {
            latitude: convertToDMS(lat, true),
            longitude: convertToDMS(lng, false),
            formatted: `${convertToDMS(lat, true)} ${convertToDMS(lng, false)}`
        };
    }
}

// Create global instance
window.enhancedGeolocation = new EnhancedGeolocation();

console.log('✅ Enhanced Geolocation utilities loaded');