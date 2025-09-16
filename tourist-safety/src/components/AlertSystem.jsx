import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useSocket } from '../contexts/SocketContext';
import { useAuth } from '../contexts/AuthContext';
import { alertAPI } from '../services/api';
import { 
  FaExclamationTriangle, 
  FaShieldAlt, 
  FaTimes, 
  FaMapMarkerAlt,
  FaClock,
  FaUser,
  FaCheck
} from 'react-icons/fa';

const AlertSystem = () => {
  const { user } = useAuth();
  const { alerts, sendAlert, isConnected } = useSocket();
  const [activeAlerts, setActiveAlerts] = useState([]);
  const [showCreateAlert, setShowCreateAlert] = useState(false);
  const [newAlert, setNewAlert] = useState({
    type: 'safety',
    severity: 'medium',
    title: '',
    description: '',
    location: null
  });

  useEffect(() => {
    // Filter and sort alerts by timestamp
    const sortedAlerts = alerts
      .filter(alert => alert.isActive !== false)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    setActiveAlerts(sortedAlerts.slice(0, 10)); // Show latest 10 alerts
  }, [alerts]);

  const handleCreateAlert = async (e) => {
    e.preventDefault();
    
    try {
      // Get current location
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(async (position) => {
          const alertData = {
            ...newAlert,
            location: {
              type: 'Point',
              coordinates: [position.coords.longitude, position.coords.latitude],
              address: 'Current Location'
            },
            reportedBy: user._id,
            timestamp: new Date().toISOString()
          };

          // Send to backend
          const response = await alertAPI.createAlert(alertData);
          if (response.success) {
            // Send real-time alert
            sendAlert(response.data);
            
            // Reset form
            setNewAlert({
              type: 'safety',
              severity: 'medium',
              title: '',
              description: '',
              location: null
            });
            setShowCreateAlert(false);
          }
        });
      }
    } catch (error) {
      console.error('Error creating alert:', error);
    }
  };

  const handleDismissAlert = async (alertId) => {
    try {
      await alertAPI.updateAlertStatus(alertId, 'acknowledged');
      setActiveAlerts(prev => prev.filter(alert => alert._id !== alertId));
    } catch (error) {
      console.error('Error dismissing alert:', error);
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity?.toLowerCase()) {
      case 'critical': return '#dc2626';
      case 'high': return '#ea580c';
      case 'medium': return '#d97706';
      case 'low': return '#16a34a';
      default: return '#6b7280';
    }
  };

  const getSeverityIcon = (type) => {
    switch (type?.toLowerCase()) {
      case 'emergency': return <FaExclamationTriangle />;
      case 'safety': return <FaShieldAlt />;
      case 'traffic': return <FaMapMarkerAlt />;
      default: return <FaExclamationTriangle />;
    }
  };

  return (
    <AlertContainer>
      <AlertHeader>
        <h3>Real-Time Alert System</h3>
        <ConnectionIndicator $isConnected={isConnected}>
          <div className="indicator" />
          {isConnected ? 'Connected' : 'Disconnected'}
        </ConnectionIndicator>
      </AlertHeader>

      <AlertActions>
        <CreateAlertButton onClick={() => setShowCreateAlert(true)}>
          Report Alert
        </CreateAlertButton>
      </AlertActions>

      {showCreateAlert && (
        <CreateAlertModal>
          <ModalContent>
            <ModalHeader>
              <h4>Create New Alert</h4>
              <CloseButton onClick={() => setShowCreateAlert(false)}>
                <FaTimes />
              </CloseButton>
            </ModalHeader>
            
            <AlertForm onSubmit={handleCreateAlert}>
              <FormGroup>
                <label>Alert Type</label>
                <select 
                  value={newAlert.type} 
                  onChange={(e) => setNewAlert({...newAlert, type: e.target.value})}
                  required
                >
                  <option value="safety">Safety Concern</option>
                  <option value="emergency">Emergency</option>
                  <option value="traffic">Traffic Issue</option>
                  <option value="weather">Weather Alert</option>
                  <option value="crime">Crime Report</option>
                </select>
              </FormGroup>

              <FormGroup>
                <label>Severity Level</label>
                <select 
                  value={newAlert.severity} 
                  onChange={(e) => setNewAlert({...newAlert, severity: e.target.value})}
                  required
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </FormGroup>

              <FormGroup>
                <label>Alert Title</label>
                <input
                  type="text"
                  value={newAlert.title}
                  onChange={(e) => setNewAlert({...newAlert, title: e.target.value})}
                  placeholder="Brief description of the alert"
                  required
                />
              </FormGroup>

              <FormGroup>
                <label>Description</label>
                <textarea
                  value={newAlert.description}
                  onChange={(e) => setNewAlert({...newAlert, description: e.target.value})}
                  placeholder="Detailed description of the situation"
                  rows="4"
                  required
                />
              </FormGroup>

              <FormActions>
                <button type="button" onClick={() => setShowCreateAlert(false)}>
                  Cancel
                </button>
                <button type="submit">Create Alert</button>
              </FormActions>
            </AlertForm>
          </ModalContent>
        </CreateAlertModal>
      )}

      <AlertsList>
        {activeAlerts.length > 0 ? (
          activeAlerts.map((alert, index) => (
            <AlertCard key={alert._id || index} severity={alert.severity}>
              <AlertIcon severity={alert.severity}>
                {getSeverityIcon(alert.type)}
              </AlertIcon>
              
              <AlertContent>
                <AlertTitle>{alert.title || alert.type}</AlertTitle>
                <AlertDescription>{alert.description || alert.message}</AlertDescription>
                
                <AlertMeta>
                  <MetaItem>
                    <FaClock />
                    {new Date(alert.timestamp || alert.createdAt).toLocaleString()}
                  </MetaItem>
                  
                  {alert.location && (
                    <MetaItem>
                      <FaMapMarkerAlt />
                      {alert.location.address || 'Location Available'}
                    </MetaItem>
                  )}
                  
                  {alert.reportedBy && (
                    <MetaItem>
                      <FaUser />
                      Reported by Tourist
                    </MetaItem>
                  )}
                </AlertMeta>
              </AlertContent>

              <AlertActions>
                <DismissButton onClick={() => handleDismissAlert(alert._id)}>
                  <FaCheck />
                </DismissButton>
              </AlertActions>
            </AlertCard>
          ))
        ) : (
          <NoAlerts>
            <FaShieldAlt />
            <p>No active alerts in your area</p>
            <small>Stay safe and enjoy your travels!</small>
          </NoAlerts>
        )}
      </AlertsList>
    </AlertContainer>
  );
};

