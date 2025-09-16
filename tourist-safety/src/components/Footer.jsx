import React from 'react';
import styled from 'styled-components';
import { FaGithub, FaLinkedin, FaTwitter, FaMapMarkerAlt, FaPhone, FaEnvelope } from 'react-icons/fa';

const FooterContainer = styled.footer`
  background-color: ${({ theme }) => theme.colors.dark};
  color: ${({ theme }) => theme.colors.light};
  padding: 3rem 0;
  margin-top: auto;
`;

const FooterContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 2rem;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    grid-template-columns: 1fr;
    text-align: center;
  }
`;

const FooterSection = styled.div`
  h3 {
    color: ${({ theme }) => theme.colors.white};
    margin-bottom: 1.5rem;
    font-size: ${({ theme }) => theme.fontSizes.xl};
  }
`;

const FooterLogo = styled.div`
  font-size: ${({ theme }) => theme.fontSizes['2xl']};
  font-weight: 700;
  color: ${({ theme }) => theme.colors.primary};
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    justify-content: center;
  }
`;

const FooterDescription = styled.p`
  margin-bottom: 1.5rem;
  color: ${({ theme }) => theme.colors.gray};
`;

const SocialLinks = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 1.5rem;

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    justify-content: center;
  }
`;

const SocialLink = styled.a`
  color: ${({ theme }) => theme.colors.light};
  font-size: 1.5rem;
  transition: ${({ theme }) => theme.transition.DEFAULT};

  &:hover {
    color: ${({ theme }) => theme.colors.primary};
    transform: translateY(-2px);
  }
`;

const ContactInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const ContactItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: ${({ theme }) => theme.colors.gray};

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    justify-content: center;
  }

  svg {
    color: ${({ theme }) => theme.colors.primary};
    font-size: 1.25rem;
  }
`;

const FooterBottom = styled.div`
  text-align: center;
  padding-top: 2rem;
  margin-top: 2rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  color: ${({ theme }) => theme.colors.gray};
  font-size: ${({ theme }) => theme.fontSizes.sm};
`;

const QuickLinks = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
`;

const QuickLinkItem = styled.li`
  margin-bottom: 0.75rem;
`;

const QuickLink = styled.a`
  color: #94a3b8;
  text-decoration: none;
  transition: color 0.2s;
  
  &:hover {
    color: ${({ theme }) => theme.colors.primary};
  }
`;

const Footer = () => {
  return (
    <FooterContainer>
      <FooterContent>
        <FooterSection>
          <FooterLogo>
            <FaMapMarkerAlt />
            Smart Tourist Safety
          </FooterLogo>
          <FooterDescription>
            Ensuring the safety and security of tourists through advanced monitoring and rapid response systems.
          </FooterDescription>
          <SocialLinks>
            <SocialLink href="https://github.com" target="_blank" rel="noopener noreferrer">
              <FaGithub />
            </SocialLink>
            <SocialLink href="https://linkedin.com" target="_blank" rel="noopener noreferrer">
              <FaLinkedin />
            </SocialLink>
            <SocialLink href="https://twitter.com" target="_blank" rel="noopener noreferrer">
              <FaTwitter />
            </SocialLink>
          </SocialLinks>
        </FooterSection>

        <FooterSection>
          <h3>Contact Us</h3>
          <ContactInfo>
            <ContactItem>
              <FaMapMarkerAlt />
              <span>123 Safety Street, Tourist Hub, 100001</span>
            </ContactItem>
            <ContactItem>
              <FaPhone />
              <span>+1 234 567 8900</span>
            </ContactItem>
            <ContactItem>
              <FaEnvelope />
              <span>safety@touristmonitor.com</span>
            </ContactItem>
          </ContactInfo>
        </FooterSection>

        <FooterSection>
          <h3>Quick Links</h3>
          <QuickLinks>
            <QuickLinkItem>
              <QuickLink href="/about">About Us</QuickLink>
            </QuickLinkItem>
            <QuickLinkItem>
              <QuickLink href="/privacy">Privacy Policy</QuickLink>
            </QuickLinkItem>
            <QuickLinkItem>
              <QuickLink href="/terms">Terms of Service</QuickLink>
            </QuickLinkItem>
            <QuickLinkItem>
              <QuickLink href="/faq">FAQ</QuickLink>
            </QuickLinkItem>
          </QuickLinks>
        </FooterSection>
      </FooterContent>
      <FooterBottom>
        <p>© {new Date().getFullYear()} Smart Tourist Safety. SIH ID: SIH25002</p>
      </FooterBottom>
    </FooterContainer>
  );
};

export default Footer;
