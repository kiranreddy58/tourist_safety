import logger from '../utils/logger.js';
import DigitalID from '../models/DigitalID.js';
import Incident from '../models/Incident.js';
import User from '../models/User.js';

/**
 * AI-Based Anomaly Detection Service
 * Detects patterns that might indicate a tourist is in distress or has gone missing.
 */
class AnomalyDetectionService {
    constructor() {
        // Thresholds for anomaly detection
        this.THRESHOLDS = {
            INACTIVITY_HOURS: 12,       // Alert if no location update for 12 hours
            DEVIATION_METERS: 5000,     // Alert if >5km from planned itinerary
            DROP_OFF_MINUTES: 30,       // Alert if location stops in a high-risk zone
        };
    }

    /**
     * Check for anomalies based on current behavior and user status
     * @param {Object} userData Current user data with location
     */
    async checkUserAnomalies(userData) {
        const { userId, lastLocation, lastUpdate, currentItinerary } = userData;
        const anomalies = [];

        // 1. Check for Prolonged Inactivity
        const hoursSinceUpdate = (Date.now() - new Date(lastUpdate).getTime()) / (1000 * 60 * 60);
        if (hoursSinceUpdate > this.THRESHOLDS.INACTIVITY_HOURS) {
            anomalies.push({
                type: 'INACTIVITY',
                severity: 'high',
                message: `No location updates for over ${Math.floor(hoursSinceUpdate)} hours.`,
            });
        }

        // 2. Check for Route Deviation
        // In a real app, this would use geospatial functions to check distance from itinerary points
        if (currentItinerary && lastLocation) {
            const isDeviated = this._isUserDeviated(lastLocation, currentItinerary);
            if (isDeviated) {
                anomalies.push({
                    type: 'ROUTE_DEVIATION',
                    severity: 'medium',
                    message: 'User has deviated significantly from the planned itinerary.',
                });
            }
        }

        // 3. Check for Sudden Location Drop-off in Sensitive Areas
        // (Simulated: if location is in a high-risk zone and update is missing)
        if (userData.isHighRiskZone && hoursSinceUpdate > 0.5) { // 30 mins
            anomalies.push({
                type: 'SUDDEN_DROP_OFF',
                severity: 'critical',
                message: 'Location signal lost in a high-risk/restricted zone.',
            });
        }

        if (anomalies.length > 0) {
            await this._handleAnomalies(userId, anomalies, lastLocation);
        }

        return anomalies;
    }

    /**
     * Internal logic to handle detected anomalies
     */
    async _handleAnomalies(userId, anomalies, lastLocation) {
        logger.warn(`Anomalies detected for user ${userId}:`, anomalies);

        // Create a system-generated incident for high-severity anomalies
        const highestSeverity = anomalies.reduce((max, a) => {
            const ranks = { critical: 3, high: 2, medium: 1, low: 0 };
            return ranks[a.severity] > ranks[max] ? a.severity : max;
        }, 'low');

        if (ranks[highestSeverity] >= 2) {
            try {
                await Incident.create({
                    userId,
                    type: 'System Alert',
                    title: `Anomaly Detected: ${anomalies[0].type}`,
                    description: anomalies.map(a => a.message).join(' | '),
                    location: lastLocation, // GeoJSON
                    status: 'open',
                    priority: highestSeverity === 'critical' ? 'critical' : 'high',
                    metadata: { anomalies, generatedBy: 'AI_Anomaly_Service' }
                });
                logger.info(`System incident created for user ${userId} due to anomalies.`);
            } catch (err) {
                logger.error(`Failed to create anomaly incident: ${err.message}`);
            }
        }
    }

    /**
     * Mock utility to check deviation (would use turf.js or database geospatial queries)
     */
    _isUserDeviated(location, itinerary) {
        // Mock logic: 10% chance of deviation for simulation, or check distance
        // In production, compare location coords with itinerary waypoints
        return Math.random() < 0.05;
    }
}

const ranks = { critical: 3, high: 2, medium: 1, low: 0 };

export default new AnomalyDetectionService();