// Styled Components
const AlertContainer = styled.div`
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
`;

const AlertHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;

  h3 {
    margin: 0;
    color: ${({ theme }) => theme.colors.dark};
  }
`;

const ConnectionIndicator = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  color: ${({ $isConnected }) => $isConnected ? '#16a34a' : '#dc2626'};

  .indicator {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: ${({ $isConnected }) => $isConnected ? '#16a34a' : '#dc2626'};
    animation: ${({ $isConnected }) => $isConnected ? 'pulse 2s infinite' : 'none'};
  }

  @keyframes pulse {
    0% { opacity: 1; }
    50% { opacity: 0.5; }
    100% { opacity: 1; }
  }
`;

const AlertActions = styled.div`
  margin-bottom: 1.5rem;
`;

const CreateAlertButton = styled.button`
  background: ${({ theme }) => theme.colors.primary};
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s;

  &:hover {
    background: ${({ theme }) => theme.colors.primaryDark};
    transform: translateY(-1px);
  }
`;

const CreateAlertModal = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const ModalContent = styled.div`
  background: white;
  border-radius: 12px;
  padding: 2rem;
  max-width: 500px;
  width: 90%;
  max-height: 80vh;
  overflow-y: auto;
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;

  h4 {
    margin: 0;
    color: ${({ theme }) => theme.colors.dark};
  }
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: ${({ theme }) => theme.colors.gray};
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 4px;

  &:hover {
    background: ${({ theme }) => theme.colors.light};
    color: ${({ theme }) => theme.colors.dark};
  }
`;

const AlertForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;

  label {
    font-weight: 500;
    color: ${({ theme }) => theme.colors.dark};
  }

  input, select, textarea {
    padding: 0.75rem;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: 8px;
    font-size: 1rem;

    &:focus {
      outline: none;
      border-color: ${({ theme }) => theme.colors.primary};
    }
  }

  textarea {
    resize: vertical;
    min-height: 100px;
  }
`;

const FormActions = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 1rem;

  button {
    padding: 0.75rem 1.5rem;
    border-radius: 8px;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.2s;

    &[type="button"] {
      background: ${({ theme }) => theme.colors.light};
      color: ${({ theme }) => theme.colors.dark};
      border: 1px solid ${({ theme }) => theme.colors.border};

      &:hover {
        background: ${({ theme }) => theme.colors.gray};
      }
    }

    &[type="submit"] {
      background: ${({ theme }) => theme.colors.primary};
      color: white;
      border: none;

      &:hover {
        background: ${({ theme }) => theme.colors.primaryDark};
      }
    }
  }
`;

const AlertsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const AlertCard = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 1rem;
  border-radius: 8px;
  border-left: 4px solid ${({ severity }) => {
    switch (severity?.toLowerCase()) {
      case 'critical': return '#dc2626';
      case 'high': return '#ea580c';
      case 'medium': return '#d97706';
      case 'low': return '#16a34a';
      default: return '#6b7280';
    }
  }};
  background: ${({ severity }) => {
    switch (severity?.toLowerCase()) {
      case 'critical': return '#fef2f2';
      case 'high': return '#fff7ed';
      case 'medium': return '#fffbeb';
      case 'low': return '#f0fdf4';
      default: return '#f8fafc';
    }
  }};
`;

const AlertIcon = styled.div`
  color: ${({ severity }) => {
    switch (severity?.toLowerCase()) {
      case 'critical': return '#dc2626';
      case 'high': return '#ea580c';
      case 'medium': return '#d97706';
      case 'low': return '#16a34a';
      default: return '#6b7280';
    }
  }};
  font-size: 1.2rem;
  margin-top: 0.2rem;
`;

const AlertContent = styled.div`
  flex: 1;
`;

const AlertTitle = styled.h4`
  margin: 0 0 0.5rem 0;
  color: ${({ theme }) => theme.colors.dark};
  font-size: 1rem;
`;

const AlertDescription = styled.p`
  margin: 0 0 0.75rem 0;
  color: ${({ theme }) => theme.colors.gray};
  font-size: 0.9rem;
  line-height: 1.4;
`;

const AlertMeta = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
`;

const MetaItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.8rem;
  color: ${({ theme }) => theme.colors.gray};

  svg {
    font-size: 0.7rem;
  }
`;

const DismissButton = styled.button`
  background: ${({ theme }) => theme.colors.success};
  color: white;
  border: none;
  padding: 0.5rem;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: ${({ theme }) => theme.colors.successDark};
    transform: scale(1.1);
  }
`;

const NoAlerts = styled.div`
  text-align: center;
  padding: 3rem 1rem;
  color: ${({ theme }) => theme.colors.gray};

  svg {
    font-size: 3rem;
    margin-bottom: 1rem;
    color: ${({ theme }) => theme.colors.success};
  }

  p {
    margin: 0 0 0.5rem 0;
    font-size: 1.1rem;
    color: ${({ theme }) => theme.colors.dark};
  }

  small {
    font-size: 0.9rem;
  }
`;

export default AlertSystem;
