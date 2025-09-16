import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter as Router } from 'react-router-dom';
import { ThemeProvider } from 'styled-components';
import { theme } from '@/styles/theme';
import Footer from '../Footer';

// Helper function to render Footer with all providers
const renderFooter = () => {
  return render(
    <ThemeProvider theme={theme}>
      <Router>
        <Footer />
      </Router>
    </ThemeProvider>
  );
};

describe('Footer Component', () => {
  it('renders the footer with all sections', () => {
    renderFooter();
    
    // Check if footer sections are rendered
    expect(screen.getByText(/Smart Tourist Safety/i)).toBeInTheDocument();
    expect(screen.getByText(/Contact Us/i)).toBeInTheDocument();
    expect(screen.getByText(/Quick Links/i)).toBeInTheDocument();
    
    // Check if the current year is in the copyright text
    const currentYear = new Date().getFullYear();
    expect(screen.getByText(new RegExp(`© ${currentYear}`))).toBeInTheDocument();
    
    // Check if SIH ID is present
    expect(screen.getByText(/SIH ID: SIH25002/)).toBeInTheDocument();
  });

  it('renders all social media links', () => {
    renderFooter();
    
    // Check if social media links are present
    const socialLinks = [
      { name: /github/i, href: 'https://github.com' },
      { name: /linkedin/i, href: 'https://linkedin.com' },
      { name: /twitter/i, href: 'https://twitter.com' },
    ];
    
    socialLinks.forEach(({ name, href }) => {
      const link = screen.getByRole('link', { name });
      expect(link).toBeInTheDocument();
      expect(link).toHaveAttribute('href', href);
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    });
  });

  it('renders all contact information', () => {
    renderFooter();
    
    // Check if contact information is present
    expect(screen.getByText(/123 Safety Street, Tourist Hub, 100001/)).toBeInTheDocument();
    expect(screen.getByText(/\+1 234 567 8900/)).toBeInTheDocument();
    expect(screen.getByText(/safety@touristmonitor\.com/)).toBeInTheDocument();
  });

  it('renders all quick links with correct routes', () => {
    renderFooter();
    
    const quickLinks = [
      { text: /about us/i, href: '/about' },
      { text: /privacy policy/i, href: '/privacy' },
      { text: /terms of service/i, href: '/terms' },
      { text: /faq/i, href: '/faq' },
    ];
    
    quickLinks.forEach(({ text, href }) => {
      const link = screen.getByRole('link', { name: text });
      expect(link).toBeInTheDocument();
      expect(link).toHaveAttribute('href', href);
    });
  });

  it('applies correct styling to footer elements', () => {
    const { container } = renderFooter();
    
    // Check footer container styling
    const footer = container.querySelector('footer');
    expect(footer).toHaveStyle(`background-color: ${theme.colors.dark}`);
    expect(footer).toHaveStyle(`color: ${theme.colors.light}`);
    
    // Check logo styling
    const logo = screen.getByText(/Smart Tourist Safety/).closest('div');
    expect(logo).toHaveStyle(`color: ${theme.colors.primary}`);
    
    // Check social links hover effect
    const githubLink = screen.getByRole('link', { name: /github/i });
    expect(githubLink).toHaveStyle('transition: all 0.3s ease');
  });

  it('is responsive', () => {
    // Mock window.matchMedia
    window.matchMedia = jest.fn().mockImplementation(query => ({
      matches: query === '(max-width: 768px)',
      addListener: jest.fn(),
      removeListener: jest.fn(),
    }));
    
    renderFooter();
    
    // In mobile view, the grid should be a single column
    const footerContent = screen.getByTestId('footer-content');
    expect(footerContent).toHaveStyle('grid-template-columns: 1fr');
    
    // Text should be centered in mobile view
    expect(footerContent).toHaveStyle('text-align: center');
  });

  it('matches snapshot', () => {
    const { asFragment } = renderFooter();
    expect(asFragment()).toMatchSnapshot();
  });
});
