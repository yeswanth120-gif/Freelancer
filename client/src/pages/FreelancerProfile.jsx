import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { Container, Row, Col, Card, Badge, Button, Alert, Spinner, Tab, Tabs } from 'react-bootstrap';
import { useApp } from '../context/AppContext';
import { freelancerAPI } from '../utils/api';

const FreelancerProfile = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useApp();
  const [freelancer, setFreelancer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchFreelancerProfile = useCallback(async () => {
    try {
      setLoading(true);
      const response = await freelancerAPI.getProfile(id);
      setFreelancer(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load freelancer profile');
      console.error('Error fetching freelancer:', err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchFreelancerProfile();
  }, [fetchFreelancerProfile]);

  const handleContact = () => {
    // Implement contact functionality
    console.log('Contact freelancer:', freelancer.name);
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

  if (!freelancer) {
    return (
      <Container className="mt-4">
        <Alert variant="warning">Freelancer not found</Alert>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <Row>
        <Col lg={4}>
          <Card>
            <Card.Body className="text-center">
              <div className="mb-3">
                {freelancer.avatar ? (
                  <img
                    src={freelancer.avatar}
                    alt={freelancer.name}
                    className="rounded-circle"
                    width="150"
                    height="150"
                  />
                ) : (
                  <div
                    className="rounded-circle bg-secondary d-flex align-items-center justify-content-center mx-auto"
                    style={{ width: '150px', height: '150px' }}
                  >
                    <i className="fas fa-user fa-3x text-white"></i>
                  </div>
                )}
              </div>
              <h3>{freelancer.name}</h3>
              <p className="text-muted">{freelancer.title || 'Freelancer'}</p>
              <div className="mb-3">
                <span className="text-warning">
                  {[...Array(5)].map((_, i) => (
                    <i
                      key={i}
                      className={`fas fa-star ${i < (freelancer.rating || 0) ? '' : 'text-muted'}`}
                    ></i>
                  ))}
                </span>
                <span className="ms-2">
                  {freelancer.rating ? freelancer.rating.toFixed(1) : 'No rating'}
                </span>
              </div>
              <p>
                <strong>${freelancer.hourlyRate || 25}/hr</strong>
              </p>
              {isAuthenticated && user?.role === 'client' && (
                <Button variant="primary" onClick={handleContact} className="w-100">
                  Contact Freelancer
                </Button>
              )}
            </Card.Body>
          </Card>

          <Card className="mt-3">
            <Card.Header>
              <h6>Skills</h6>
            </Card.Header>
            <Card.Body>
              {freelancer.skills && freelancer.skills.length > 0 ? (
                freelancer.skills.map((skill, index) => (
                  <Badge key={index} bg="primary" className="me-2 mb-2">
                    {skill}
                  </Badge>
                ))
              ) : (
                <p className="text-muted">No skills listed</p>
              )}
            </Card.Body>
          </Card>

          <Card className="mt-3">
            <Card.Header>
              <h6>Stats</h6>
            </Card.Header>
            <Card.Body>
              <p><strong>Projects Completed:</strong> {freelancer.completedProjects || 0}</p>
              <p><strong>Success Rate:</strong> {freelancer.successRate || 0}%</p>
              <p><strong>Response Time:</strong> {freelancer.responseTime || 'N/A'}</p>
              <p><strong>Member Since:</strong> {new Date(freelancer.createdAt).toLocaleDateString()}</p>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={8}>
          <Tabs defaultActiveKey="about" className="mb-3">
            <Tab eventKey="about" title="About">
              <Card>
                <Card.Header>
                  <h5>About {freelancer.name}</h5>
                </Card.Header>
                <Card.Body>
                  <p>{freelancer.bio || 'No bio available'}</p>
                  
                  {freelancer.experience && (
                    <div className="mt-4">
                      <h6>Experience</h6>
                      <p>{freelancer.experience}</p>
                    </div>
                  )}

                  {freelancer.education && (
                    <div className="mt-4">
                      <h6>Education</h6>
                      <p>{freelancer.education}</p>
                    </div>
                  )}

                  {freelancer.certifications && freelancer.certifications.length > 0 && (
                    <div className="mt-4">
                      <h6>Certifications</h6>
                      <ul>
                        {freelancer.certifications.map((cert, index) => (
                          <li key={index}>{cert}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </Card.Body>
              </Card>
            </Tab>

            <Tab eventKey="portfolio" title="Portfolio">
              <Card>
                <Card.Header>
                  <h5>Portfolio</h5>
                </Card.Header>
                <Card.Body>
                  {freelancer.portfolio && freelancer.portfolio.length > 0 ? (
                    <Row>
                      {freelancer.portfolio.map((item, index) => (
                        <Col md={6} key={index} className="mb-3">
                          <Card>
                            {item.image && (
                              <Card.Img variant="top" src={item.image} />
                            )}
                            <Card.Body>
                              <Card.Title>{item.title}</Card.Title>
                              <Card.Text>{item.description}</Card.Text>
                              {item.link && (
                                <Button variant="outline-primary" size="sm" href={item.link} target="_blank">
                                  View Project
                                </Button>
                              )}
                            </Card.Body>
                          </Card>
                        </Col>
                      ))}
                    </Row>
                  ) : (
                    <p className="text-muted">No portfolio items available</p>
                  )}
                </Card.Body>
              </Card>
            </Tab>

            <Tab eventKey="reviews" title="Reviews">
              <Card>
                <Card.Header>
                  <h5>Client Reviews</h5>
                </Card.Header>
                <Card.Body>
                  {freelancer.reviews && freelancer.reviews.length > 0 ? (
                    freelancer.reviews.map((review, index) => (
                      <div key={index} className="mb-3 pb-3 border-bottom">
                        <div className="d-flex justify-content-between">
                          <strong>{review.clientName}</strong>
                          <span className="text-warning">
                            {[...Array(5)].map((_, i) => (
                              <i
                                key={i}
                                className={`fas fa-star ${i < review.rating ? '' : 'text-muted'}`}
                              ></i>
                            ))}
                          </span>
                        </div>
                        <p className="mt-2">{review.comment}</p>
                        <small className="text-muted">
                          {new Date(review.date).toLocaleDateString()}
                        </small>
                      </div>
                    ))
                  ) : (
                    <p className="text-muted">No reviews yet</p>
                  )}
                </Card.Body>
              </Card>
            </Tab>
          </Tabs>
        </Col>
      </Row>
    </Container>
  );
};

export default FreelancerProfile;
