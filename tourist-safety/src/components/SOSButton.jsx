import React, { useState, useEffect } from 'react';
import styled, { keyframes } from 'styled-components';
import { FaExclamationTriangle, FaSpinner, FaMapMarkerAlt } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { emergencyAPI, geolocationAPI } from '../services/api';

const pulse = keyframes`
  0% {
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.7);
  }
  70% {
    transform: scale(1.05);
    box-shadow: 0 0 0 20px rgba(220, 38, 38, 0);
  }
  100% {
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(220, 38, 38, 0);
  }
`;

const SOSButtonContainer = styled.div`
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  z-index: ${({ theme }) => theme.zIndex[30]};
`;

const SOSButtonElement = styled.button`
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background-color: ${({ theme }) => theme.colors.danger};
  color: white;
  border: none;
  font-size: 1.25rem;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  animation: ${pulse} 2s infinite;
  
  &:hover {
    transform: scale(1.05);
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
  }
  
  &:active {
    transform: scale(0.98);
  }
`;

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: ${({ theme }) => theme.zIndex[50]};
  backdrop-filter: blur(4px);
`;

const ModalContent = styled.div`
  background: white;
  border-radius: ${({ theme }) => theme.borderRadius.xl};
  padding: 2.5rem;
  max-width: 500px;
  width: 90%;
  text-align: center;
  position: relative;
  animation: ${pulse} 1.5s infinite;
  border: 4px solid ${({ theme }) => theme.colors.danger};
`;

const ModalTitle = styled.h2`
  color: ${({ theme }) => theme.colors.danger};
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
`;

const ModalMessage = styled.p`
  color: ${({ theme }) => theme.colors.dark};
  margin-bottom: 2rem;
  font-size: 1.1rem;
  line-height: 1.6;
`;

const ModalActions = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: center;
`;

const Button = styled.button`
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: ${({ theme }) => theme.borderRadius.DEFAULT};
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  
  &.danger {
    background-color: ${({ theme }) => theme.colors.danger};
    color: white;
    
    &:hover {
      background-color: ${({ theme }) => theme.colors.dangerDark};
    }
  }
  
  &.secondary {
    background-color: ${({ theme }) => theme.colors.lightGray};
    color: ${({ theme }) => theme.colors.dark};
    
    &:hover {
      background-color: ${({ theme }) => theme.colors.gray};
      color: white;
    }
  }
`;

const CloseButton = styled.button`
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: none;
  border: none;
  color: ${({ theme }) => theme.colors.gray};
  font-size: 1.5rem;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  
  &:hover {
    background-color: ${({ theme }) => theme.colors.lightGray};
    color: ${({ theme }) => theme.colors.dark};
  }
`;

const Countdown = styled.div`
  font-size: 1.5rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.danger};
  margin: 1rem 0;
`;

const SOSButton = ({ size = 'large', className }) => {
  const { user } = useAuth();
  const { sendSOSAlert } = useSocket();
  const [isPressed, setIsPressed] = useState(false);
  const [countdown, setCountdown] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [location, setLocation] = useState(null);
  const [locationError, setLocationError] = useState(null);

  // Get user location on component mount
  useEffect(() => {
    const getCurrentLocation = async () => {
      try {
        const position = await geolocationAPI.getCurrentPosition();
        setLocation({
          latitude: position.latitude,
          longitude: position.longitude,
          accuracy: position.accuracy
        });
      } catch (error) {
        setLocationError(error.message);
        console.error('Location error:', error);
      }
    };

    getCurrentLocation();
  }, []);

  const handlePress = () => {
    if (!location) {
      alert('Location not available. Please enable location services.');
      return;
    }

    setIsPressed(true);
    setCountdown(5);
    
    // Start countdown
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          triggerSOS();
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const triggerSOS = async () => {
    setIsLoading(true);
    
    try {
      const sosData = {
        userId: user?.id,
        location: {
          coordinates: [location.longitude, location.latitude],
          address: 'Current Location',
          city: 'Unknown',
          country: 'Unknown'
        },
        message: 'Emergency SOS alert triggered by user',
        timestamp: new Date().toISOString()
      };

      // Send via API
      await emergencyAPI.createSOSAlert(sosData);
      
      // Send via Socket for real-time
      sendSOSAlert(sosData);
      
      alert('SOS Alert Sent Successfully! Emergency services have been notified.');
      
    } catch (error) {
      console.error('SOS Error:', error);
      alert('Failed to send SOS alert. Please try again or call emergency services directly.');
    } finally {
      setIsLoading(false);
      setIsPressed(false);
    }
    setEmergencyTriggered(false);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  return (
    <>
      <SOSButtonContainer>
        <SOSButtonElement onClick={handleSOSClick}>
          <FaExclamationTriangle size={24} />
        </SOSButtonElement>
      </SOSButtonContainer>

      {isModalOpen && (
        <ModalOverlay>
          <ModalContent>
            <CloseButton onClick={handleCancel}>
              <FaTimes />
            </CloseButton>
            
            <ModalTitle>
              <FaExclamationTriangle />
              {emergencyTriggered ? 'Help is on the way!' : 'Emergency Alert'}
            </ModalTitle>
            
            {!emergencyTriggered ? (
              <>
                <ModalMessage>
                  You are about to send an emergency alert. Authorities will be notified of your location.
                  This action cannot be undone.
                </ModalMessage>
                <Countdown>{countdown}</Countdown>
                <ModalActions>
                  <Button 
                    className="secondary" 
                    onClick={handleCancel}
                    disabled={emergencyTriggered}
                  >
                    Cancel
                  </Button>
                  <Button 
                    className="danger" 
                    onClick={triggerEmergency}
                    disabled={emergencyTriggered}
                  >
                    <FaExclamationTriangle />
                    Call for Help
                  </Button>
                </ModalActions>
              </>
            ) : (
              <>
                <ModalMessage>
                  Help has been dispatched to your location. Please stay where you are and remain calm. 
                  Emergency services will reach you as soon as possible.
                </ModalMessage>
                <ModalActions>
                  <Button 
                    className="secondary" 
                    onClick={handleCancel}
                  >
                    Close
                  </Button>
                </ModalActions>
              </>
            )}
          </ModalContent>
        </ModalOverlay>
      )}
    </>
  );
};

export default SOSButton;
