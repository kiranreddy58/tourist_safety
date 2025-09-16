import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { FaMapMarkedAlt, FaShieldAlt, FaBell, FaUserShield } from 'react-icons/fa';

const HomeContainer = styled.div`
  display: flex;
  flex-direction: column;
  min-height: calc(100vh - 200px);
`;

const HeroSection = styled.section`
  background: linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%);
  color: white;
  padding: 6rem 2rem;
  text-align: center;
  position: relative;
  overflow: hidden;
`;

const HeroContent = styled.div`
  max-width: 800px;
  margin: 0 auto;
  position: relative;
  z-index: 1;
`;

const HeroTitle = styled.h1`
  font-size: 3.5rem;
  margin-bottom: 1.5rem;
  line-height: 1.2;
  
  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    font-size: 2.5rem;
  }
`;

const HeroSubtitle = styled.p`
  font-size: 1.25rem;
  margin-bottom: 2.5rem;
  opacity: 0.9;
  line-height: 1.6;
`;

const CtaButtons = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
  margin-top: 2rem;
`;

const CtaButton = styled(Link)`
  padding: 1rem 2rem;
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  font-weight: 600;
  text-decoration: none;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  
  &.primary {
    background-color: ${({ theme }) => theme.colors.danger};
    color: white;
    border: 2px solid ${({ theme }) => theme.colors.danger};
    
    &:hover {
      background-color: ${({ theme }) => theme.colors.dangerDark};
      transform: translateY(-2px);
    }
  }
  
  &.secondary {
    background-color: transparent;
    color: white;
    border: 2px solid white;
    
    &:hover {
      background-color: rgba(255, 255, 255, 0.1);
      transform: translateY(-2px);
    }
  }
`;

const FeaturesSection = styled.section`
  padding: 5rem 2rem;
  background-color: ${({ theme }) => theme.colors.white};
`;

const SectionTitle = styled.h2`
  text-align: center;
  font-size: 2.5rem;
  margin-bottom: 3rem;
  color: ${({ theme }) => theme.colors.dark};
`;

const FeaturesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
  max-width: 1200px;
  margin: 0 auto;
`;

const FeatureCard = styled.div`
  background: white;
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  padding: 2rem;
  text-align: center;
  box-shadow: ${({ theme }) => theme.shadows.lg};
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  
  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 15px 30px rgba(0, 0, 0, 0.1);
  }
`;

const FeatureIcon = styled.div`
  font-size: 2.5rem;
  color: ${({ theme }) => theme.colors.primary};
  margin-bottom: 1.5rem;
`;

const FeatureTitle = styled.h3`
  font-size: 1.5rem;
  margin-bottom: 1rem;
  color: ${({ theme }) => theme.colors.dark};
`;

const FeatureDescription = styled.p`
  color: ${({ theme }) => theme.colors.gray};
  line-height: 1.6;
`;

const Home = () => {
  const features = [
    {
      icon: <FaMapMarkedAlt />,
      title: 'Real-time Monitoring',
      description: 'Track tourist locations in real-time with our advanced GPS technology for enhanced safety monitoring.'
    },
    {
      icon: <FaShieldAlt />,
      title: 'Emergency Alerts',
      description: 'Instant SOS alerts with precise location data to ensure rapid response in emergency situations.'
    },
    {
      icon: <FaBell />,
      title: 'Safety Notifications',
      description: 'Receive timely updates about potential hazards, weather conditions, and safety advisories.'
    },
    {
      icon: <FaUserShield />,
      title: '24/7 Support',
      description: 'Round-the-clock monitoring and support team to assist tourists in need of help.'
    }
  ];

  return (
    <HomeContainer>
      <HeroSection>
        <HeroContent>
          <HeroTitle>Your Safety is Our Priority</HeroTitle>
          <HeroSubtitle>
            Experience worry-free travel with our Smart Tourist Safety Monitoring System.
            Real-time tracking, emergency alerts, and instant assistance at your fingertips.
          </HeroSubtitle>
          <CtaButtons>
            <CtaButton to="/register" className="primary">
              Register as Tourist
            </CtaButton>
            <CtaButton to="/dashboard" className="secondary">
              View Dashboard
            </CtaButton>
          </CtaButtons>
        </HeroContent>
      </HeroSection>

      <FeaturesSection>
        <SectionTitle>Why Choose Our Safety System?</SectionTitle>
        <FeaturesGrid>
          {features.map((feature, index) => (
            <FeatureCard key={index}>
              <FeatureIcon>{feature.icon}</FeatureIcon>
              <FeatureTitle>{feature.title}</FeatureTitle>
              <FeatureDescription>{feature.description}</FeatureDescription>
            </FeatureCard>
          ))}
        </FeaturesGrid>
      </FeaturesSection>
    </HomeContainer>
  );
};

export default Home;
