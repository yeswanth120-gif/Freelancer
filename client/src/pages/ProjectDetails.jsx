import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Badge, Alert, Spinner } from 'react-bootstrap';
import { useApp } from '../context/AppContext';
import { projectAPI, applicationAPI } from '../utils/api';

const ProjectDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useApp();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [applying, setApplying] = useState(false);

  const fetchProject = useCallback(async () => {
    try {
      setLoading(true);
      const response = await projectAPI.getById(id);
      setProject(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load project details');
      console.error('Error fetching project:', err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProject();
  }, [fetchProject]);

  const handleApply = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      setApplying(true);
      await applicationAPI.create({ project: id });
      // Show success message or update state
      alert('Application submitted successfully!');
    } catch (err) {
      console.error('Error applying to project:', err);
      alert('Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <Container className="d-flex justify-content-center mt-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="mt-4">
        <Alert variant="danger">{error}</Alert>
      </Container>
    );
  }

  if (!project) {
    return (
      <Container className="mt-4">
        <Alert variant="warning">Project not found</Alert>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <Row>
        <Col lg={8}>
          <Card>
            <Card.Header>
              <h2>{project.title}</h2>
              <div className="d-flex justify-content-between align-items-center">
                <Badge bg="primary">{project.category}</Badge>
                <span className="text-muted">Posted by {project.client?.name}</span>
              </div>
            </Card.Header>
            <Card.Body>
              <Row className="mb-3">
                <Col md={6}>
                  <strong>Budget:</strong> ${project.budget}
                </Col>
                <Col md={6}>
                  <strong>Duration:</strong> {project.duration}
                </Col>
              </Row>
              
              <div className="mb-3">
                <strong>Description:</strong>
                <p className="mt-2">{project.description}</p>
              </div>

              {project.skills && project.skills.length > 0 && (
                <div className="mb-3">
                  <strong>Required Skills:</strong>
                  <div className="mt-2">
                    {project.skills.map((skill, index) => (
                      <Badge key={index} bg="secondary" className="me-2 mb-1">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="mb-3">
                <strong>Posted:</strong> {new Date(project.createdAt).toLocaleDateString()}
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={4}>
          <Card>
            <Card.Header>
              <h5>Project Actions</h5>
            </Card.Header>
            <Card.Body>
              {isAuthenticated && user?.role === 'freelancer' ? (
                <Button 
                  variant="success" 
                  className="w-100"
                  onClick={handleApply}
                  disabled={applying}
                >
                  {applying ? 'Applying...' : 'Apply to Project'}
                </Button>
              ) : !isAuthenticated ? (
                <div>
                  <p className="text-muted">Please log in to apply to this project</p>
                  <Button variant="primary" onClick={() => navigate('/login')}>
                    Log In
                  </Button>
                </div>
              ) : (
                <p className="text-muted">Only freelancers can apply to projects</p>
              )}
            </Card.Body>
          </Card>

          <Card className="mt-3">
            <Card.Header>
              <h6>Client Information</h6>
            </Card.Header>
            <Card.Body>
              <p><strong>Name:</strong> {project.client?.name}</p>
              <p><strong>Rating:</strong> {project.client?.rating || 'No rating yet'}</p>
              <p><strong>Projects Posted:</strong> {project.client?.projectsPosted || 0}</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default ProjectDetails;
