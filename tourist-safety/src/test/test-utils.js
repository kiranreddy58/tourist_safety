import React from 'react';
import { render } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { BrowserRouter as Router } from 'react-router-dom';
import { theme } from '@/styles/theme';

// Create a custom render function that includes all providers
const AllTheProviders = ({ children }) => {
  return (
    <ThemeProvider theme={theme}>
      <Router>
        {children}
      </Router>
    </ThemeProvider>
  );
};

const customRender = (ui, options) =>
  render(ui, { wrapper: AllTheProviders, ...options });

// Re-export everything
export * from '@testing-library/react';

// Override render method
export { customRender as render };

// Helper functions
export const renderWithTheme = (component) => {
  return render(
    <ThemeProvider theme={theme}>
      {component}
    </ThemeProvider>
  );
};

export const renderWithRouter = (component, { route = '/' } = {}) => {
  window.history.pushState({}, 'Test page', route);
  return render(
    <Router>
      {component}
    </Router>
  );
};

export const renderWithAllProviders = (component, { route = '/' } = {}) => {
  window.history.pushState({}, 'Test page', route);
  return render(
    <ThemeProvider theme={theme}>
      <Router>
        {component}
      </Router>
    </ThemeProvider>
  );
};

// Mock components
export const MockThemeProvider = ({ children }) => (
  <ThemeProvider theme={theme}>{children}</ThemeProvider>
);

export const MockRouter = ({ children, initialEntries = ['/'] }) => (
  <Router initialEntries={initialEntries}>
    {children}
  </Router>
);

// Test data generators
export const createMockUser = (overrides = {}) => ({
  id: '1',
  name: 'Test User',
  email: 'test@example.com',
  role: 'user',
  ...overrides,
});

export const createMockAlert = (overrides = {}) => ({
  id: 'alert-1',
  title: 'Safety Alert',
  message: 'This is a test alert',
  type: 'warning',
  timestamp: new Date().toISOString(),
  ...overrides,
});

// Mock hooks
export const mockUseState = (state) => {
  const setState = jest.fn();
  const useStateSpy = jest.spyOn(React, 'useState');
  useStateSpy.mockImplementation((initialState) => [state, setState]);
  return [state, setState];
};

export const mockUseEffect = () => {
  const useEffectSpy = jest.spyOn(React, 'useEffect');
  useEffectSpy.mockImplementation((effect) => effect());
  return useEffectSpy;
};

// Mock context providers
export const MockAuthProvider = ({ children, value = {} }) => {
  const contextValue = {
    isAuthenticated: false,
    user: null,
    login: jest.fn(),
    logout: jest.fn(),
    ...value,
  };
  
  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

// Mock navigation
export const mockNavigate = jest.fn();

export const mockUseNavigate = () => {
  const useNavigateSpy = jest.spyOn(require('react-router-dom'), 'useNavigate');
  useNavigateSpy.mockImplementation(() => mockNavigate);
  return mockNavigate;
};

// Mock window properties
export const mockWindowProperty = (property, value) => {
  const { [property]: originalProperty } = window;
  delete window[property];
  beforeAll(() => {
    window[property] = value;
  });
  afterAll(() => {
    window[property] = originalProperty;
  });
};

// Cleanup after tests
export const cleanup = () => {
  jest.clearAllMocks();
  localStorage.clear();
  sessionStorage.clear();
};
