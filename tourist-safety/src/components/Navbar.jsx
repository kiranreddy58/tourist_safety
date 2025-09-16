import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { FaMapMarkedAlt, FaUserShield, FaExclamationTriangle, FaInfoCircle, FaBars, FaTimes, FaShieldAlt, FaUser, FaSignOutAlt, FaSignInAlt, FaChevronDown, FaCog } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';

const NavbarContainer = styled.nav`
  background-color: ${({ theme }) => theme.colors.white};
  box-shadow: ${({ theme }) => theme.shadows.md};
  position: sticky;
  top: 0;
  z-index: ${({ theme }) => theme.zIndex[40]};
`;

const NavContent = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 2rem;
  max-width: 1200px;
  margin: 0 auto;

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    flex-direction: column;
    padding: 1rem;
  }
`;

const Logo = styled(Link)`
  font-size: ${({ theme }) => theme.fontSizes['2xl']};
  font-weight: 700;
  color: ${({ theme }) => theme.colors.primary};
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;

  &:hover {
    text-decoration: none;
    color: ${({ theme }) => theme.colors.primaryDark};
  }
`;

const NavLinks = styled.div`
  display: flex;
  gap: 1.5rem;
  align-items: center;

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    width: 100%;
    justify-content: center;
    flex-wrap: wrap;
    gap: 0.75rem;
  }
`;

const NavLink = styled(Link)`
  color: ${({ theme, $isActive }) => 
    $isActive ? theme.colors.primary : theme.colors.dark};
  text-decoration: none;
  font-weight: 500;
  padding: 0.5rem 0;
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: ${({ theme }) => theme.transition.DEFAULT};

  &::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
    height: 2px;
    background-color: ${({ theme }) => theme.colors.primary};
    transform: scaleX(${({ $isActive }) => ($isActive ? 1 : 0)});
    transform-origin: bottom right;
    transition: transform 0.3s ease;
  }

  &:hover::after {
    transform: scaleX(1);
    transform-origin: bottom left;
  }

  &:hover {
    color: ${({ theme }) => theme.colors.primary};
  }
`;

const UserMenu = styled.div`
  position: relative;
  display: inline-block;
`;

const UserButton = styled.button`
  background: none;
  border: none;
  color: ${({ theme }) => theme.colors.dark};
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border-radius: 0.375rem;
  transition: ${({ theme }) => theme.transition.DEFAULT};

  &:hover {
    background-color: ${({ theme }) => theme.colors.light};
  }
`;

const UserDropdown = styled.div`
  position: absolute;
  right: 0;
  top: 100%;
  background-color: ${({ theme }) => theme.colors.white};
  border: 1px solid ${({ theme }) => theme.colors.light};
  border-radius: 0.375rem;
  box-shadow: ${({ theme }) => theme.shadows.lg};
  min-width: 200px;
  z-index: ${({ theme }) => theme.zIndex[50]};
  margin-top: 0.5rem;
`;

const DropdownItem = styled.div`
  padding: 0.75rem 1rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: ${({ theme }) => theme.colors.dark};
  text-decoration: none;
  cursor: pointer;
  transition: ${({ theme }) => theme.transition.DEFAULT};

  &:hover {
    background-color: ${({ theme }) => theme.colors.light};
  }

  &.divider {
    border-top: 1px solid ${({ theme }) => theme.colors.light};
    margin-top: 0.5rem;
    padding-top: 0.5rem;
  }
`;

const DropdownDivider = styled.div`
  border-top: 1px solid ${({ theme }) => theme.colors.light};
  margin: 0.5rem 0;
`;

const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMobileMenuOpen(false);
  };

  const navItems = [
    { path: '/', label: 'Home', icon: <FaMapMarkedAlt /> },
    ...(isAuthenticated ? [
      { path: '/dashboard', label: 'Dashboard', icon: <FaUserShield /> }
    ] : [
      { path: '/login', label: 'Login', icon: <FaSignInAlt /> },
      { path: '/register', label: 'Register', icon: <FaUser /> }
    ]),
    { path: '/about', label: 'About', icon: <FaInfoCircle /> },
  ];

  return (
    <NavbarContainer>
      <NavContent>
        <Logo to="/">
          <FaMapMarkedAlt />
          Smart Tourist Safety
        </Logo>
        <NavLinks>
          {isAuthenticated && user ? (
            <>
              <NavLink to="/dashboard">Dashboard</NavLink>
              <UserMenu>
                <UserButton onClick={() => setShowUserMenu(!showUserMenu)}>
                  <FaUser />
                  {user.name}
                  <FaChevronDown />
                </UserButton>
                {showUserMenu && (
                  <UserDropdown>
                    <DropdownItem as={Link} to="/profile">
                      <FaUser />
                      Profile
                    </DropdownItem>
                    <DropdownItem>
                      <FaCog />
                      Settings
                    </DropdownItem>
                    <DropdownDivider />
                    <DropdownItem onClick={handleLogout}>
                      <FaSignOutAlt />
                      Logout
                    </DropdownItem>
                  </UserDropdown>
                )}
              </UserMenu>
            </>
          ) : (
            <>
              <NavLink to="/login">Login</NavLink>
              <NavLink to="/register">Register</NavLink>
            </>
          )}
        </NavLinks>
      </NavContent>
    </NavbarContainer>
  );
};

export default Navbar;
