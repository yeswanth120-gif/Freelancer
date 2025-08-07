import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Spinner, Container, Alert } from 'react-bootstrap';

const ProtectedRoute = ({ children, userType = null }) => {
  const { isAuthenticated, user, loading } = useApp();
  const location = useLocation();

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '50vh' }}>
        <div className="text-center">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3">Loading...</p>
        </div>
      </Container>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check user type if specified
  if (userType && user?.role !== userType) {
    return (
      <Container className="py-5">
        <Alert variant="danger">
          <Alert.Heading>Access Denied</Alert.Heading>
          <p>
            You don't have permission to access this page. 
            This page is only available for {userType}s.
          </p>
          <hr />
          <p className="mb-0">
            <Alert.Link href="/">Go back to homepage</Alert.Link>
          </p>
        </Alert>
      </Container>
    );
  }

  return children;
};

export default ProtectedRoute;
