import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import {
  FaMapMarkerAlt,
  FaLocationArrow,
  FaExclamationTriangle,
  FaShieldAlt,
  FaRoute,
  FaExpand,
  FaCompress
} from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { geolocationAPI, locationAPI } from '../services/api';

const MapView = ({ alerts = [], userLocation = null, height = '400px' }) => {
  const { user } = useAuth();
  const { isConnected } = useSocket();
  const [currentLocation, setCurrentLocation] = useState(userLocation);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mapCenter, setMapCenter] = useState({ lat: 28.6139, lng: 77.2090 }); // Default to Delhi
  const [zoom, setZoom] = useState(12);
  const [nearbyPlaces, setNearbyPlaces] = useState([]);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const mapRef = useRef(null);

  useEffect(() => {
    if (userLocation) {
      setCurrentLocation(userLocation);
      setMapCenter({ lat: userLocation.latitude, lng: userLocation.longitude });
    } else {
      getCurrentLocation();
    }
  }, [userLocation]);

  const getCurrentLocation = async () => {
    try {
      const position = await geolocationAPI.getCurrentPosition();
      const location = {
        latitude: position.latitude,
        longitude: position.longitude
      };
      setCurrentLocation(location);
      setMapCenter({ lat: position.latitude, lng: position.longitude });

      // Fetch nearby places
      fetchNearbyPlaces(position.latitude, position.longitude);
    } catch (error) {
      console.error('Error getting location:', error);
    }
  };

  const fetchNearbyPlaces = async (lat, lng) => {
    try {
      const response = await locationAPI.getNearbyPlaces(lat, lng);
      if (response.success) {
        setNearbyPlaces(response.data);
      }
    } catch (error) {
      console.error('Error fetching nearby places:', error);
    }
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const getAlertIcon = (severity) => {
    switch (severity?.toLowerCase()) {
      case 'critical':
      case 'high':
        return <FaExclamationTriangle style={{ color: '#dc2626' }} />;
      case 'medium':
        return <FaExclamationTriangle style={{ color: '#f59e0b' }} />;
      case 'low':
        return <FaShieldAlt style={{ color: '#16a34a' }} />;
      default:
        return <FaExclamationTriangle style={{ color: '#6b7280' }} />;
    }
  };

  // Generate static map URL (fallback for when Google Maps API is not available)
  const getStaticMapUrl = () => {
    const baseUrl = 'https://maps.googleapis.com/maps/api/staticmap';
    const center = `${mapCenter.lat},${mapCenter.lng}`;
    const size = isFullscreen ? '1200x800' : '800x400';
    const markers = [];

    // Add user location marker
    if (currentLocation) {
      markers.push(`color:blue|${currentLocation.latitude},${currentLocation.longitude}`);
    }

    // Add alert markers
    alerts.forEach((alert, index) => {
      if (alert.location && alert.location.coordinates) {
        const [lng, lat] = alert.location.coordinates;
        const color = alert.severity === 'critical' ? 'red' : alert.severity === 'high' ? 'orange' : 'yellow';
        markers.push(`color:${color}|${lat},${lng}`);
      }
    });

    const markersParam = markers.length > 0 ? `&markers=${markers.join('&markers=')}` : '';

    return `${baseUrl}?center=${center}&zoom=${zoom}&size=${size}&maptype=roadmap${markersParam}&key=YOUR_API_KEY`;
  };

  return (
    <MapContainer $isFullscreen={isFullscreen} $height={height}>
      <MapHeader>
        <MapTitle>
          <FaMapMarkerAlt />
          Location & Safety Map
        </MapTitle>
        <MapControls>
          <LocationButton onClick={getCurrentLocation} title="Current Location">
            <FaLocationArrow />
          </LocationButton>
          <LocationButton
            onClick={() => setShowHeatmap(!showHeatmap)}
            style={{ background: showHeatmap ? '#ef4444' : 'rgba(255,255,255,0.2)' }}
            title="Toggle Heatmap"
          >
            <FaRoute />
          </LocationButton>
          <FullscreenButton onClick={toggleFullscreen}>
            {isFullscreen ? <FaCompress /> : <FaExpand />}
          </FullscreenButton>
        </MapControls>
      </MapHeader>

      <MapContent ref={mapRef}>
        {showHeatmap && (
          <div style={{
            position: 'absolute',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'radial-gradient(circle at 50% 50%, rgba(239, 68, 68, 0.4) 0%, rgba(239, 68, 68, 0.1) 50%, transparent 100%)',
            pointerEvents: 'none',
            zIndex: 5
          }} />
        )}
        {/* Interactive Map Placeholder */}
        <InteractiveMap>
          <MapPlaceholder>
            <FaMapMarkerAlt />
            <p>Interactive Map View</p>
            <small>Real-time location tracking and alert visualization</small>

            {currentLocation && (
              <LocationInfo>
                <h4>Your Current Location</h4>
                <p>Lat: {currentLocation.latitude.toFixed(6)}</p>
                <p>Lng: {currentLocation.longitude.toFixed(6)}</p>
              </LocationInfo>
            )}
          </MapPlaceholder>
        </InteractiveMap>

        {/* Map Overlays */}
        <MapOverlays>
          {/* User Location Marker */}
          {currentLocation && (
            <LocationMarker $lat={currentLocation.latitude} $lng={currentLocation.longitude}>
              <UserLocationIcon>
                <FaLocationArrow />
              </UserLocationIcon>
              <MarkerTooltip>Your Location</MarkerTooltip>
            </LocationMarker>
          )}

          {/* Alert Markers */}
          {alerts.map((alert, index) => {
            if (!alert.location || !alert.location.coordinates) return null;
            const [lng, lat] = alert.location.coordinates;

            return (
              <AlertMarker key={index} $lat={lat} $lng={lng} severity={alert.severity}>
                <AlertIcon severity={alert.severity}>
                  {getAlertIcon(alert.severity)}
                </AlertIcon>
                <MarkerTooltip>
                  <strong>{alert.title || alert.type}</strong>
                  <br />
                  {alert.description}
                </MarkerTooltip>
              </AlertMarker>
            );
          })}
        </MapOverlays>
      </MapContent>

      <MapLegend>
        <LegendItem>
          <FaLocationArrow style={{ color: '#3b82f6' }} />
          <span>Your Location</span>
        </LegendItem>
        <LegendItem>
          <FaExclamationTriangle style={{ color: '#dc2626' }} />
          <span>High Priority Alert</span>
        </LegendItem>
        <LegendItem>
          <FaExclamationTriangle style={{ color: '#f59e0b' }} />
          <span>Medium Priority Alert</span>
        </LegendItem>
        <LegendItem>
          <FaShieldAlt style={{ color: '#16a34a' }} />
          <span>Safety Information</span>
        </LegendItem>
      </MapLegend>

      {nearbyPlaces.length > 0 && (
        <NearbyPlaces>
          <h4>Nearby Important Places</h4>
          <PlacesList>
            {nearbyPlaces.slice(0, 5).map((place, index) => (
              <PlaceItem key={index}>
                <FaMapMarkerAlt />
                <div>
                  <strong>{place.name}</strong>
                  <small>{place.type} • {place.distance}m away</small>
                </div>
              </PlaceItem>
            ))}
          </PlacesList>
        </NearbyPlaces>
      )}
    </MapContainer>
  );
};

