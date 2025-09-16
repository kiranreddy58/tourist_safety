import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter as Router } from 'react-router-dom';
import { ThemeProvider } from 'styled-components';
import { theme } from '@/styles/theme';
import Home from '../Home';

// Mock components that are used in Home
jest.mock('@/components/FeatureCard', () => ({
  __esModule: true,
  default: ({ icon, title, description }) => (
    <div data-testid="feature-card">
      <div>{icon}</div>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  ),
}));

// Helper function to render Home with all providers
const renderHome = () => {
  return render(
    <ThemeProvider theme={theme}>
      <Router>
        <Home />
      </Router>
    </ThemeProvider>
  );
};

describe('Home Page', () => {
  it('renders the hero section with title and description', () => {
    renderHome();
    
    // Check hero section content
    expect(screen.getByText(/Smart Tourist Safety Monitoring/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Ensuring the safety of tourists through advanced monitoring/i)
    ).toBeInTheDocument();
    
    // Check CTA buttons
    expect(screen.getByRole('link', { name: /register as tourist/i })).toHaveAttribute('href', '/register');
    expect(screen.getByRole('link', { name: /view dashboard/i })).toHaveAttribute('href', '/dashboard');
  });

  it('renders the features section with all feature cards', () => {
    renderHome();
    
    // Check if features section is rendered
    expect(screen.getByText(/Why Choose Our Platform/i)).toBeInTheDocument();
    
    // Check if all feature cards are rendered
    const featureCards = screen.getAllByTestId('feature-card');
    expect(featureCards.length).toBe(4); // Assuming there are 4 features
    
    // Check if feature titles are present
    expect(screen.getByText(/Real-time Tracking/i)).toBeInTheDocument();
    expect(screen.getByText(/Emergency Alerts/i)).toBeInTheDocument();
    expect(screen.getByText(/Safety Zones/i)).toBeInTheDocument();
    expect(screen.getByText(/24\/7 Support/i)).toBeInTheDocument();
  });

  it('renders the about section with app information', () => {
    renderHome();
    
    // Check about section content
    expect(screen.getByText(/About Our Platform/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Our platform provides comprehensive safety solutions for tourists/i)
    ).toBeInTheDocument();
    
    // Check if the learn more button is present
    expect(screen.getByRole('link', { name: /learn more/i })).toHaveAttribute('href', '/about');
  });

  it('navigates to register page when Register button is clicked', () => {
    renderHome();
    
    // Click on the Register button
    const registerButton = screen.getByRole('link', { name: /register as tourist/i });
    fireEvent.click(registerButton);
    
    // Check if navigation occurred
    expect(window.location.pathname).toBe('/register');
  });

  it('navigates to dashboard when View Dashboard button is clicked', () => {
    renderHome();
    
    // Click on the Dashboard button
    const dashboardButton = screen.getByRole('link', { name: /view dashboard/i });
    fireEvent.click(dashboardButton);
    
    // Check if navigation occurred
    expect(window.location.pathname).toBe('/dashboard');
  });

  it('applies correct theme styling', () => {
    const { container } = renderHome();
    
    // Check if theme colors are applied
    const heroSection = container.querySelector('section:first-of-type');
    expect(heroSection).toHaveStyle(`background-color: ${theme.colors.primary}`);
    
    // Check if buttons have correct theme colors
    const primaryButton = screen.getByRole('link', { name: /register as tourist/i });
    expect(primaryButton).toHaveStyle(`background-color: ${theme.colors.secondary}`);
    
    const secondaryButton = screen.getByRole('link', { name: /view dashboard/i });
    expect(secondaryButton).toHaveStyle(`border-color: ${theme.colors.light}`);
  });

  it('is responsive', () => {
    // Mock window.matchMedia for mobile view
    window.matchMedia = jest.fn().mockImplementation(query => ({
      matches: query === '(max-width: 768px)',
      addListener: jest.fn(),
      removeListener: jest.fn(),
    }));
    
    renderHome();
    
    // In mobile view, the hero content should stack vertically
    const heroContent = screen.getByTestId('hero-content');
    expect(heroContent).toHaveStyle('flex-direction: column');
    
    // Buttons should be full width on mobile
    const buttons = screen.getAllByRole('link');
    buttons.forEach(button => {
      expect(button).toHaveStyle('width: 100%');
    });
  });

  it('matches snapshot', () => {
    const { asFragment } = renderHome();
    expect(asFragment()).toMatchSnapshot();
  });
});
