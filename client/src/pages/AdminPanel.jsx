import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Badge, Alert, Tab, Tabs, Form, Modal } from 'react-bootstrap';
import { useApp } from '../context/AppContext';
import { adminAPI } from '../utils/api';

const AdminPanel = () => {
  const { user, isAuthenticated } = useApp();
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // State for different sections
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalProjects: 0,
    totalApplications: 0,
    totalRevenue: 0
  });

  // Modal states
  const [showUserModal, setShowUserModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') {
      fetchDashboardData();
    }
  }, [isAuthenticated, user]);

  const fetchDashboardData = async () => {
    try {
      const [usersRes, projectsRes, statsRes] = await Promise.all([
        adminAPI.getUsers(),
        adminAPI.getProjects(),
        adminAPI.getStats()
      ]);

      setUsers(usersRes.data);
      setProjects(projectsRes.data);
      setStats(statsRes.data);
      setError('');
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error('Error fetching admin data:', err);
    }
  };

  const handleUserAction = async (userId, action) => {
    try {
      await adminAPI.updateUser(userId, { action });
      setSuccess(`User ${action} successfully`);
      fetchDashboardData(); // Refresh data
    } catch (err) {
      setError(`Failed to ${action} user`);
    }
  };

  const handleProjectAction = async (projectId, action) => {
    try {
      await adminAPI.updateProject(projectId, { action });
      setSuccess(`Project ${action} successfully`);
      fetchDashboardData(); // Refresh data
    } catch (err) {
      setError(`Failed to ${action} project`);
    }
  };

  const openUserModal = (user) => {
    setSelectedUser(user);
    setShowUserModal(true);
  };

  if (!isAuthenticated) {
    return (
      <Container className="mt-4">
        <Alert variant="warning">
          Please log in to access the admin panel.
        </Alert>
      </Container>
    );
  }

  if (user?.role !== 'admin') {
    return (
      <Container className="mt-4">
        <Alert variant="danger">
          Access denied. Admin privileges required.
        </Alert>
      </Container>
    );
  }

  return (
    <Container fluid className="mt-4">
      <h2>Admin Dashboard</h2>
      
      {success && <Alert variant="success">{success}</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}

      {/* Stats Cards */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <h3 className="text-primary">{stats.totalUsers}</h3>
              <p className="text-muted">Total Users</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <h3 className="text-success">{stats.totalProjects}</h3>
              <p className="text-muted">Total Projects</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <h3 className="text-info">{stats.totalApplications}</h3>
              <p className="text-muted">Total Applications</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <h3 className="text-warning">${stats.totalRevenue}</h3>
              <p className="text-muted">Total Revenue</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Tabs defaultActiveKey="users" className="mb-3">
        <Tab eventKey="users" title="Users Management">
          <Card>
            <Card.Header>
              <h5>Users ({users.length})</h5>
            </Card.Header>
            <Card.Body>
              <Table responsive>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user._id}>
                      <td>
                        <div>
                          <strong>{user.name}</strong>
                          {user.isVerified && (
                            <Badge bg="success" className="ms-2">Verified</Badge>
                          )}
                        </div>
                      </td>
                      <td>{user.email}</td>
                      <td>
                        <Badge bg={
                          user.role === 'admin' ? 'danger' : 
                          user.role === 'client' ? 'primary' : 'secondary'
                        }>
                          {user.role}
                        </Badge>
                      </td>
                      <td>
                        <Badge bg={user.isActive ? 'success' : 'danger'}>
                          {user.isActive ? 'Active' : 'Suspended'}
                        </Badge>
                      </td>
                      <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                      <td>
                        <Button
                          variant="outline-primary"
                          size="sm"
                          className="me-2"
                          onClick={() => openUserModal(user)}
                        >
                          View
                        </Button>
                        {user.isActive ? (
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => handleUserAction(user._id, 'suspend')}
                          >
                            Suspend
                          </Button>
                        ) : (
                          <Button
                            variant="outline-success"
                            size="sm"
                            onClick={() => handleUserAction(user._id, 'activate')}
                          >
                            Activate
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Tab>

        <Tab eventKey="projects" title="Projects Management">
          <Card>
            <Card.Header>
              <h5>Projects ({projects.length})</h5>
            </Card.Header>
            <Card.Body>
              <Table responsive>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Client</th>
                    <th>Category</th>
                    <th>Budget</th>
                    <th>Status</th>
                    <th>Posted</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map(project => (
                    <tr key={project._id}>
                      <td>
                        <strong>{project.title}</strong>
                        {project.isFeatured && (
                          <Badge bg="warning" className="ms-2">Featured</Badge>
                        )}
                      </td>
                      <td>{project.client?.name}</td>
                      <td>{project.category}</td>
                      <td>${project.budget}</td>
                      <td>
                        <Badge bg={
                          project.status === 'active' ? 'success' :
                          project.status === 'completed' ? 'primary' :
                          project.status === 'cancelled' ? 'danger' : 'secondary'
                        }>
                          {project.status}
                        </Badge>
                      </td>
                      <td>{new Date(project.createdAt).toLocaleDateString()}</td>
                      <td>
                        <Button
                          variant="outline-primary"
                          size="sm"
                          className="me-2"
                        >
                          View
                        </Button>
                        {project.status === 'active' ? (
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => handleProjectAction(project._id, 'suspend')}
                          >
                            Suspend
                          </Button>
                        ) : (
                          <Button
                            variant="outline-success"
                            size="sm"
                            onClick={() => handleProjectAction(project._id, 'activate')}
                          >
                            Activate
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Tab>

        <Tab eventKey="reports" title="Reports">
          <Row>
            <Col md={6}>
              <Card>
                <Card.Header>
                  <h6>User Registration Trends</h6>
                </Card.Header>
                <Card.Body>
                  <p className="text-muted">Chart showing user registration over time would go here</p>
                </Card.Body>
              </Card>
            </Col>
            <Col md={6}>
              <Card>
                <Card.Header>
                  <h6>Project Activity</h6>
                </Card.Header>
                <Card.Body>
                  <p className="text-muted">Chart showing project creation and completion rates would go here</p>
                </Card.Body>
              </Card>
            </Col>
          </Row>
          
          <Row className="mt-3">
            <Col md={6}>
              <Card>
                <Card.Header>
                  <h6>Revenue Analytics</h6>
                </Card.Header>
                <Card.Body>
                  <p className="text-muted">Revenue breakdown and trends would go here</p>
                </Card.Body>
              </Card>
            </Col>
            <Col md={6}>
              <Card>
                <Card.Header>
                  <h6>Popular Categories</h6>
                </Card.Header>
                <Card.Body>
                  <p className="text-muted">Most popular project categories would go here</p>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Tab>

        <Tab eventKey="settings" title="Settings">
          <Card>
            <Card.Header>
              <h5>Platform Settings</h5>
            </Card.Header>
            <Card.Body>
              <Form>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Platform Commission (%)</Form.Label>
                      <Form.Control
                        type="number"
                        defaultValue="10"
                        min="0"
                        max="50"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Minimum Project Budget ($)</Form.Label>
                      <Form.Control
                        type="number"
                        defaultValue="50"
                        min="1"
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Max File Upload Size (MB)</Form.Label>
                      <Form.Control
                        type="number"
                        defaultValue="10"
                        min="1"
                        max="100"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Auto-approve Projects</Form.Label>
                      <Form.Check
                        type="switch"
                        id="auto-approve"
                        label="Automatically approve new projects"
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Button variant="primary">Save Settings</Button>
              </Form>
            </Card.Body>
          </Card>
        </Tab>
      </Tabs>

      {/* User Details Modal */}
      <Modal show={showUserModal} onHide={() => setShowUserModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>User Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedUser && (
            <div>
              <Row>
                <Col md={6}>
                  <p><strong>Name:</strong> {selectedUser.name}</p>
                  <p><strong>Email:</strong> {selectedUser.email}</p>
                  <p><strong>Role:</strong> {selectedUser.role}</p>
                  <p><strong>Phone:</strong> {selectedUser.phone || 'Not provided'}</p>
                </Col>
                <Col md={6}>
                  <p><strong>Location:</strong> {selectedUser.location || 'Not provided'}</p>
                  <p><strong>Joined:</strong> {new Date(selectedUser.createdAt).toLocaleDateString()}</p>
                  <p><strong>Status:</strong> {selectedUser.isActive ? 'Active' : 'Suspended'}</p>
                  <p><strong>Verified:</strong> {selectedUser.isVerified ? 'Yes' : 'No'}</p>
                </Col>
              </Row>
              {selectedUser.bio && (
                <div>
                  <strong>Bio:</strong>
                  <p>{selectedUser.bio}</p>
                </div>
              )}
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowUserModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default AdminPanel;
