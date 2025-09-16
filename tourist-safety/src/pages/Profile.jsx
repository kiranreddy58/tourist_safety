import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { 
  FaUser, 
  FaEdit, 
  FaSave, 
  FaTimes, 
  FaPhone, 
  FaEnvelope, 
  FaMapMarkerAlt,
  FaShieldAlt,
  FaPlus,
  FaTrash,
  FaEye,
  FaEyeSlash
} from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';
import { userAPI } from '../services/api';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    nationality: '',
    passportNumber: '',
    emergencyContacts: [],
    travelPreferences: {
      preferredLanguages: [],
      dietaryRestrictions: [],
      medicalConditions: [],
      accessibilityNeeds: []
    },
    safetySettings: {
      shareLocation: true,
      emergencyAlerts: true,
      sosAutoCall: false,
      locationUpdateFrequency: 'medium'
    }
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        dateOfBirth: user.dateOfBirth ? user.dateOfBirth.split('T')[0] : '',
        nationality: user.nationality || '',
        passportNumber: user.passportNumber || '',
        emergencyContacts: user.emergencyContacts || [],
        travelPreferences: {
          preferredLanguages: user.travelPreferences?.preferredLanguages || [],
          dietaryRestrictions: user.travelPreferences?.dietaryRestrictions || [],
          medicalConditions: user.travelPreferences?.medicalConditions || [],
          accessibilityNeeds: user.travelPreferences?.accessibilityNeeds || []
        },
        safetySettings: {
          shareLocation: user.safetySettings?.shareLocation ?? true,
          emergencyAlerts: user.safetySettings?.emergencyAlerts ?? true,
          sosAutoCall: user.safetySettings?.sosAutoCall ?? false,
          locationUpdateFrequency: user.safetySettings?.locationUpdateFrequency || 'medium'
        }
      });
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: type === 'checkbox' ? checked : value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  const handleArrayInputChange = (category, index, value) => {
    setFormData(prev => ({
      ...prev,
      travelPreferences: {
        ...prev.travelPreferences,
        [category]: prev.travelPreferences[category].map((item, i) => 
          i === index ? value : item
        )
      }
    }));
  };

  const addArrayItem = (category) => {
    setFormData(prev => ({
      ...prev,
      travelPreferences: {
        ...prev.travelPreferences,
        [category]: [...prev.travelPreferences[category], '']
      }
    }));
  };

  const removeArrayItem = (category, index) => {
    setFormData(prev => ({
      ...prev,
      travelPreferences: {
        ...prev.travelPreferences,
        [category]: prev.travelPreferences[category].filter((_, i) => i !== index)
      }
    }));
  };

  const addEmergencyContact = () => {
    setFormData(prev => ({
      ...prev,
      emergencyContacts: [
        ...prev.emergencyContacts,
        { name: '', phone: '', relationship: '', isPrimary: false }
      ]
    }));
  };

  const updateEmergencyContact = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      emergencyContacts: prev.emergencyContacts.map((contact, i) => 
        i === index ? { ...contact, [field]: value } : contact
      )
    }));
  };

  const removeEmergencyContact = (index) => {
    setFormData(prev => ({
      ...prev,
      emergencyContacts: prev.emergencyContacts.filter((_, i) => i !== index)
    }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const response = await userAPI.updateProfile(formData);
      if (response.success) {
        updateUser(response.data);
        setIsEditing(false);
      }
    } catch (error) {
      console.error('Error updating profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert('New passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const response = await userAPI.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });
      
      if (response.success) {
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        setShowPasswordChange(false);
        alert('Password changed successfully');
      }
    } catch (error) {
      console.error('Error changing password:', error);
      alert('Error changing password');
    } finally {
      setLoading(false);
    }
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  return (
    <ProfileContainer>
      <ProfileHeader>
        <h1>User Profile</h1>
        <HeaderActions>
          {!isEditing ? (
            <EditButton onClick={() => setIsEditing(true)}>
              <FaEdit /> Edit Profile
            </EditButton>
          ) : (
            <ButtonGroup>
              <SaveButton onClick={handleSave} disabled={loading}>
                <FaSave /> {loading ? 'Saving...' : 'Save'}
              </SaveButton>
              <CancelButton onClick={() => setIsEditing(false)}>
                <FaTimes /> Cancel
              </CancelButton>
            </ButtonGroup>
          )}
        </HeaderActions>
      </ProfileHeader>

      <ProfileContent>
        <Section>
          <SectionTitle>
            <FaUser /> Personal Information
          </SectionTitle>
          <FormGrid>
            <FormGroup>
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                disabled={!isEditing}
                required
              />
            </FormGroup>
            
            <FormGroup>
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                disabled={!isEditing}
                required
              />
            </FormGroup>
            
            <FormGroup>
              <label>Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                disabled={!isEditing}
              />
            </FormGroup>
            
            <FormGroup>
              <label>Date of Birth</label>
              <input
                type="date"
                name="dateOfBirth"
                value={formData.dateOfBirth}
                onChange={handleInputChange}
                disabled={!isEditing}
              />
            </FormGroup>
            
            <FormGroup>
              <label>Nationality</label>
              <input
                type="text"
                name="nationality"
                value={formData.nationality}
                onChange={handleInputChange}
                disabled={!isEditing}
              />
            </FormGroup>
            
            <FormGroup>
              <label>Passport Number</label>
              <input
                type="text"
                name="passportNumber"
                value={formData.passportNumber}
                onChange={handleInputChange}
                disabled={!isEditing}
              />
            </FormGroup>
          </FormGrid>
        </Section>

        <Section>
          <SectionTitle>
            <FaPhone /> Emergency Contacts
          </SectionTitle>
          {formData.emergencyContacts.map((contact, index) => (
            <EmergencyContactCard key={index}>
              <FormGrid>
                <FormGroup>
                  <label>Name</label>
                  <input
                    type="text"
                    value={contact.name}
                    onChange={(e) => updateEmergencyContact(index, 'name', e.target.value)}
                    disabled={!isEditing}
                  />
                </FormGroup>
                
                <FormGroup>
                  <label>Phone</label>
                  <input
                    type="tel"
                    value={contact.phone}
                    onChange={(e) => updateEmergencyContact(index, 'phone', e.target.value)}
                    disabled={!isEditing}
                  />
                </FormGroup>
                
                <FormGroup>
                  <label>Relationship</label>
                  <input
                    type="text"
                    value={contact.relationship}
                    onChange={(e) => updateEmergencyContact(index, 'relationship', e.target.value)}
                    disabled={!isEditing}
                  />
                </FormGroup>
                
                <FormGroup>
                  <CheckboxGroup>
                    <input
                      type="checkbox"
                      checked={contact.isPrimary}
                      onChange={(e) => updateEmergencyContact(index, 'isPrimary', e.target.checked)}
                      disabled={!isEditing}
                    />
                    <label>Primary Contact</label>
                  </CheckboxGroup>
                </FormGroup>
              </FormGrid>
              
              {isEditing && (
                <RemoveButton onClick={() => removeEmergencyContact(index)}>
                  <FaTrash />
                </RemoveButton>
              )}
            </EmergencyContactCard>
          ))}
          
          {isEditing && (
            <AddButton onClick={addEmergencyContact}>
              <FaPlus /> Add Emergency Contact
            </AddButton>
          )}
        </Section>

        <Section>
          <SectionTitle>
            <FaMapMarkerAlt /> Travel Preferences
          </SectionTitle>
          
          <PreferenceGroup>
            <h4>Preferred Languages</h4>
            {formData.travelPreferences.preferredLanguages.map((lang, index) => (
              <ArrayInputGroup key={index}>
                <input
                  type="text"
                  value={lang}
                  onChange={(e) => handleArrayInputChange('preferredLanguages', index, e.target.value)}
                  disabled={!isEditing}
                  placeholder="Language"
                />
                {isEditing && (
                  <RemoveButton onClick={() => removeArrayItem('preferredLanguages', index)}>
                    <FaTimes />
                  </RemoveButton>
                )}
              </ArrayInputGroup>
            ))}
            {isEditing && (
              <AddButton onClick={() => addArrayItem('preferredLanguages')}>
                <FaPlus /> Add Language
              </AddButton>
            )}
          </PreferenceGroup>

          <PreferenceGroup>
            <h4>Dietary Restrictions</h4>
            {formData.travelPreferences.dietaryRestrictions.map((restriction, index) => (
              <ArrayInputGroup key={index}>
                <input
                  type="text"
                  value={restriction}
                  onChange={(e) => handleArrayInputChange('dietaryRestrictions', index, e.target.value)}
                  disabled={!isEditing}
                  placeholder="Dietary restriction"
                />
                {isEditing && (
                  <RemoveButton onClick={() => removeArrayItem('dietaryRestrictions', index)}>
                    <FaTimes />
                  </RemoveButton>
                )}
              </ArrayInputGroup>
            ))}
            {isEditing && (
              <AddButton onClick={() => addArrayItem('dietaryRestrictions')}>
                <FaPlus /> Add Restriction
              </AddButton>
            )}
          </PreferenceGroup>

          <PreferenceGroup>
            <h4>Medical Conditions</h4>
            {formData.travelPreferences.medicalConditions.map((condition, index) => (
              <ArrayInputGroup key={index}>
                <input
                  type="text"
                  value={condition}
                  onChange={(e) => handleArrayInputChange('medicalConditions', index, e.target.value)}
                  disabled={!isEditing}
                  placeholder="Medical condition"
                />
                {isEditing && (
                  <RemoveButton onClick={() => removeArrayItem('medicalConditions', index)}>
                    <FaTimes />
                  </RemoveButton>
                )}
              </ArrayInputGroup>
            ))}
            {isEditing && (
              <AddButton onClick={() => addArrayItem('medicalConditions')}>
                <FaPlus /> Add Condition
              </AddButton>
            )}
          </PreferenceGroup>
        </Section>

        <Section>
          <SectionTitle>
            <FaShieldAlt /> Safety Settings
          </SectionTitle>
          
          <SettingsGrid>
            <SettingItem>
              <CheckboxGroup>
                <input
                  type="checkbox"
                  name="safetySettings.shareLocation"
                  checked={formData.safetySettings.shareLocation}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                />
                <label>Share Location with Emergency Contacts</label>
              </CheckboxGroup>
            </SettingItem>
            
            <SettingItem>
              <CheckboxGroup>
                <input
                  type="checkbox"
                  name="safetySettings.emergencyAlerts"
                  checked={formData.safetySettings.emergencyAlerts}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                />
                <label>Receive Emergency Alerts</label>
              </CheckboxGroup>
            </SettingItem>
            
            <SettingItem>
              <CheckboxGroup>
                <input
                  type="checkbox"
                  name="safetySettings.sosAutoCall"
                  checked={formData.safetySettings.sosAutoCall}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                />
                <label>Auto-call Emergency Services on SOS</label>
              </CheckboxGroup>
            </SettingItem>
            
            <SettingItem>
              <label>Location Update Frequency</label>
              <select
                name="safetySettings.locationUpdateFrequency"
                value={formData.safetySettings.locationUpdateFrequency}
                onChange={handleInputChange}
                disabled={!isEditing}
              >
                <option value="low">Low (Every 30 minutes)</option>
                <option value="medium">Medium (Every 15 minutes)</option>
                <option value="high">High (Every 5 minutes)</option>
                <option value="realtime">Real-time</option>
              </select>
            </SettingItem>
          </SettingsGrid>
        </Section>

        <Section>
          <SectionTitle>
            Security
          </SectionTitle>
          
          {!showPasswordChange ? (
            <ChangePasswordButton onClick={() => setShowPasswordChange(true)}>
              Change Password
            </ChangePasswordButton>
          ) : (
            <PasswordChangeForm onSubmit={handlePasswordChange}>
              <FormGroup>
                <label>Current Password</label>
                <PasswordInputGroup>
                  <input
                    type={showPasswords.current ? 'text' : 'password'}
                    value={passwordData.currentPassword}
                    onChange={(e) => setPasswordData(prev => ({...prev, currentPassword: e.target.value}))}
                    required
                  />
                  <PasswordToggle onClick={() => togglePasswordVisibility('current')}>
                    {showPasswords.current ? <FaEyeSlash /> : <FaEye />}
                  </PasswordToggle>
                </PasswordInputGroup>
              </FormGroup>
              
              <FormGroup>
                <label>New Password</label>
                <PasswordInputGroup>
                  <input
                    type={showPasswords.new ? 'text' : 'password'}
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData(prev => ({...prev, newPassword: e.target.value}))}
                    required
                  />
                  <PasswordToggle onClick={() => togglePasswordVisibility('new')}>
                    {showPasswords.new ? <FaEyeSlash /> : <FaEye />}
                  </PasswordToggle>
                </PasswordInputGroup>
              </FormGroup>
              
              <FormGroup>
                <label>Confirm New Password</label>
                <PasswordInputGroup>
                  <input
                    type={showPasswords.confirm ? 'text' : 'password'}
                    value={passwordData.confirmPassword}
                    onChange={(e) => setPasswordData(prev => ({...prev, confirmPassword: e.target.value}))}
                    required
                  />
                  <PasswordToggle onClick={() => togglePasswordVisibility('confirm')}>
                    {showPasswords.confirm ? <FaEyeSlash /> : <FaEye />}
                  </PasswordToggle>
                </PasswordInputGroup>
              </FormGroup>
              
              <ButtonGroup>
                <SaveButton type="submit" disabled={loading}>
                  {loading ? 'Changing...' : 'Change Password'}
                </SaveButton>
                <CancelButton type="button" onClick={() => setShowPasswordChange(false)}>
                  Cancel
                </CancelButton>
              </ButtonGroup>
            </PasswordChangeForm>
          )}
        </Section>
      </ProfileContent>
    </ProfileContainer>
  );
};