// Styled Components
const MapContainer = styled.div`
  width: 100%;
  height: ${({ $height }) => $height};
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  margin-bottom: 2rem;
  position: ${({ $isFullscreen }) => $isFullscreen ? 'fixed' : 'relative'};
  top: ${({ $isFullscreen }) => $isFullscreen ? '0' : 'auto'};
  left: ${({ $isFullscreen }) => $isFullscreen ? '0' : 'auto'};
  right: ${({ $isFullscreen }) => $isFullscreen ? '0' : 'auto'};
  bottom: ${({ $isFullscreen }) => $isFullscreen ? '0' : 'auto'};
  z-index: ${({ $isFullscreen }) => $isFullscreen ? '1000' : '1'};
  height: ${({ $isFullscreen, $height }) => $isFullscreen ? '100vh' : $height};
`;

const MapHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: ${({ theme }) => theme.colors.primary};
  color: white;
`;

const MapTitle = styled.h3`
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1.1rem;
`;

const MapControls = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const LocationButton = styled.button`
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: none;
  padding: 0.5rem;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: rgba(255, 255, 255, 0.3);
  }
`;

const FullscreenButton = styled.button`
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: none;
  padding: 0.5rem;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: rgba(255, 255, 255, 0.3);
  }
`;

const MapContent = styled.div`
  position: relative;
  height: calc(100% - 60px);
  background: #e2e8f0;
