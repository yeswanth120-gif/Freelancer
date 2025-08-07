import React, { useState } from 'react';
import { Navbar, Nav, Container, NavDropdown, Badge, Button } from 'react-bootstrap';
import { LinkContainer } from 'react-router-bootstrap';
import { FaBell, FaUser, FaSignOutAlt, FaComments, FaBriefcase, FaPlusCircle, FaCog } from 'react-icons/fa';
import { useApp } from '../../context/AppContext';
import { useNavigate } from 'react-router-dom';
import './Header.css';

const Header = () => {
  const { user, isAuthenticated, logout, notifications } = useApp();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const unreadNotifications = notifications.filter(n => !n.read).length;

  const renderUserNavigation = () => {
    if (!isAuthenticated || !user) {
      return (
        <Nav className="ms-auto">
          <LinkContainer to="/login">
            <Nav.Link className="nav-link-custom">Login</Nav.Link>
          </LinkContainer>
          <LinkContainer to="/register">
            <Nav.Link className="nav-link-custom">Sign Up</Nav.Link>
          </LinkContainer>
        </Nav>
      );
    }

    return (
      <Nav className="ms-auto align-items-center">
        {/* Quick Action Buttons */}
        {user.role === 'client' && (
          <LinkContainer to="/post-project">
            <Button variant="primary" size="sm" className="me-3">
              <FaPlusCircle className="me-1" />
              Post Project
            </Button>
          </LinkContainer>
        )}

        {user.role === 'freelancer' && (
          <LinkContainer to="/browse-projects">
            <Nav.Link className="nav-link-custom me-3">
              <FaBriefcase className="me-1" />
              Browse Jobs
            </Nav.Link>
          </LinkContainer>
        )}

        {/* Messages */}
        <LinkContainer to="/messages">
          <Nav.Link className="nav-link-icon">
            <FaComments size={18} />
          </Nav.Link>
        </LinkContainer>

        {/* Notifications */}
        <Nav.Link 
          className="nav-link-icon position-relative"
          onClick={() => setShowNotifications(!showNotifications)}
        >
          <FaBell size={18} />
          {unreadNotifications > 0 && (
            <Badge 
              bg="danger" 
              className="position-absolute top-0 start-100 translate-middle rounded-pill"
              style={{ fontSize: '0.6rem' }}
            >
              {unreadNotifications}
            </Badge>
          )}
        </Nav.Link>

        {/* User Dropdown */}
        <NavDropdown 
          title={
            <span className="d-flex align-items-center">
              <FaUser className="me-2" />
              {user.username}
            </span>
          }
          id="user-dropdown"
          className="user-dropdown"
        >
          <LinkContainer to="/profile">
            <NavDropdown.Item>
              <FaUser className="me-2" />
              My Profile
            </NavDropdown.Item>
          </LinkContainer>

          {user.role === 'freelancer' && (
            <LinkContainer to="/freelancer-profile">
              <NavDropdown.Item>
                <FaBriefcase className="me-2" />
                Freelancer Profile
              </NavDropdown.Item>
            </LinkContainer>
          )}

          {user.role === 'client' && (
            <>
              <LinkContainer to="/my-projects">
                <NavDropdown.Item>
                  <FaBriefcase className="me-2" />
                  My Projects
                </NavDropdown.Item>
              </LinkContainer>
              <LinkContainer to="/applications">
                <NavDropdown.Item>
                  Applications
                </NavDropdown.Item>
              </LinkContainer>
            </>
          )}

          {user.role === 'freelancer' && (
            <LinkContainer to="/my-applications">
              <NavDropdown.Item>
                My Applications
              </NavDropdown.Item>
            </LinkContainer>
          )}

          {user.role === 'admin' && (
            <LinkContainer to="/admin">
              <NavDropdown.Item>
                <FaCog className="me-2" />
                Admin Panel
              </NavDropdown.Item>
            </LinkContainer>
          )}

          <NavDropdown.Divider />
          <NavDropdown.Item onClick={handleLogout}>
            <FaSignOutAlt className="me-2" />
            Logout
          </NavDropdown.Item>
        </NavDropdown>
      </Nav>
    );
  };

  return (
    <Navbar bg="white" expand="lg" className="navbar-custom shadow-sm" fixed="top">
      <Container>
        <LinkContainer to="/">
          <Navbar.Brand className="brand-logo">
            <span className="brand-text">SB Works</span>
            <span className="brand-tagline">Freelancing Platform</span>
          </Navbar.Brand>
        </LinkContainer>

        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <LinkContainer to="/projects">
              <Nav.Link className="nav-link-custom">Browse Projects</Nav.Link>
            </LinkContainer>
            <LinkContainer to="/freelancers">
              <Nav.Link className="nav-link-custom">Find Talent</Nav.Link>
            </LinkContainer>
            <NavDropdown title="Categories" id="categories-dropdown">
              <NavDropdown.Item href="/projects?category=Web Development">
                Web Development
              </NavDropdown.Item>
              <NavDropdown.Item href="/projects?category=Mobile Development">
                Mobile Development
              </NavDropdown.Item>
              <NavDropdown.Item href="/projects?category=Graphic Design">
                Graphic Design
              </NavDropdown.Item>
              <NavDropdown.Item href="/projects?category=Writing & Translation">
                Writing & Translation
              </NavDropdown.Item>
              <NavDropdown.Item href="/projects?category=Digital Marketing">
                Digital Marketing
              </NavDropdown.Item>
              <NavDropdown.Divider />
              <NavDropdown.Item href="/projects">View All Categories</NavDropdown.Item>
            </NavDropdown>
          </Nav>

          {renderUserNavigation()}
        </Navbar.Collapse>
      </Container>

      {/* Notifications Dropdown */}
      {showNotifications && isAuthenticated && (
        <div className="notifications-dropdown">
          <div className="notifications-header">
            <h6>Notifications</h6>
            <Button variant="link" size="sm">Mark all as read</Button>
          </div>
          <div className="notifications-body">
            {notifications.length > 0 ? (
              notifications.slice(0, 5).map(notification => (
                <div key={notification._id} className={`notification-item ${!notification.read ? 'unread' : ''}`}>
                  <div className="notification-content">
                    <small className="notification-title">{notification.title}</small>
                    <p className="notification-message">{notification.message}</p>
                    <small className="text-muted">{new Date(notification.createdAt).toLocaleDateString()}</small>
                  </div>
                </div>
              ))
            ) : (
              <div className="no-notifications">No new notifications</div>
            )}
          </div>
          <div className="notifications-footer">
            <LinkContainer to="/notifications">
              <Button variant="link" size="sm">View All Notifications</Button>
            </LinkContainer>
          </div>
        </div>
      )}
    </Navbar>
  );
};

export default Header;
