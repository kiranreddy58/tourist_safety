import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter as Router } from 'react-router-dom';
import { ThemeProvider } from 'styled-components';
import { theme } from '@/styles/theme';
import Register from '../Register';

// Mock the API call
const mockRegister = jest.fn().mockResolvedValue({
  success: true,
  data: {
    id: '123',
    name: 'Test User',
    email: 'test@example.com',
    touristId: 'TOUR-123456',
  },
});

// Mock the useNavigate hook
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

// Helper function to render Register with all providers
const renderRegister = () => {
  return render(
    <ThemeProvider theme={theme}>
      <Router>
        <Register />
      </Router>
    </ThemeProvider>
  );
};

describe('Register Page', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  it('renders the registration form with all fields', () => {
    renderRegister();
    
    // Check if form fields are rendered
    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/passport or id number/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/emergency contact/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /register/i })).toBeInTheDocument();
  });

  it('validates form fields before submission', async () => {
    renderRegister();
    
    // Try to submit empty form
    const submitButton = screen.getByRole('button', { name: /register/i });
    fireEvent.click(submitButton);
    
    // Check for validation errors
    expect(await screen.findByText(/name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/email is required/i)).toBeInTheDocument();
    expect(screen.getByText(/passport or id is required/i)).toBeInTheDocument();
    expect(screen.getByText(/emergency contact is required/i)).toBeInTheDocument();
    
    // Fill in invalid email
    const emailInput = screen.getByLabelText(/email address/i);
    fireEvent.change(emailInput, { target: { value: 'invalid-email' } });
    
    expect(await screen.findByText(/enter a valid email/i)).toBeInTheDocument();
  });

  it('submits the form with valid data', async () => {
    // Mock the API call
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            success: true,
            data: {
              id: '123',
              name: 'Test User',
              email: 'test@example.com',
              touristId: 'TOUR-123456',
            },
          }),
      })
    );
    
    renderRegister();
    
    // Fill in the form
    fireEvent.change(screen.getByLabelText(/full name/i), {
      target: { value: 'Test User' },
    });
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: 'test@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/passport or id number/i), {
      target: { value: 'A1234567' },
    });
    fireEvent.change(screen.getByLabelText(/emergency contact/i), {
      target: { value: '+1234567890' },
    });
    
    // Submit the form
    fireEvent.click(screen.getByRole('button', { name: /register/i }));
    
    // Check if loading state is shown
    expect(screen.getByRole('button', { name: /registering.../i })).toBeDisabled();
    
    // Wait for the API call to complete
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/register'),
        expect.objectContaining({
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: 'Test User',
            email: 'test@example.com',
            passportId: 'A1234567',
            emergencyContact: '+1234567890',
          }),
        })
      );
    });
    
    // Check if success message is shown
    expect(await screen.findByText(/registration successful/i)).toBeInTheDocument();
    expect(screen.getByText(/your tourist id is:/i)).toBeInTheDocument();
    expect(screen.getByText(/TOUR-123456/i)).toBeInTheDocument();
  });

  it('handles API errors gracefully', async () => {
    // Mock a failed API call
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: false,
        json: () =>
          Promise.resolve({
            success: false,
            message: 'Email already registered',
          }),
      })
    );
    
    renderRegister();
    
    // Fill in the form
    fireEvent.change(screen.getByLabelText(/full name/i), {
      target: { value: 'Test User' },
    });
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: 'existing@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/passport or id number/i), {
      target: { value: 'A1234567' },
    });
    fireEvent.change(screen.getByLabelText(/emergency contact/i), {
      target: { value: '+1234567890' },
    });
    
    // Submit the form
    fireEvent.click(screen.getByRole('button', { name: /register/i }));
    
    // Check if error message is shown
    expect(
      await screen.findByText(/email already registered/i)
    ).toBeInTheDocument();
  });

  it('navigates to login page when login link is clicked', () => {
    renderRegister();
    
    const loginLink = screen.getByRole('link', { name: /login/i });
    fireEvent.click(loginLink);
    
    expect(mockNavigate).toHaveBeenCalledWith('/login');
  });

  it('matches snapshot', () => {
    const { asFragment } = renderRegister();
    expect(asFragment()).toMatchSnapshot();
  });
});
