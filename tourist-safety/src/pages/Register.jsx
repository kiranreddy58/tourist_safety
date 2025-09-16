import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { FaUser, FaEnvelope, FaIdCard, FaPhone, FaEye, FaEyeSlash, FaSpinner, FaQrcode, FaLock } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';

const RegisterContainer = styled.div`
  max-width: 1200px;
  margin: 2rem auto;
  padding: 0 2rem;
  display: flex;
  flex-direction: column;
  gap: 3rem;

  @media (min-width: ${({ theme }) => theme.breakpoints.lg}) {
    flex-direction: row;
    align-items: flex-start;
  }
`;

const FormContainer = styled.div`
  flex: 1;
  background: white;
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  padding: 2rem;
  box-shadow: ${({ theme }) => theme.shadows.lg};
`;

const FormTitle = styled.h2`
  font-size: 1.875rem;
  color: ${({ theme }) => theme.colors.dark};
  margin-bottom: 1.5rem;
  text-align: center;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const InputWrapper = styled.div`
  position: relative;
  display: flex;
  align-items: center;
`;

const InputIcon = styled.span`
  position: absolute;
  left: 1rem;
  color: ${({ theme }) => theme.colors.gray};
`;

const PasswordToggle = styled.button`
  position: absolute;
  right: 1rem;
  background: none;
  border: none;
  color: ${({ theme }) => theme.colors.gray};
  cursor: pointer;
  padding: 0.5rem;
  z-index: 1;

  &:hover {
    color: ${({ theme }) => theme.colors.primary};
  }
`;

const Input = styled.input`
  width: 100%;
  padding: 0.75rem 1rem 0.75rem 3rem;
  border: 1px solid ${({ theme }) => theme.colors.lightGray};
  border-radius: ${({ theme }) => theme.borderRadius.DEFAULT};
  font-size: 1rem;
  transition: ${({ theme }) => theme.transition.DEFAULT};

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
    box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.2);
  }
`;

const Button = styled.button`
  background-color: ${({ theme }) => theme.colors.primary};
  color: white;
  border: none;
  padding: 1rem;
  border-radius: ${({ theme }) => theme.borderRadius.DEFAULT};
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: ${({ theme }) => theme.transition.DEFAULT};
  margin-top: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;

  &:hover {
    background-color: ${({ theme }) => theme.colors.primaryDark};
    transform: translateY(-2px);
  }

  &:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }
`;

const ErrorMessage = styled.div`
  color: ${({ theme }) => theme.colors.danger};
  background-color: ${({ theme }) => theme.colors.danger}10;
  padding: 0.75rem;
  border-radius: ${({ theme }) => theme.borderRadius.DEFAULT};
  margin-top: 1rem;
  font-size: 0.875rem;
  border-left: 3px solid ${({ theme }) => theme.colors.danger};
`;

const IDCardContainer = styled.div`
  flex: 1;
  position: sticky;
  top: 2rem;
`;

const TouristIDCard = styled.div`
  background: linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%);
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  padding: 2rem;
  color: white;
  box-shadow: ${({ theme }) => theme.shadows.xl};
  max-width: 400px;
  margin: 0 auto;
`;

const IDCardHeader = styled.div`
  text-align: center;
  margin-bottom: 2rem;
`;

const IDCardTitle = styled.h3`
  font-size: 1.5rem;
  margin-bottom: 0.5rem;
`;

const IDCardSubtitle = styled.p`
  opacity: 0.8;
  font-size: 0.875rem;
`;

const IDCardContent = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const IDCardField = styled.div``;

const FieldLabel = styled.p`
  font-size: 0.75rem;
  opacity: 0.8;
  margin-bottom: 0.25rem;
`;

const FieldValue = styled.p`
  font-weight: 500;
`;

const QRCodePlaceholder = styled.div`
  background: white;
  border-radius: ${({ theme }) => theme.borderRadius.DEFAULT};
  width: 120px;
  height: 120px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.colors.dark};
  font-size: 0.75rem;
  text-align: center;
  padding: 0.5rem;
