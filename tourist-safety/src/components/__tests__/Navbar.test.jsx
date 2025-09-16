import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter as Router } from 'react-router-dom';
import { ThemeProvider } from 'styled-components';
import { theme } from '@/styles/theme';
import Navbar from '../Navbar';

// Mock the useAuth hook
jest.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    isAuthenticated: false,
    logout: jest.fn(),
  }),
}));

// Helper function to render Navbar with all providers
const renderNavbar = (props = {}) => {
  return render(
    <ThemeProvider theme={theme}>
      <Router>
        <Navbar {...props} />
      </Router>
    </ThemeProvider>
  );
};

describe('Navbar Component', () => {
  it('renders the navbar with logo and navigation links', () => {
    renderNavbar();
    
    // Check if logo is rendered
    expect(screen.getByText(/Smart Tourist Safety/i)).toBeInTheDocument();
    
    // Check if navigation links are rendered
    expect(screen.getByRole('link', { name: /home/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /dashboard/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /register/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /about/i })).toBeInTheDocument();
  });

  it('shows login button when user is not authenticated', () => {
    renderNavbar();
    expect(screen.getByRole('button', { name: /login/i })).toBeInTheDocument();
  });

  it('shows user menu when user is authenticated', () => {
    // Mock the useAuth hook to return an authenticated user
    jest.mock('@/hooks/useAuth', () => ({
      useAuth: () => ({
        isAuthenticated: true,
        user: { name: 'Test User' },
        logout: jest.fn(),
      }),
    }));
    
    renderNavbar({ isAuthenticated: true });
    
    // Check if user menu is shown
    expect(screen.getByText(/test user/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /logout/i })).toBeInTheDocument();
  });

  it('toggles mobile menu when menu button is clicked', () => {
    renderNavbar();
    
    // Menu should be closed by default
    expect(screen.queryByRole('navigation')).not.toHaveClass('open');
    
    // Click the menu button
    const menuButton = screen.getByRole('button', { name: /menu/i });
    fireEvent.click(menuButton);
    
    // Menu should be open after click
    expect(screen.getByRole('navigation')).toHaveClass('open');
    
    // Click the menu button again
    fireEvent.click(menuButton);
    
    // Menu should be closed after second click
    expect(screen.queryByRole('navigation')).not.toHaveClass('open');
  });

  it('navigates to the correct route when a link is clicked', () => {
    renderNavbar();
    
    // Click on the Dashboard link
    const dashboardLink = screen.getByRole('link', { name: /dashboard/i });
    fireEvent.click(dashboardLink);
    
    // Check if the URL has changed
    expect(window.location.pathname).toBe('/dashboard');
  });

  it('shows active state for the current route', () => {
    // Mock the useLocation hook to return the current path
    jest.mock('react-router-dom', () => ({
      ...jest.requireActual('react-router-dom'),
      useLocation: () => ({
        pathname: '/dashboard',
      }),
    }));
    
    renderNavbar();
    
    // Dashboard link should have active class
    const dashboardLink = screen.getByRole('link', { name: /dashboard/i });
    expect(dashboardLink).toHaveClass('active');
    
    // Other links should not have active class
    const homeLink = screen.getByRole('link', { name: /home/i });
    expect(homeLink).not.toHaveClass('active');
  });
});
