import styled from 'styled-components';
import { FaShieldAlt, FaMapMarkedAlt, FaBell, FaUsers, FaGlobe } from 'react-icons/fa';

const AboutContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem;
`;

const HeroSection = styled.section`
  text-align: center;
  margin-bottom: 4rem;
  padding: 3rem 1rem;
  background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
  border-radius: ${({ theme }) => theme.borderRadius.xl};
`;

const Title = styled.h1`
  font-size: 2.5rem;
  color: ${({ theme }) => theme.colors.dark};
  margin-bottom: 1rem;
  
  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    font-size: 2rem;
  }
`;

const Subtitle = styled.p`
  font-size: 1.25rem;
  color: ${({ theme }) => theme.colors.gray};
  max-width: 800px;
  margin: 0 auto 2rem;
  line-height: 1.6;
`;

const Section = styled.section`
  margin-bottom: 4rem;
`;

const SectionTitle = styled.h2`
  font-size: 2rem;
  color: ${({ theme }) => theme.colors.dark};
  margin-bottom: 2rem;
  text-align: center;
  position: relative;
  
  &::after {
    content: '';
    display: block;
    width: 80px;
    height: 4px;
    background: ${({ theme }) => theme.colors.primary};
    margin: 1rem auto 0;
    border-radius: 2px;
  }
`;

const FeaturesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
  margin-top: 3rem;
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
  
  svg {
    font-size: 2.5rem;
    color: ${({ theme }) => theme.colors.primary};
    margin-bottom: 1.5rem;
  }
  
  h3 {
    font-size: 1.5rem;
    margin-bottom: 1rem;
    color: ${({ theme }) => theme.colors.dark};
  }
  
  p {
    color: ${({ theme }) => theme.colors.gray};
    line-height: 1.6;
  }
`;

const TeamSection = styled(Section)`
  background: #f8fafc;
  padding: 4rem 1rem;
  border-radius: ${({ theme }) => theme.borderRadius.xl};
`;

const TeamGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 2rem;
  margin-top: 2rem;
`;

const TeamMember = styled.div`
  text-align: center;
  
  img {
    width: 150px;
    height: 150px;
    border-radius: 50%;
    object-fit: cover;
    margin: 0 auto 1.5rem;
    border: 4px solid white;
    box-shadow: ${({ theme }) => theme.shadows.md};
  }
  
  h3 {
    font-size: 1.25rem;
    margin-bottom: 0.5rem;
    color: ${({ theme }) => theme.colors.dark};
  }
  
  p {
    color: ${({ theme }) => theme.colors.primary};
    font-weight: 500;
    margin-bottom: 1rem;
  }
  
  .bio {
    color: ${({ theme }) => theme.colors.gray};
    font-size: 0.9rem;
    line-height: 1.6;
  }
`;

const ContactSection = styled(Section)`
  background: white;
  padding: 3rem;
  border-radius: ${({ theme }) => theme.borderRadius.xl};
  box-shadow: ${({ theme }) => theme.shadows.lg};
  max-width: 800px;
  margin: 0 auto 4rem;
  
  p {
    text-align: center;
    margin-bottom: 2rem;
    color: ${({ theme }) => theme.colors.gray};
    line-height: 1.6;
  }
  
  .contact-info {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1rem;
    margin-top: 2rem;
    
    a {
      color: ${({ theme }) => theme.colors.primary};
      text-decoration: none;
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      
      &:hover {
        text-decoration: underline;
      }
    }
  }
