import React, { useState, useEffect, useCallback } from 'react';
import { Container, Row, Col, Card, Button, Table, Badge, Alert } from 'react-bootstrap';
import { FaBriefcase, FaUsers, FaComments, FaDollarSign, FaPlus, FaEye } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { projectAPI, applicationAPI } from '../utils/api';
import ProjectCard from '../components/common/ProjectCard';

const Dashboard = () => {
  const { user } = useApp();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    projects: 0,
    applications: 0,
    messages: 0,
    earnings: 0
  });
  const [recentProjects, setRecentProjects] = useState([]);
  const [recentApplications, setRecentApplications] = useState([]);

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user, loadDashboardData]);

  const loadDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      
      if (user.role === 'client') {
        // Load client data
        const projectsResponse = await projectAPI.getByClient(user._id);
        const applicationsResponse = await applicationAPI.getAll();
        
        setRecentProjects(projectsResponse.data.projects.slice(0, 3));
        setRecentApplications(applicationsResponse.data.applications.slice(0, 5));
        
        setStats({
          projects: projectsResponse.data.projects.length,
          applications: applicationsResponse.data.applications.length,
          messages: 0, // Will be loaded from chat API
          earnings: 0
        });
      } else if (user.role === 'freelancer') {
        // Load freelancer data
        const applicationsResponse = await applicationAPI.getByFreelancer(user._id);
        const projectsResponse = await projectAPI.getAll();
        
        setRecentApplications(applicationsResponse.data.applications.slice(0, 5));
        setRecentProjects(projectsResponse.data.projects.slice(0, 3));
        
        setStats({
          projects: applicationsResponse.data.applications.filter(app => app.status === 'accepted').length,
          applications: applicationsResponse.data.applications.length,
          messages: 0,
          earnings: 0
        });
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  const getStatusVariant = (status) => {
    switch (status) {
      case 'open': return 'success';
      case 'in_progress': return 'warning';
      case 'completed': return 'info';
      case 'cancelled': return 'danger';
      case 'pending': return 'warning';
      case 'accepted': return 'success';
      case 'rejected': return 'danger';
      default: return 'secondary';
    }
  };

  const renderClientDashboard = () => (
    <>
      {/* Stats Cards */}
      <Row className="mb-4">
        <Col md={3} className="mb-3">
          <Card className="text-center h-100">
            <Card.Body>
              <FaBriefcase size={30} className="text-primary mb-2" />
              <h3 className="mb-1">{stats.projects}</h3>
              <p className="text-muted mb-0">Active Projects</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} className="mb-3">
          <Card className="text-center h-100">
            <Card.Body>
              <FaUsers size={30} className="text-success mb-2" />
              <h3 className="mb-1">{stats.applications}</h3>
              <p className="text-muted mb-0">Total Applications</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} className="mb-3">
          <Card className="text-center h-100">
            <Card.Body>
              <FaComments size={30} className="text-info mb-2" />
              <h3 className="mb-1">{stats.messages}</h3>
              <p className="text-muted mb-0">Unread Messages</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} className="mb-3">
          <Card className="text-center h-100">
            <Card.Body>
              <FaDollarSign size={30} className="text-warning mb-2" />
              <h3 className="mb-1">${stats.earnings.toLocaleString()}</h3>
              <p className="text-muted mb-0">Total Spent</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Quick Actions */}
      <Row className="mb-4">
        <Col>
          <Card>
            <Card.Body>
              <h5 className="mb-3">Quick Actions</h5>
              <div className="d-flex gap-3 flex-wrap">
                <Button 
                  variant="primary" 
                  onClick={() => navigate('/post-project')}
                >
                  <FaPlus className="me-2" />
                  Post New Project
                </Button>
                <Button 
                  variant="outline-primary" 
                  onClick={() => navigate('/freelancers')}
                >
                  <FaUsers className="me-2" />
                  Browse Freelancers
                </Button>
                <Button 
                  variant="outline-secondary" 
                  onClick={() => navigate('/messages')}
                >
                  <FaComments className="me-2" />
                  View Messages
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Recent Projects and Applications */}
      <Row>
        <Col lg={6} className="mb-4">
          <Card>
            <Card.Header className="d-flex justify-content-between align-items-center">
              <h6 className="mb-0">Recent Projects</h6>
              <Button 
                variant="link" 
                size="sm" 
                onClick={() => navigate('/my-projects')}
              >
                View All
              </Button>
            </Card.Header>
            <Card.Body>
              {recentProjects.length > 0 ? (
                recentProjects.map(project => (
                  <div key={project._id} className="mb-3">
                    <ProjectCard project={project} compact showActions={false} />
                  </div>
                ))
              ) : (
                <p className="text-muted text-center py-3">No projects yet</p>
              )}
            </Card.Body>
          </Card>
        </Col>

        <Col lg={6} className="mb-4">
          <Card>
            <Card.Header className="d-flex justify-content-between align-items-center">
              <h6 className="mb-0">Recent Applications</h6>
              <Button 
                variant="link" 
                size="sm" 
                onClick={() => navigate('/applications')}
              >
                View All
              </Button>
            </Card.Header>
            <Card.Body>
              {recentApplications.length > 0 ? (
                <Table hover responsive>
                  <thead>
                    <tr>
                      <th>Freelancer</th>
                      <th>Project</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentApplications.map(app => (
                      <tr key={app._id}>
                        <td>{app.freelancerName}</td>
                        <td className="text-truncate" style={{ maxWidth: '200px' }}>
                          {app.title}
                        </td>
                        <td>
                          <Badge bg={getStatusVariant(app.status)}>
                            {app.status}
                          </Badge>
                        </td>
                        <td>
                          <Button 
                            variant="outline-primary" 
                            size="sm"
                            onClick={() => navigate(`/applications/${app._id}`)}
                          >
                            <FaEye />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              ) : (
                <p className="text-muted text-center py-3">No applications yet</p>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );

  const renderFreelancerDashboard = () => (
    <>
      {/* Stats Cards */}
      <Row className="mb-4">
        <Col md={3} className="mb-3">
          <Card className="text-center h-100">
            <Card.Body>
              <FaBriefcase size={30} className="text-primary mb-2" />
              <h3 className="mb-1">{stats.projects}</h3>
              <p className="text-muted mb-0">Active Projects</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} className="mb-3">
          <Card className="text-center h-100">
            <Card.Body>
              <FaUsers size={30} className="text-success mb-2" />
              <h3 className="mb-1">{stats.applications}</h3>
              <p className="text-muted mb-0">Applications Sent</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} className="mb-3">
          <Card className="text-center h-100">
            <Card.Body>
              <FaComments size={30} className="text-info mb-2" />
              <h3 className="mb-1">{stats.messages}</h3>
              <p className="text-muted mb-0">Unread Messages</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} className="mb-3">
          <Card className="text-center h-100">
            <Card.Body>
              <FaDollarSign size={30} className="text-warning mb-2" />
              <h3 className="mb-1">${stats.earnings.toLocaleString()}</h3>
              <p className="text-muted mb-0">Total Earnings</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Quick Actions */}
      <Row className="mb-4">
        <Col>
          <Card>
            <Card.Body>
              <h5 className="mb-3">Quick Actions</h5>
              <div className="d-flex gap-3 flex-wrap">
                <Button 
                  variant="primary" 
                  onClick={() => navigate('/projects')}
                >
                  <FaBriefcase className="me-2" />
                  Browse Projects
                </Button>
                <Button 
                  variant="outline-primary" 
                  onClick={() => navigate('/freelancer-profile')}
                >
                  <FaUsers className="me-2" />
                  Update Profile
                </Button>
                <Button 
                  variant="outline-secondary" 
                  onClick={() => navigate('/my-applications')}
                >
                  <FaEye className="me-2" />
                  View Applications
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Recent Applications and Available Projects */}
      <Row>
        <Col lg={6} className="mb-4">
          <Card>
            <Card.Header className="d-flex justify-content-between align-items-center">
              <h6 className="mb-0">My Recent Applications</h6>
              <Button 
                variant="link" 
                size="sm" 
                onClick={() => navigate('/my-applications')}
              >
                View All
              </Button>
            </Card.Header>
            <Card.Body>
              {recentApplications.length > 0 ? (
                <Table hover responsive>
                  <thead>
                    <tr>
                      <th>Project</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentApplications.map(app => (
                      <tr key={app._id}>
                        <td className="text-truncate" style={{ maxWidth: '200px' }}>
                          {app.title}
                        </td>
                        <td>
                          <Badge bg={getStatusVariant(app.status)}>
                            {app.status}
                          </Badge>
                        </td>
                        <td>{new Date(app.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              ) : (
                <p className="text-muted text-center py-3">No applications yet</p>
              )}
            </Card.Body>
          </Card>
        </Col>

        <Col lg={6} className="mb-4">
          <Card>
            <Card.Header className="d-flex justify-content-between align-items-center">
              <h6 className="mb-0">Recommended Projects</h6>
              <Button 
                variant="link" 
                size="sm" 
                onClick={() => navigate('/projects')}
              >
                View All
              </Button>
            </Card.Header>
            <Card.Body>
              {recentProjects.length > 0 ? (
                recentProjects.map(project => (
                  <div key={project._id} className="mb-3">
                    <ProjectCard project={project} compact />
                  </div>
                ))
              ) : (
                <p className="text-muted text-center py-3">No projects available</p>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );

  return (
    <Container className="py-5">
      <div className="mb-4">
        <h1 className="display-6 fw-bold">
          Welcome back, {user?.firstName || user?.username}!
        </h1>
        <p className="text-muted">
          {user?.role === 'client' 
            ? 'Manage your projects and find the perfect freelancers'
            : 'Discover new opportunities and grow your freelance career'
          }
        </p>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : (
        <>
          {user?.role === 'client' && renderClientDashboard()}
          {user?.role === 'freelancer' && renderFreelancerDashboard()}
          {user?.role === 'admin' && (
            <Alert variant="info">
              <Alert.Heading>Admin Dashboard</Alert.Heading>
              <p>
                Welcome to the admin panel. You can manage users, projects, and system settings.
              </p>
              <Button variant="primary" onClick={() => navigate('/admin')}>
                Go to Admin Panel
              </Button>
            </Alert>
          )}
        </>
      )}
    </Container>
  );
};

export default Dashboard;
