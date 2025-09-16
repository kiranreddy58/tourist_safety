import { useState, useRef, useEffect } from 'react';
import styled, { keyframes } from 'styled-components';
import { FaRobot, FaTimes, FaPaperPlane, FaQuestionCircle } from 'react-icons/fa';

const slideIn = keyframes`
  from { transform: translateY(20px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
`;

const ChatbotContainer = styled.div`
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  z-index: ${({ theme }) => theme.zIndex[40]};
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
`;

const ChatbotButton = styled.button`
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background-color: ${({ theme }) => theme.colors.primary};
  color: white;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: ${({ theme }) => theme.shadows.lg};
  transition: all 0.3s ease;
  position: relative;
  z-index: 10;
  
  &:hover {
    transform: scale(1.1);
    background-color: ${({ theme }) => theme.colors.primaryDark};
  }
  
  .unread {
    position: absolute;
    top: -5px;
    right: -5px;
    background-color: ${({ theme }) => theme.colors.danger};
    color: white;
    border-radius: 50%;
    width: 20px;
    height: 20px;
    font-size: 0.7rem;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: bold;
  }
`;

const ChatbotWindow = styled.div`
  position: absolute;
  bottom: 80px;
  right: 0;
  width: 350px;
  max-width: 90vw;
  background: white;
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  box-shadow: ${({ theme }) => theme.shadows.xl};
  overflow: hidden;
  display: flex;
  flex-direction: column;
  max-height: 70vh;
  animation: ${slideIn} 0.3s ease-out;
  transform-origin: bottom right;
`;

const ChatbotHeader = styled.div`
  background: ${({ theme }) => theme.colors.primary};
  color: white;
  padding: 1rem 1.25rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  
  h3 {
    margin: 0;
    font-size: 1.1rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  
  button {
    background: none;
    border: none;
    color: white;
    font-size: 1.25rem;
    cursor: pointer;
    padding: 0.25rem;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    
    &:hover {
      background: rgba(255, 255, 255, 0.2);
    }
  }
`;

const ChatbotBody = styled.div`
  flex: 1;
  padding: 1.25rem;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  background-color: #f8fafc;
`;

const Message = styled.div`
  max-width: 80%;
  padding: 0.75rem 1rem;
  border-radius: ${({ theme, $isUser }) => 
    $isUser 
      ? `${theme.borderRadius.lg} ${theme.borderRadius.lg} 0 ${theme.borderRadius.lg}`
      : `${theme.borderRadius.lg} ${theme.borderRadius.lg} ${theme.borderRadius.lg} 0`};
  background: ${({ theme, $isUser }) => 
    $isUser ? theme.colors.primary : 'white'};
  color: ${({ $isUser }) => ($isUser ? 'white' : 'inherit')};
  align-self: ${({ $isUser }) => ($isUser ? 'flex-end' : 'flex-start')};
  box-shadow: ${({ theme }) => theme.shadows.sm};
  line-height: 1.5;
  font-size: 0.95rem;
  
  p {
    margin: 0;
  }
`;

const ChatbotInput = styled.div`
  display: flex;
  padding: 1rem;
  border-top: 1px solid ${({ theme }) => theme.colors.lightGray};
  background: white;
  
  input {
    flex: 1;
    padding: 0.75rem 1rem;
    border: 1px solid ${({ theme }) => theme.colors.lightGray};
    border-radius: ${({ theme }) => theme.borderRadius.DEFAULT} 0 0 ${({ theme }) => theme.borderRadius.DEFAULT};
    font-size: 0.95rem;
    outline: none;
    transition: border-color 0.2s ease;
    
    &:focus {
      border-color: ${({ theme }) => theme.colors.primary};
    }
  }
  
  button {
    background: ${({ theme }) => theme.colors.primary};
    color: white;
    border: none;
    padding: 0 1.25rem;
    border-radius: 0 ${({ theme }) => theme.borderRadius.DEFAULT} ${({ theme }) => theme.borderRadius.DEFAULT} 0;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background-color 0.2s ease;
    
    &:hover {
      background: ${({ theme }) => theme.colors.primaryDark};
    }
    
    &:disabled {
      background: ${({ theme }) => theme.colors.lightGray};
      cursor: not-allowed;
    }
  }
`;