`;

const InteractiveMap = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const MapPlaceholder = styled.div`
  text-align: center;
  color: ${({ theme }) => theme.colors.gray};
  
  svg {
    font-size: 3rem;
    margin-bottom: 1rem;
    color: ${({ theme }) => theme.colors.primary};
  }
  
  p {
    font-size: 1.25rem;
    margin-bottom: 1rem;
    color: ${({ theme }) => theme.colors.dark};
  }

  small {
    color: ${({ theme }) => theme.colors.gray};
  }
`;

const LocationInfo = styled.div`
  margin-top: 2rem;
  padding: 1rem;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 8px;
  
  h4 {
    margin: 0 0 0.5rem 0;
    color: ${({ theme }) => theme.colors.primary};
  }
  
  p {
    margin: 0.25rem 0;
    font-family: monospace;
    font-size: 0.9rem;
  }
`;

const MapOverlays = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
`;

const LocationMarker = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  pointer-events: auto;
`;

const AlertMarker = styled.div`
  position: absolute;
  top: ${({ $lat }) => `${50 + ($lat - 28.6139) * 10}%`};
  left: ${({ $lng }) => `${50 + ($lng - 77.2090) * 10}%`};
  transform: translate(-50%, -50%);
  pointer-events: auto;
`;

const UserLocationIcon = styled.div`
  background: #3b82f6;
  color: white;
  padding: 0.5rem;
  border-radius: 50%;
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.4);
  animation: pulse 2s infinite;

  @keyframes pulse {
    0% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.7); }
    70% { box-shadow: 0 0 0 10px rgba(59, 130, 246, 0); }
    100% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0); }
  }
`;

const AlertIcon = styled.div`
  background: ${({ severity }) => {
    switch (severity?.toLowerCase()) {
      case 'critical': return '#dc2626';
      case 'high': return '#ea580c';
      case 'medium': return '#f59e0b';
      case 'low': return '#16a34a';
      default: return '#6b7280';
    }
  }};
  color: white;
  padding: 0.5rem;
  border-radius: 50%;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
`;

const MarkerTooltip = styled.div`
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 0.5rem;
  border-radius: 4px;
  font-size: 0.8rem;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s;
  margin-bottom: 0.5rem;

  ${LocationMarker}:hover &,
  ${AlertMarker}:hover & {
    opacity: 1;
  }

  &::after {
    content: '';
    position: absolute;
    top: 100%;
    left: 50%;
    transform: translateX(-50%);
    border: 4px solid transparent;
    border-top-color: rgba(0, 0, 0, 0.8);
  }
`;

const MapLegend = styled.div`
  position: absolute;
  bottom: 1rem;
  left: 1rem;
  background: rgba(255, 255, 255, 0.95);
  padding: 1rem;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const LegendItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.8rem;
  color: ${({ theme }) => theme.colors.dark};
`;

const NearbyPlaces = styled.div`
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: rgba(255, 255, 255, 0.95);
  padding: 1rem;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  max-width: 250px;

  h4 {
    margin: 0 0 0.75rem 0;
    font-size: 0.9rem;
    color: ${({ theme }) => theme.colors.dark};
  }
`;

const PlacesList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const PlaceItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.8rem;

  svg {
    color: ${({ theme }) => theme.colors.primary};
    flex-shrink: 0;
  }

  div {
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
  }

  strong {
    color: ${({ theme }) => theme.colors.dark};
  }

  small {
    color: ${({ theme }) => theme.colors.gray};
  }
`;

export default MapView;
