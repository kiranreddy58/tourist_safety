import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter as Router } from 'react-router-dom';
import { ThemeProvider } from 'styled-components';
import { theme } from '@/styles/theme';
import Dashboard from '../Dashboard';

// Mock child components
jest.mock('@/components/MapView', () => () => <div data-testid="map-view">Map View</div>);
jest.mock('@/components/AlertCard', () => ({ title, message }) => (
  <div data-testid="alert-card">
    <h3>{title}</h3>
    <p>{message}</p>
  </div>
));
jest.mock('@/components/StatsDashboard', () => () => (
  <div data-testid="stats-dashboard">Stats Dashboard</div>
));
jest.mock('@/components/SOSButton', () => () => (
  <button data-testid="sos-button">SOS</button>
));
jest.mock('@/components/ChatbotWidget', () => () => (
  <div data-testid="chatbot-widget">Chatbot</div>
));

// Helper function to render Dashboard with all providers
const renderDashboard = (props = {}) => {
  return render(
    <ThemeProvider theme={theme}>
      <Router>
        <Dashboard {...props} />
      </Router>
    </ThemeProvider>
  );
};

describe('Dashboard Page', () => {
  beforeEach(() => {
    // Mock window.matchMedia
    window.matchMedia = jest.fn().mockImplementation(query => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
    }));
  });

  it('renders all dashboard components', () => {
    renderDashboard();
    
    // Check if all main components are rendered
    expect(screen.getByTestId('map-view')).toBeInTheDocument();
    expect(screen.getByTestId('stats-dashboard')).toBeInTheDocument();
    expect(screen.getByTestId('sos-button')).toBeInTheDocument();
    expect(screen.getByTestId('chatbot-widget')).toBeInTheDocument();
    
    // Check if alert cards are rendered
    const alertCards = screen.getAllByTestId('alert-card');
    expect(alertCards.length).toBeGreaterThan(0);
  });

  it('displays the welcome message with user name', () => {
    const mockUser = { name: 'John Doe' };
    renderDashboard({ user: mockUser });
    
    expect(screen.getByText(/welcome, john doe!/i)).toBeInTheDocument();
  });

  it('toggles the sidebar on mobile view', () => {
    // Mock mobile view
    window.matchMedia = jest.fn().mockImplementation(query => ({
      matches: query === '(max-width: 768px)',
      addListener: jest.fn(),
      removeListener: jest.fn(),
    }));
    
    renderDashboard();
    
    // Check if sidebar is initially hidden on mobile
    const sidebar = screen.getByRole('complementary');
    expect(sidebar).toHaveStyle('transform: translateX(-100%)');
    
    // Click menu button to show sidebar
    const menuButton = screen.getByLabelText('Open menu');
    fireEvent.click(menuButton);
    
    // Check if sidebar is visible
    expect(sidebar).toHaveStyle('transform: translateX(0)');
    
    // Click close button to hide sidebar
    const closeButton = screen.getByLabelText('Close menu');
    fireEvent.click(closeButton);
    
    // Check if sidebar is hidden again
    expect(sidebar).toHaveStyle('transform: translateX(-100%)');
  });

  it('displays emergency contacts section', () => {
    renderDashboard();
    
    expect(screen.getByText(/emergency contacts/i)).toBeInTheDocument();
    
    // Check if emergency numbers are displayed
    expect(screen.getByText(/police/i)).toBeInTheDocument();
    expect(screen.getByText(/ambulance/i)).toBeInTheDocument();
    expect(screen.getByText(/fire department/i)).toBeInTheDocument();
  });

  it('handles SOS button click', () => {
    const mockSOS = jest.fn();
    renderDashboard({ onSOS: mockSOS });
    
    const sosButton = screen.getByTestId('sos-button');
    fireEvent.click(sosButton);
    
    expect(mockSOS).toHaveBeenCalled();
  });

  it('matches snapshot', () => {
    const { asFragment } = renderDashboard();
    expect(asFragment()).toMatchSnapshot();
  });
});