// Styled Components
const ProfileContainer = styled.div`
  max-width: 1000px;
  margin: 0 auto;
  padding: 2rem 1rem;
`;

const ProfileHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid ${({ theme }) => theme.colors.border};

  h1 {
    margin: 0;
    color: ${({ theme }) => theme.colors.dark};
  }
`;

const HeaderActions = styled.div`
  display: flex;
  gap: 1rem;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const EditButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: ${({ theme }) => theme.colors.primary};
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s;

  &:hover {
    background: ${({ theme }) => theme.colors.primaryDark};
  }
`;

const SaveButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: ${({ theme }) => theme.colors.success};
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s;

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.colors.successDark};
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const CancelButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: ${({ theme }) => theme.colors.gray};
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s;

  &:hover {
    background: ${({ theme }) => theme.colors.dark};
  }
`;

const ProfileContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2rem;
`;

const Section = styled.div`
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
`;

const SectionTitle = styled.h2`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin: 0 0 1.5rem 0;
  color: ${({ theme }) => theme.colors.dark};
  font-size: 1.25rem;

  svg {
    color: ${({ theme }) => theme.colors.primary};
  }
`;

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;

  label {
    font-weight: 500;
    color: ${({ theme }) => theme.colors.dark};
  }

  input, select, textarea {
    padding: 0.75rem;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: 8px;
    font-size: 1rem;
    transition: border-color 0.2s;

    &:focus {
      outline: none;
      border-color: ${({ theme }) => theme.colors.primary};
    }

    &:disabled {
      background: ${({ theme }) => theme.colors.light};
      color: ${({ theme }) => theme.colors.gray};
    }
  }
`;

const CheckboxGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;

  input[type="checkbox"] {
    width: auto;
  }
`;

const EmergencyContactCard = styled.div`
  position: relative;
  background: ${({ theme }) => theme.colors.light};
  border-radius: 8px;
  padding: 1.5rem;
  margin-bottom: 1rem;
`;

const RemoveButton = styled.button`
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: ${({ theme }) => theme.colors.danger};
  color: white;
  border: none;
  padding: 0.5rem;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: ${({ theme }) => theme.colors.dangerDark};
  }
`;

const AddButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: ${({ theme }) => theme.colors.primary};
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s;

  &:hover {
    background: ${({ theme }) => theme.colors.primaryDark};
  }
`;

const PreferenceGroup = styled.div`
  margin-bottom: 2rem;

  h4 {
    margin: 0 0 1rem 0;
    color: ${({ theme }) => theme.colors.dark};
  }
`;

const ArrayInputGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;

  input {
    flex: 1;
  }
`;

const SettingsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
`;

const SettingItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const ChangePasswordButton = styled.button`
  background: ${({ theme }) => theme.colors.warning};
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s;

  &:hover {
    background: ${({ theme }) => theme.colors.warningDark};
  }
`;

const PasswordChangeForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  max-width: 400px;
`;

const PasswordInputGroup = styled.div`
  position: relative;
  display: flex;
  align-items: center;

  input {
    flex: 1;
    padding-right: 3rem;
  }
`;

const PasswordToggle = styled.button`
  position: absolute;
  right: 0.75rem;
  background: none;
  border: none;
  color: ${({ theme }) => theme.colors.gray};
  cursor: pointer;
  padding: 0.25rem;

  &:hover {
    color: ${({ theme }) => theme.colors.dark};
  }
`;

export default Profile;
