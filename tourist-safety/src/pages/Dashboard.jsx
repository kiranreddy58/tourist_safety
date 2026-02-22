import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { FaMapMarkedAlt, FaExclamationTriangle, FaUsers, FaShieldAlt, FaBars, FaPhone, FaLocationArrow, FaBell, FaGlobe } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { useLanguage } from '../contexts/LanguageContext';
import SOSButton from '../components/SOSButton';
import StatsDashboard from '../components/StatsDashboard';
import AlertSystem from '../components/AlertSystem';
import MapView from '../components/MapView';
import { userAPI, alertAPI, emergencyAPI, geolocationAPI } from '../services/api';

const DashboardContainer = styled.div`
  padding: 2rem 1rem;
  max-width: 1400px;
  margin: 0 auto;
`;

const DashboardHeader = styled.div`
  margin-bottom: 2rem;
  
  h1 {
    color: ${({ theme }) => theme.colors.dark};
    margin-bottom: 0.5rem;
  }
  
  p {
    color: ${({ theme }) => theme.colors.gray};
    font-size: 1.1rem;
  }
`;

const DashboardGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 350px;
  gap: 2rem;
  
  @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
    grid-template-columns: 1fr;
  }
`;

const MainContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2rem;
`;

const Sidebar = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2rem;
  
  @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
    grid-row: 1;
  }
`;

const Section = styled.section`
  background: white;
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  padding: 1.5rem;
  box-shadow: ${({ theme }) => theme.shadows.md};
`;

const SectionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  
  h2 {
    font-size: 1.5rem;
    color: ${({ theme }) => theme.colors.dark};
    margin: 0;
  }
`;

const AlertsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const WelcomeSection = styled.div`
  background: linear-gradient(135deg, ${({ theme }) => theme.colors.primary}, ${({ theme }) => theme.colors.secondary});
  color: white;
  padding: 2rem;
  border-radius: 12px;
  margin-bottom: 2rem;

  h2 {
    margin: 0 0 0.5rem 0;
    font-size: 1.8rem;
  }

  p {
    margin: 0;
    opacity: 0.9;
  }
`;

const ConnectionStatus = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 1rem;
  padding: 0.5rem 1rem;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 20px;
  font-size: 0.9rem;
  color: ${({ $isConnected }) => $isConnected ? '#4ade80' : '#fbbf24'};
`;

const AlertsSection = styled.div`
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;

  h3 {
    margin: 0 0 1rem 0;
    color: ${({ theme }) => theme.colors.dark};
  }
`;

const AlertItem = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 0.5rem;
  background: ${({ severity }) => {
    switch (severity) {
      case 'critical': return '#fef2f2';
      case 'high': return '#fef2f2';
      case 'medium': return '#fffbeb';
      case 'low': return '#f0fdf4';
      default: return '#f8fafc';
    }
  }};
  border-left: 4px solid ${({ severity }) => {
    switch (severity) {
      case 'critical': return '#dc2626';
      case 'high': return '#dc2626';
      case 'medium': return '#f59e0b';
      case 'low': return '#10b981';
      default: return '#6b7280';
    }
  }};

  svg {
    color: ${({ severity }) => {
    switch (severity) {
      case 'critical': return '#dc2626';
      case 'high': return '#dc2626';
      case 'medium': return '#f59e0b';
      case 'low': return '#10b981';
      default: return '#6b7280';
    }
  }};
    margin-top: 0.2rem;
  }

  h4 {
    margin: 0 0 0.25rem 0;
    font-size: 1rem;
    color: ${({ theme }) => theme.colors.dark};
  }

  p {
    margin: 0 0 0.25rem 0;
    color: ${({ theme }) => theme.colors.gray};
    font-size: 0.9rem;
  }

  small {
    color: ${({ theme }) => theme.colors.gray};
    font-size: 0.8rem;
  }
`;

const LanguageSelector = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: white;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  margin-bottom: 1rem;
  
  select {
    border: none;
    outline: none;
    background: transparent;
    font-weight: 500;
    cursor: pointer;
  }
`;

const LocationSection = styled.div`
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);

  h3 {
    margin: 0 0 1rem 0;
    color: ${({ theme }) => theme.colors.dark};
  }
`;

const SidebarHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;

  h3 {
    margin: 0;
    color: ${({ theme }) => theme.colors.dark};
  }
`;

