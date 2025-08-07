import React from 'react';
import { Container, Row, Col, Button, Card } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const Landing = () => {
  return (
    <div>
      {/* Hero Section */}
      <section className="hero-section">
        <Container>
          <Row className="align-items-center">
            <Col lg={6}>
              <h1 className="display-4 fw-bold mb-4">
                FreelanceFinder: Discovering Opportunities, Unlocking Potential
              </h1>
              <p className="lead mb-4">
                Welcome to SB Works, a revolutionary freelancing platform that transforms 
                the way clients connect with skilled freelancers.
              </p>
              <div className="d-flex gap-3">
                <Button as={Link} to="/register" variant="light" size="lg">
                  Get Started
                </Button>
                <Button as={Link} to="/projects" variant="outline-light" size="lg">
                  Browse Projects
                </Button>
              </div>
            </Col>
            <Col lg={6}>
              <div className="text-center">
                <img 
                  src="/api/placeholder/500/400" 
                  alt="Freelancing Platform" 
                  className="img-fluid rounded"
                />
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Features Section */}
      <Container className="py-5">
        <Row className="text-center mb-5">
          <Col>
            <h2 className="display-5 fw-bold">Why Choose SB Works?</h2>
            <p className="lead text-muted">
              Experience a new era of freelancing where projects are efficiently managed
            </p>
          </Col>
        </Row>

        <Row className="g-4">
          <Col md={4}>
            <Card className="h-100 text-center feature-card border-0">
              <Card.Body className="p-4">
                <div className="mb-3">
                  <i className="fas fa-users fa-3x text-primary"></i>
                </div>
                <Card.Title>For Clients</Card.Title>
                <Card.Text>
                  Post diverse projects, review freelancer profiles, and select 
                  the perfect candidate for your project.
                </Card.Text>
              </Card.Body>
            </Card>
          </Col>

          <Col md={4}>
            <Card className="h-100 text-center feature-card border-0">
              <Card.Body className="p-4">
                <div className="mb-3">
                  <i className="fas fa-laptop-code fa-3x text-primary"></i>
                </div>
                <Card.Title>For Freelancers</Card.Title>
                <Card.Text>
                  Showcase your skills, bid on projects, and build a strong 
                  portfolio with our intuitive platform.
                </Card.Text>
              </Card.Body>
            </Card>
          </Col>

          <Col md={4}>
            <Card className="h-100 text-center feature-card border-0">
              <Card.Body className="p-4">
                <div className="mb-3">
                  <i className="fas fa-shield-alt fa-3x text-primary"></i>
                </div>
                <Card.Title>Secure & Reliable</Card.Title>
                <Card.Text>
                  Our dedicated admin team ensures integrity and security 
                  of every transaction on the platform.
                </Card.Text>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>

      {/* CTA Section */}
      <section className="bg-light py-5">
        <Container>
          <Row className="text-center">
            <Col>
              <h3 className="fw-bold mb-3">Ready to Start Your Journey?</h3>
              <p className="lead mb-4">
                Join thousands of clients and freelancers who trust SB Works
              </p>
              <Button as={Link} to="/register" variant="primary" size="lg">
                Join SB Works Today
              </Button>
            </Col>
          </Row>
        </Container>
      </section>
    </div>
  );
};

export default Landing;