`;

const Register = () => {
  const navigate = useNavigate();
  const { register, isLoading, error } = useAuth();
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    passportId: '',
    nationality: '',
    dateOfBirth: '',
    gender: '',
    phone: '',
    emergencyContact: {
      name: '',
      phone: '',
      relationship: '',
      email: ''
    }
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.startsWith('emergencyContact.')) {
      const field = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        emergencyContact: {
          ...prev.emergencyContact,
          [field]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
    
    // Clear errors when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email is invalid';
    if (!formData.password) newErrors.password = 'Password is required';
    if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    if (!formData.passportId.trim()) newErrors.passportId = 'Passport/ID is required';
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
    if (!/^\+[1-9]\d{1,14}$/.test(formData.phone)) newErrors.phone = 'Please add a valid phone number with country code (e.g., +1234567890)';
    if (!formData.emergencyContact.name.trim()) newErrors['emergencyContact.name'] = 'Emergency contact name is required';
    if (!formData.emergencyContact.phone.trim()) newErrors['emergencyContact.phone'] = 'Emergency contact phone is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const userData = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        passportId: formData.passportId,
        nationality: formData.nationality,
        dateOfBirth: formData.dateOfBirth,
        gender: formData.gender,
        emergencyContact: formData.emergencyContact
      };
      
      const response = await register(userData);
      
      if (response.success) {
        // Redirect to dashboard after successful registration
        navigate('/dashboard');
      } else {
        // Display server error message
        setErrors({ submit: response.error || 'Registration failed. Please try again.' });
      }
    } catch (error) {
      // Handle and display server error
      setErrors({ submit: 'Registration failed. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <RegisterContainer>
      <FormContainer>
        <FormTitle>Register as a Tourist</FormTitle>
        <Form onSubmit={handleSubmit}>
          <FormGroup>
            <label htmlFor="name">Full Name</label>
            <InputWrapper>
              <InputIcon><FaUser /></InputIcon>
              <Input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="John Doe"
                required
              />
            </InputWrapper>
            {errors.name && <ErrorMessage>{errors.name}</ErrorMessage>}
          </FormGroup>

          <FormGroup>
            <label htmlFor="email">Email Address</label>
            <InputWrapper>
              <InputIcon><FaEnvelope /></InputIcon>
              <Input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="john@example.com"
                required
              />
            </InputWrapper>
            {errors.email && <ErrorMessage>{errors.email}</ErrorMessage>}
          </FormGroup>

          <FormGroup>
            <label htmlFor="password">Password</label>
            <InputWrapper>
              <InputIcon><FaLock /></InputIcon>
              <Input
                type={showPassword ? 'text' : 'password'}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                required
              />
              <PasswordToggle
                type="button"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </PasswordToggle>
            </InputWrapper>
            {errors.password && <ErrorMessage>{errors.password}</ErrorMessage>}
          </FormGroup>

          <FormGroup>
            <label htmlFor="confirmPassword">Confirm Password</label>
            <InputWrapper>
              <InputIcon><FaLock /></InputIcon>
              <Input
                type={showConfirmPassword ? 'text' : 'password'}
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm your password"
                required
              />
              <PasswordToggle
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
              </PasswordToggle>
            </InputWrapper>
            {errors.confirmPassword && <ErrorMessage>{errors.confirmPassword}</ErrorMessage>}
          </FormGroup>

          <FormGroup>
            <label htmlFor="passportId">Passport/ID Number</label>
            <InputWrapper>
              <InputIcon><FaIdCard /></InputIcon>
              <Input
                type="text"
                id="passportId"
                name="passportId"
                value={formData.passportId}
                onChange={handleChange}
                placeholder="A12345678"
                required
              />
            </InputWrapper>
            {errors.passportId && <ErrorMessage>{errors.passportId}</ErrorMessage>}
          </FormGroup>

          <FormGroup>
            <label htmlFor="phone">Phone Number</label>
            <InputWrapper>
              <InputIcon><FaPhone /></InputIcon>
              <Input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+1234567890"
                required
              />
            </InputWrapper>
            {errors.phone && <ErrorMessage>{errors.phone}</ErrorMessage>}
          </FormGroup>

          <FormGroup>
            <label htmlFor="nationality">Nationality</label>
            <InputWrapper>
              <InputIcon><FaUser /></InputIcon>
              <Input
                type="text"
                id="nationality"
                name="nationality"
                value={formData.nationality}
                onChange={handleChange}
                placeholder="American"
              />
            </InputWrapper>
          </FormGroup>

          <FormGroup>
            <label htmlFor="dateOfBirth">Date of Birth</label>
            <InputWrapper>
              <InputIcon><FaUser /></InputIcon>
              <Input
                type="date"
                id="dateOfBirth"
                name="dateOfBirth"
                value={formData.dateOfBirth}
                onChange={handleChange}
              />
            </InputWrapper>
          </FormGroup>

          <FormGroup>
            <label htmlFor="gender">Gender</label>
            <InputWrapper>
              <InputIcon><FaUser /></InputIcon>
              <select
                id="gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem 0.75rem 3rem',
                  border: '1px solid #e5e7eb',
                  borderRadius: '0.375rem',
                  fontSize: '1rem'
                }}
              >
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
                <option value="prefer-not-to-say">Prefer not to say</option>
              </select>
            </InputWrapper>
          </FormGroup>

          <FormGroup>
            <label>Emergency Contact</label>
            <InputWrapper>
              <InputIcon><FaUser /></InputIcon>
              <Input
                type="text"
                name="emergencyContact.name"
                value={formData.emergencyContact.name}
                onChange={handleChange}
                placeholder="Emergency Contact Name"
                required
              />
            </InputWrapper>
            {errors['emergencyContact.name'] && <ErrorMessage>{errors['emergencyContact.name']}</ErrorMessage>}
          </FormGroup>

          <FormGroup>
            <InputWrapper>
              <InputIcon><FaPhone /></InputIcon>
              <Input
                type="tel"
                name="emergencyContact.phone"
                value={formData.emergencyContact.phone}
                onChange={handleChange}
                placeholder="Emergency Contact Phone (+1234567890)"
                required
              />
            </InputWrapper>
            {errors['emergencyContact.phone'] && <ErrorMessage>{errors['emergencyContact.phone']}</ErrorMessage>}
          </FormGroup>

          <FormGroup>
            <InputWrapper>
              <InputIcon><FaUser /></InputIcon>
              <Input
                type="text"
                name="emergencyContact.relationship"
                value={formData.emergencyContact.relationship}
                onChange={handleChange}
                placeholder="Relationship (e.g., Parent, Spouse)"
              />
            </InputWrapper>
          </FormGroup>

          <FormGroup>
            <InputWrapper>
              <InputIcon><FaEnvelope /></InputIcon>
              <Input
                type="email"
                name="emergencyContact.email"
                value={formData.emergencyContact.email}
                onChange={handleChange}
                placeholder="Emergency Contact Email"
              />
            </InputWrapper>
          </FormGroup>

          {errors.submit && <ErrorMessage>{errors.submit}</ErrorMessage>}

          <Button type="submit" disabled={isSubmitting || isLoading}>
            {isSubmitting || isLoading ? <FaSpinner className="animate-spin" /> : null}
            {isSubmitting || isLoading ? 'Registering...' : 'Register'}
          </Button>
        </Form>
      </FormContainer>

      <IDCardContainer>
        <TouristIDCard>
          <IDCardHeader>
            <IDCardTitle>Digital Tourist ID</IDCardTitle>
            <IDCardSubtitle>Your safety companion</IDCardSubtitle>
          </IDCardHeader>
          
          <IDCardContent>
            <IDCardField>
              <FieldLabel>Name</FieldLabel>
              <FieldValue>{formData.name || 'Your Name'}</FieldValue>
            </IDCardField>
            <IDCardField>
              <FieldLabel>Passport/ID</FieldLabel>
              <FieldValue>{formData.passportId || 'ID123456'}</FieldValue>
            </IDCardField>
            <IDCardField>
              <FieldLabel>Nationality</FieldLabel>
              <FieldValue>{formData.nationality || 'Nationality'}</FieldValue>
            </IDCardField>
            <IDCardField>
              <FieldLabel>Phone</FieldLabel>
              <FieldValue>{formData.phone || '+1234567890'}</FieldValue>
            </IDCardField>
          </IDCardContent>
          
          <QRCodePlaceholder>
            <FaQrcode size={48} />
            <div>QR Code will be generated after registration</div>
          </QRCodePlaceholder>
        </TouristIDCard>
      </IDCardContainer>
    </RegisterContainer>
  );
};

export default Register;