`;

const About = () => {
  const features = [
    {
      icon: <FaShieldAlt />,
      title: '24/7 Safety Monitoring',
      description: 'Our system continuously monitors tourist locations to ensure maximum safety and quick response to any incidents.'
    },
    {
      icon: <FaMapMarkedAlt />,
      title: 'Real-time Tracking',
      description: 'Track tourist movements in real-time with our advanced GPS technology and mapping system.'
    },
    {
      icon: <FaBell />,
      title: 'Instant Alerts',
      description: 'Receive immediate notifications about potential safety concerns or emergency situations.'
    },
    {
      icon: <FaUsers />,
      title: 'Community Driven',
      description: 'Join a community of safety-conscious travelers and locals working together for safer tourism.'
    }
  ];

  const teamMembers = [
    {
      name: 'Alex Johnson',
      role: 'Founder & CEO',
      bio: 'Security expert with 10+ years of experience in tourist safety and emergency response systems.',
      image: 'https://randomuser.me/api/portraits/men/32.jpg'
    },
    {
      name: 'Sarah Williams',
      role: 'Lead Developer',
      bio: 'Full-stack developer specializing in real-time tracking and mapping technologies.',
      image: 'https://randomuser.me/api/portraits/women/44.jpg'
    },
    {
      name: 'Michael Chen',
      role: 'Safety Analyst',
      bio: 'Data scientist focused on predictive analytics for tourist safety and risk assessment.',
      image: 'https://randomuser.me/api/portraits/men/67.jpg'
    },
    {
      name: 'Emma Davis',
      role: 'Community Manager',
      bio: 'Dedicated to building a strong community of safety-conscious travelers and local partners.',
      image: 'https://randomuser.me/api/portraits/women/68.jpg'
    }
  ];

  return (
    <AboutContainer>
      <HeroSection>
        <Title>About Smart Tourist Safety</Title>
        <Subtitle>
          Empowering travelers with real-time safety information and emergency response capabilities 
          to ensure worry-free exploration of new destinations.
        </Subtitle>
      </HeroSection>

      <Section>
        <SectionTitle>Our Mission</SectionTitle>
        <p style={{ textAlign: 'center', maxWidth: '800px', margin: '0 auto 2rem', lineHeight: '1.8' }}>
          At Smart Tourist Safety, we believe that everyone deserves to explore the world with confidence. 
          Our mission is to leverage cutting-edge technology to create safer travel experiences through 
          real-time monitoring, instant alerts, and rapid emergency response systems.
        </p>
        
        <FeaturesGrid>
          {features.map((feature, index) => (
            <FeatureCard key={index}>
              {feature.icon}
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </FeatureCard>
          ))}
        </FeaturesGrid>
      </Section>

      <TeamSection>
        <SectionTitle>Our Team</SectionTitle>
        <p style={{ textAlign: 'center', maxWidth: '800px', margin: '0 auto 2rem' }}>
          We're a diverse team of security experts, technologists, and travel enthusiasts 
          committed to making travel safer for everyone.
        </p>
        
        <TeamGrid>
          {teamMembers.map((member, index) => (
            <TeamMember key={index}>
              <img src={member.image} alt={member.name} />
              <h3>{member.name}</h3>
              <p>{member.role}</p>
              <div className="bio">{member.bio}</div>
            </TeamMember>
          ))}
        </TeamGrid>
      </TeamSection>

      <ContactSection>
        <SectionTitle>Get In Touch</SectionTitle>
        <p>
          Have questions about our platform or interested in partnering with us? 
          We'd love to hear from you.
        </p>
        
        <div className="contact-info">
          <a href="mailto:contact@touristsafety.com">
            <FaEnvelope /> contact@touristsafety.com
          </a>
          <a href="tel:+15551234567">
            <FaPhone /> +1 (555) 123-4567
          </a>
          <a href="https://www.touristsafety.com" target="_blank" rel="noopener noreferrer">
            <FaGlobe /> www.touristsafety.com
          </a>
        </div>
      </ContactSection>

      <Section style={{ textAlign: 'center', padding: '2rem' }}>
        <h3>SIH25002 - Smart Tourist Safety Monitoring & Incident Response System</h3>
        <p style={{ color: '#64748b', marginTop: '1rem' }}>
          © {new Date().getFullYear()} Smart Tourist Safety. All rights reserved.
        </p>
      </Section>
    </AboutContainer>
  );
};

export default About;
