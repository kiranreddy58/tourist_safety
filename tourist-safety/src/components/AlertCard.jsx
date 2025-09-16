import styled from 'styled-components';
import { FaExclamationTriangle } from 'react-icons/fa';

const AlertCardContainer = styled.div`
  background-color: #fef2f2;
  border-left: 4px solid ${({ theme }) => theme.colors.danger};
  border-radius: ${({ theme }) => theme.borderRadius.DEFAULT};
  padding: 1rem;
  margin-bottom: 1.5rem;
  display: flex;
  align-items: flex-start;
  gap: 1rem;
`;

const AlertIcon = styled.div`
  color: ${({ theme }) => theme.colors.danger};
  font-size: 1.5rem;
  margin-top: 0.25rem;
`;

const AlertContent = styled.div`
  flex: 1;
`;

const AlertTitle = styled.h4`
  color: ${({ theme }) => theme.colors.dark};
  margin-bottom: 0.25rem;
  font-size: 1rem;
`;

const AlertMessage = styled.p`
  color: ${({ theme }) => theme.colors.gray};
  font-size: 0.875rem;
  margin-bottom: 0.5rem;
`;

const AlertTime = styled.small`
  color: ${({ theme }) => theme.colors.gray};
  font-size: 0.75rem;
  opacity: 0.8;
`;

const AlertCard = ({ title, message, time }) => {
  return (
    <AlertCardContainer>
      <AlertIcon>
        <FaExclamationTriangle />
      </AlertIcon>
      <AlertContent>
        <AlertTitle>{title}</AlertTitle>
        <AlertMessage>{message}</AlertMessage>
        <AlertTime>{time}</AlertTime>
      </AlertContent>
    </AlertCardContainer>
  );
};

export default AlertCard;