const QuickReplies = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.5rem;
`;

const QuickReply = styled.button`
  background: ${({ theme }) => theme.colors.lightGray};
  border: none;
  border-radius: ${({ theme }) => theme.borderRadius.full};
  padding: 0.4rem 0.8rem;
  font-size: 0.8rem;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
  
  &:hover {
    background: ${({ theme }) => theme.colors.gray};
    color: white;
  }
`;

const ChatbotWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: 'Hello! I\'m your Safety AI assistant. How can I help you today?',
      isUser: false,
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const quickReplies = [
    'How do I report an emergency?',
    'What are the safe zones?',
    'How does this work?',
    'Contact support',
  ];

  const botResponses = {
    'hello': 'Hello! How can I assist you with your safety today?',
    'hi': 'Hi there! How can I help you stay safe?',
    'emergency': 'For emergencies, please use the SOS button to alert local authorities immediately.',
    'help': 'I can help you with safety information, emergency contacts, and general assistance. What do you need?',
    'safe zones': 'Safe zones are marked in green on your map. These areas have high security and emergency response availability.',
    'report': 'To report an incident, please use the SOS button or contact local authorities directly.',
    'contact support': 'You can reach our support team at support@touristsafety.com or call +1 (555) 123-4567',
    'thanks': 'You\'re welcome! Stay safe!',
    'thank you': 'You\'re welcome! Let me know if you need anything else.',
    'default': 'I\'m not sure how to help with that. Could you rephrase or ask something else?',
  };

  useEffect(() => {
    if (isOpen) {
      setUnreadCount(0);
      inputRef.current?.focus();
    } else if (messages.length > 1) {
      // Only increment unread if there are actual messages beyond the initial greeting
      setUnreadCount(prev => prev + 1);
    }
  }, [isOpen, messages]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    // Add user message
    const userMessage = {
      id: Date.now(),
      text: inputValue,
      isUser: true,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');

    // Simulate bot response
    setTimeout(() => {
      const botMessage = generateBotResponse(inputValue);
      setMessages(prev => [...prev, botMessage]);
    }, 1000);
  };

  const handleQuickReply = (reply) => {
    setInputValue(reply);
    // Simulate sending the message
    const userMessage = {
      id: Date.now(),
      text: reply,
      isUser: true,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');

    // Simulate bot response
    setTimeout(() => {
      const botMessage = generateBotResponse(reply);
      setMessages(prev => [...prev, botMessage]);
    }, 1000);
  };

  const generateBotResponse = (userInput) => {
    const input = userInput.toLowerCase();
    let response = botResponses.default;

    // Check for keywords in the user input
    Object.keys(botResponses).forEach(key => {
      if (input.includes(key)) {
        response = botResponses[key];
      }
    });

    return {
      id: Date.now() + 1,
      text: response,
      isUser: false,
      timestamp: new Date(),
    };
  };

  return (
    <ChatbotContainer>
      {isOpen && (
        <ChatbotWindow>
          <ChatbotHeader>
            <h3><FaRobot /> Safety Assistant</h3>
            <button onClick={() => setIsOpen(false)}>
              <FaTimes />
            </button>
          </ChatbotHeader>
          
          <ChatbotBody>
            {messages.map((message) => (
              <Message key={message.id} $isUser={message.isUser}>
                <p>{message.text}</p>
              </Message>
            ))}
            <div ref={messagesEndRef} />
            
            {messages.length <= 1 && (
              <QuickReplies>
                {quickReplies.map((reply, index) => (
                  <QuickReply 
                    key={index} 
                    onClick={() => handleQuickReply(reply)}
                  >
                    {reply}
                  </QuickReply>
                ))}
              </QuickReplies>
            )}
          </ChatbotBody>
          
          <form onSubmit={handleSendMessage}>
            <ChatbotInput>
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Type your message..."
                ref={inputRef}
              />
              <button 
                type="submit" 
                disabled={!inputValue.trim()}
              >
                <FaPaperPlane />
              </button>
            </ChatbotInput>
          </form>
        </ChatbotWindow>
      )}
      
      <ChatbotButton onClick={() => setIsOpen(!isOpen)}>
        {unreadCount > 0 && <span className="unread">{unreadCount}</span>}
        <FaQuestionCircle />
      </ChatbotButton>
    </ChatbotContainer>
  );
};

export default ChatbotWidget;