const SidebarToggle = styled.button`
  background: none;
  border: none;
  color: ${({ theme }) => theme.colors.dark};
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 4px;
  transition: ${({ theme }) => theme.transition.DEFAULT};

  &:hover {
    background-color: ${({ theme }) => theme.colors.light};
  }
`;

const EmergencyContacts = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const ContactCard = styled.a`
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: white;
  border-radius: 8px;
  text-decoration: none;
  color: inherit;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  transition: ${({ theme }) => theme.transition.DEFAULT};

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
  }

  svg {
    color: ${({ theme }) => theme.colors.primary};
    font-size: 1.5rem;
  }

  h4 {
    margin: 0 0 0.25rem 0;
    font-size: 1rem;
    color: ${({ theme }) => theme.colors.dark};
  }

  p {
    margin: 0;
    color: ${({ theme }) => theme.colors.gray};
    font-size: 0.9rem;
  }
`;

const LocationInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;

  svg {
    color: ${({ theme }) => theme.colors.primary};
    font-size: 1.5rem;
  }

  p {
    margin: 0.25rem 0;
    color: ${({ theme }) => theme.colors.dark};
    font-family: monospace;
  }

  small {
    color: ${({ theme }) => theme.colors.success};
    font-weight: 500;
  }
`;

const Dashboard = () => {
  const { user } = useAuth();
  const { alerts, isConnected } = useSocket();
  const { t, language, setLanguage } = useLanguage();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [userStats, setUserStats] = useState({});
  const [nearbyAlerts, setNearbyAlerts] = useState([]);
  const [emergencyContacts, setEmergencyContacts] = useState([]);
  const [userLocation, setUserLocation] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeDashboard = async () => {
      try {
        // Get user location using geolocationAPI
        const position = await geolocationAPI.getCurrentPosition();
        const location = {
          latitude: position.latitude,
          longitude: position.longitude
        };
        setUserLocation(location);

        // Update user location in backend if API is available
        try {
          await userAPI.updateLocation({
            coordinates: [position.longitude, position.latitude],
            address: 'Current Location',
            city: 'Unknown',
            country: 'Unknown'
          });
        } catch (apiError) {
          console.warn('Failed to update location to backend:', apiError);
        }

        // Fetch user stats
        const statsResponse = await userAPI.getStats();
        if (statsResponse.success) {
          setUserStats(statsResponse.data);
        }

        // Fetch nearby alerts
        const alertsResponse = await alertAPI.getNearbyAlerts(
          position.latitude,
          position.longitude,
          10000
        );
        if (alertsResponse.success) {
          setNearbyAlerts(alertsResponse.data);
        }

        // Fetch emergency contacts
        const contactsResponse = await emergencyAPI.getEmergencyContacts();
        if (contactsResponse.success) {
          const contacts = Object.entries(contactsResponse.data).map(([key, number]) => ({
            name: key.replace('_', ' ').toUpperCase(),
            number,
            icon: <FaPhone />
          }));
          setEmergencyContacts(contacts);
        }

      } catch (error) {
        console.error('Dashboard initialization error:', error);
        // Set default location if geolocation fails
        setUserLocation({
          latitude: 28.6139, // Default to New Delhi
          longitude: 77.2090
        });

        // Still try to fetch other data with default location
        try {
          const statsResponse = await userAPI.getStats();
          if (statsResponse.success) {
            setUserStats(statsResponse.data);
          }

          const alertsResponse = await alertAPI.getNearbyAlerts(
            28.6139,
            77.2090,
            10000
          );
          if (alertsResponse.success) {
            setNearbyAlerts(alertsResponse.data);
          }

          const contactsResponse = await emergencyAPI.getEmergencyContacts();
          if (contactsResponse.success) {
            const contacts = Object.entries(contactsResponse.data).map(([key, number]) => ({
              name: key.replace('_', ' ').toUpperCase(),
              number,
              icon: <FaPhone />
            }));
            setEmergencyContacts(contacts);
          }
        } catch (fallbackError) {
          console.warn('Error fetching data with default location:', fallbackError);
        }
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      initializeDashboard();
    }
  }, [user]);

  if (loading) {
    return (
      <DashboardContainer>
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          Loading dashboard...
        </div>
      </DashboardContainer>
    );
  }

  return (
    <DashboardContainer>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <DashboardHeader>
          <h1>{t('dashboard_title')}</h1>
          <p>{t('dashboard_subtitle')}</p>
        </DashboardHeader>
        <LanguageSelector>
          <FaGlobe />
          <select value={language} onChange={(e) => setLanguage(e.target.value)}>
            <option value="en">English</option>
            <option value="hi">हिंदी (Hindi)</option>
            <option value="bn">বাংলা (Bengali)</option>
            <option value="te">తెలుగు (Telugu)</option>
            <option value="mr">मराठी (Marathi)</option>
            <option value="ta">தமிழ் (Tamil)</option>
          </select>
        </LanguageSelector>
      </div>

      <DashboardGrid>
        <MainContent>
          <WelcomeSection>
            <h2>{t('welcome')}, {user?.name}!</h2>
            <p>{t('tourist_id')}: {user?.touristId}</p>
            <ConnectionStatus $isConnected={isConnected}>
              <FaBell />
              {isConnected ? t('real_time_active') : t('connecting')}
            </ConnectionStatus>
          </WelcomeSection>

          <StatsDashboard />

          <AlertSystem />

          <MapView
            alerts={nearbyAlerts}
            userLocation={userLocation}
            height="500px"
          />

          <AlertsSection>
            <h3>{t('nearby_alerts')}</h3>
            <AlertsList>
              {alerts.length > 0 ? (
                alerts.slice(0, 5).map((alert, index) => (
                  <AlertItem key={index} severity={alert.severity || 'medium'}>
                    <FaExclamationTriangle />
                    <div>
                      <h4>{alert.title || alert.type}</h4>
                      <p>{alert.message || alert.description}</p>
                      <small>{new Date(alert.timestamp).toLocaleString()}</small>
                    </div>
                  </AlertItem>
                ))
              ) : nearbyAlerts.length > 0 ? (
                nearbyAlerts.slice(0, 5).map((alert, index) => (
                  <AlertItem key={alert._id || index} severity={alert.severity?.toLowerCase()}>
                    <FaExclamationTriangle />
                    <div>
                      <h4>{alert.title}</h4>
                      <p>{alert.description}</p>
                      <small>{new Date(alert.createdAt).toLocaleString()}</small>
                    </div>
                  </AlertItem>
                ))
              ) : (
                <p>{t('no_alerts')}</p>
              )}
            </AlertsList>
          </AlertsSection>

          {userLocation && (
            <LocationSection>
              <h3>{t('your_location')}</h3>
              <LocationInfo>
                <FaLocationArrow />
                <div>
                  <p>{t('latitude')}: {userLocation.latitude.toFixed(6)}</p>
                  <p>{t('longitude')}: {userLocation.longitude.toFixed(6)}</p>
                  <small>{t('tracking_active')}</small>
                </div>
              </LocationInfo>
            </LocationSection>
          )}
        </MainContent>

        <Sidebar $isOpen={sidebarOpen}>
          <SidebarHeader>
            <h3>{t('emergency_services')}</h3>
            <SidebarToggle onClick={() => setSidebarOpen(!sidebarOpen)}>
              <FaBars />
            </SidebarToggle>
          </SidebarHeader>

          <EmergencyContacts>
            {emergencyContacts.length > 0 ? (
              emergencyContacts.map((contact, index) => (
                <ContactCard key={index} href={`tel:${contact.number}`}>
                  {contact.icon}
                  <div>
                    <h4>{contact.name}</h4>
                    <p>{contact.number}</p>
                  </div>
                </ContactCard>
              ))
            ) : (
              <div>
                <ContactCard href="tel:100">
                  <FaShieldAlt />
                  <div>
                    <h4>Police</h4>
                    <p>100</p>
                  </div>
                </ContactCard>
                <ContactCard href="tel:108">
                  <FaExclamationTriangle />
                  <div>
                    <h4>Ambulance</h4>
                    <p>108</p>
                  </div>
                </ContactCard>
                <ContactCard href="tel:101">
                  <FaExclamationTriangle />
                  <div>
                    <h4>Fire Department</h4>
                    <p>101</p>
                  </div>
                </ContactCard>
              </div>
            )}
          </EmergencyContacts>

          <SOSButton />
        </Sidebar>
      </DashboardGrid>
    </DashboardContainer>
  );
};

export default Dashboard;
