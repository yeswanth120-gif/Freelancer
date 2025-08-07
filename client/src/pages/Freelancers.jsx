import React, { useState, useEffect, useCallback } from 'react';
import { Container, Row, Col, Card, Form, Button, Badge, InputGroup, Spinner, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { freelancerAPI } from '../utils/api';

const Freelancers = () => {
  const { filters, updateFilters } = useApp();
  const [freelancers, setFreelancers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const skillOptions = [
    'JavaScript', 'React', 'Node.js', 'Python', 'Java', 'PHP',
    'HTML/CSS', 'Angular', 'Vue.js', 'MongoDB', 'MySQL', 'PostgreSQL',
    'UI/UX Design', 'Graphic Design', 'Content Writing', 'SEO',
    'Digital Marketing', 'Data Analysis', 'Machine Learning', 'DevOps'
  ];

  const fetchFreelancers = useCallback(async () => {
    try {
      setLoading(true);
      const response = await freelancerAPI.search({
        skills: filters?.skills || [],
        experience: filters?.experience || '',
        hourlyRate: filters?.budget || { min: 0, max: 10000 },
        search: searchTerm
      });
      console.log('API Response:', response); // Debug log
      // Ensure we always set an array
      const freelancersData = Array.isArray(response.data) ? response.data : 
                             (response.data?.freelancers && Array.isArray(response.data.freelancers)) ? response.data.freelancers : [];
      console.log('Freelancers Data:', freelancersData); // Debug log
      setFreelancers(freelancersData);
      setError(null);
    } catch (err) {
      console.error('Error fetching freelancers:', err);
      // For development: show mock data if API is not available
      if (err.code === 'ERR_NETWORK' || err.message.includes('Network Error')) {
        setError('Backend server is not running. Showing mock data.');
        setFreelancers([
          {
            _id: '1',
            name: 'John Doe',
            title: 'Full Stack Developer',
            rating: 4.8,
            reviewCount: 15,
            hourlyRate: 45,
            bio: 'Experienced full stack developer with expertise in React and Node.js',
            skills: ['React', 'Node.js', 'MongoDB'],
            completedProjects: 25
          },
          {
            _id: '2',
            name: 'Jane Smith',
            title: 'UI/UX Designer',
            rating: 4.9,
            reviewCount: 22,
            hourlyRate: 40,
            bio: 'Creative designer with a passion for user-centered design',
            skills: ['Figma', 'Adobe XD', 'Photoshop'],
            completedProjects: 18
          }
        ]);
      } else {
        setError('Failed to load freelancers');
        setFreelancers([]); // Set empty array on error
      }
    } finally {
      setLoading(false);
    }
  }, [filters, searchTerm]);

  useEffect(() => {
    fetchFreelancers();
  }, [fetchFreelancers]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchFreelancers();
  };

  const handleSkillToggle = (skill) => {
    const currentSkills = filters.skills || [];
    const updatedSkills = currentSkills.includes(skill)
      ? currentSkills.filter(s => s !== skill)
      : [...currentSkills, skill];
    
    updateFilters({ skills: updatedSkills });
  };

  const handleExperienceChange = (experience) => {
    updateFilters({ experience });
  };

  const resetFilters = () => {
    updateFilters({
      skills: [],
      experience: '',
      budget: { min: 0, max: 10000 }
    });
    setSearchTerm('');
  };

  return (
    <Container className="mt-4">
      <Row>
        <Col lg={3}>
          <Card>
            <Card.Header>
              <h5>Filter Freelancers</h5>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleSearch}>
                <Form.Group className="mb-3">
                  <Form.Label>Search</Form.Label>
                  <InputGroup>
                    <Form.Control
                      type="text"
                      placeholder="Search freelancers..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <Button variant="outline-secondary" type="submit">
                      <i className="fas fa-search"></i>
                    </Button>
                  </InputGroup>
                </Form.Group>
              </Form>

              <div className="mb-3">
                <Form.Label>Experience Level</Form.Label>
                <div>
                  {['entry', 'intermediate', 'expert'].map(level => (
                    <Form.Check
                      key={level}
                      type="radio"
                      name="experience"
                      id={`exp-${level}`}
                      label={level.charAt(0).toUpperCase() + level.slice(1)}
                      checked={filters.experience === level}
                      onChange={() => handleExperienceChange(level)}
                    />
                  ))}
                </div>
              </div>

              <div className="mb-3">
                <Form.Label>Hourly Rate Range</Form.Label>
                <Row>
                  <Col>
                    <Form.Control
                      type="number"
                      placeholder="Min"
                      value={filters.budget?.min || ''}
                      onChange={(e) => updateFilters({
                        budget: { ...filters.budget, min: parseInt(e.target.value) || 0 }
                      })}
                    />
                  </Col>
                  <Col>
                    <Form.Control
                      type="number"
                      placeholder="Max"
                      value={filters.budget?.max || ''}
                      onChange={(e) => updateFilters({
                        budget: { ...filters.budget, max: parseInt(e.target.value) || 10000 }
                      })}
                    />
                  </Col>
                </Row>
              </div>

              <div className="mb-3">
                <Form.Label>Skills</Form.Label>
                <div className="d-flex flex-wrap gap-1">
                  {skillOptions.map(skill => (
                    <Badge
                      key={skill}
                      bg={filters.skills?.includes(skill) ? 'primary' : 'outline-secondary'}
                      className="cursor-pointer"
                      onClick={() => handleSkillToggle(skill)}
                      style={{ cursor: 'pointer' }}
                    >
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>

              <Button variant="outline-secondary" size="sm" onClick={resetFilters}>
                Reset Filters
              </Button>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={9}>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2>Freelancers</h2>
            <span className="text-muted">
              {Array.isArray(freelancers) ? freelancers.length : 0} freelancer{(Array.isArray(freelancers) ? freelancers.length : 0) !== 1 ? 's' : ''} found
            </span>
          </div>

          {loading ? (
            <div className="d-flex justify-content-center">
              <Spinner animation="border" role="status">
                <span className="visually-hidden">Loading...</span>
              </Spinner>
            </div>
          ) : error ? (
            <Alert variant="danger">{error}</Alert>
          ) : !Array.isArray(freelancers) || freelancers.length === 0 ? (
            <Alert variant="info">No freelancers found matching your criteria.</Alert>
          ) : (
            <Row>
              {freelancers.map(freelancer => (
                <Col lg={6} key={freelancer._id} className="mb-4">
                  <Card className="h-100">
                    <Card.Body>
                      <Row>
                        <Col xs={3}>
                          {freelancer.avatar ? (
                            <img
                              src={freelancer.avatar}
                              alt={freelancer.name}
                              className="rounded-circle"
                              width="60"
                              height="60"
                            />
                          ) : (
                            <div
                              className="rounded-circle bg-secondary d-flex align-items-center justify-content-center"
                              style={{ width: '60px', height: '60px' }}
                            >
                              <i className="fas fa-user text-white"></i>
                            </div>
                          )}
                        </Col>
                        <Col xs={9}>
                          <h5>
                            <Link to={`/freelancer/${freelancer._id}`} className="text-decoration-none">
                              {freelancer.name}
                            </Link>
                          </h5>
                          <p className="text-muted small mb-1">{freelancer.title}</p>
                          <div className="mb-2">
                            <span className="text-warning">
                              {[...Array(5)].map((_, i) => (
                                <i
                                  key={i}
                                  className={`fas fa-star ${i < (freelancer.rating || 0) ? '' : 'text-muted'}`}
                                ></i>
                              ))}
                            </span>
                            <span className="ms-1 small text-muted">
                              ({freelancer.reviewCount || 0} reviews)
                            </span>
                          </div>
                          <p className="small text-success mb-2">
                            <strong>${freelancer.hourlyRate || 25}/hr</strong>
                          </p>
                        </Col>
                      </Row>

                      <p className="small text-muted mb-2">
                        {freelancer.bio && freelancer.bio.length > 100
                          ? `${freelancer.bio.substring(0, 100)}...`
                          : freelancer.bio || 'No bio available'}
                      </p>

                      {freelancer.skills && freelancer.skills.length > 0 && (
                        <div className="mb-2">
                          {freelancer.skills.slice(0, 3).map((skill, index) => (
                            <Badge key={index} bg="light" text="dark" className="me-1 mb-1">
                              {skill}
                            </Badge>
                          ))}
                          {freelancer.skills.length > 3 && (
                            <Badge bg="light" text="muted">
                              +{freelancer.skills.length - 3} more
                            </Badge>
                          )}
                        </div>
                      )}

                      <div className="d-flex justify-content-between align-items-center">
                        <small className="text-muted">
                          {freelancer.completedProjects || 0} projects completed
                        </small>
                        <Link
                          to={`/freelancer/${freelancer._id}`}
                          className="btn btn-outline-primary btn-sm"
                        >
                          View Profile
                        </Link>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default Freelancers;
