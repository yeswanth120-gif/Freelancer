import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Form, Button, Spinner, Alert, InputGroup } from 'react-bootstrap';
import { FaSearch, FaFilter } from 'react-icons/fa';
import { useApp } from '../context/AppContext';
import { projectAPI } from '../utils/api';
import ProjectCard from '../components/common/ProjectCard';

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    category: '',
    budgetMin: '',
    budgetMax: '',
    skills: '',
    sortBy: 'newest'
  });
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const response = await projectAPI.getAll();
      setProjects(response.data.projects || []);
    } catch (error) {
      setError('Failed to load projects. Please try again.');
      console.error('Error fetching projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      fetchProjects();
      return;
    }

    try {
      setLoading(true);
      const response = await projectAPI.search(searchTerm);
      setProjects(response.data.projects || []);
    } catch (error) {
      setError('Search failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const applyFilters = () => {
    let filteredProjects = [...projects];

    // Category filter
    if (filters.category) {
      filteredProjects = filteredProjects.filter(
        project => project.category === filters.category
      );
    }

    // Budget filter
    if (filters.budgetMin) {
      filteredProjects = filteredProjects.filter(
        project => project.budget >= parseInt(filters.budgetMin)
      );
    }
    if (filters.budgetMax) {
      filteredProjects = filteredProjects.filter(
        project => project.budget <= parseInt(filters.budgetMax)
      );
    }

    // Skills filter
    if (filters.skills) {
      const skillsArray = filters.skills.toLowerCase().split(',').map(s => s.trim());
      filteredProjects = filteredProjects.filter(project =>
        project.skills?.some(skill => 
          skillsArray.some(filterSkill => 
            skill.toLowerCase().includes(filterSkill)
          )
        )
      );
    }

    // Sort
    switch (filters.sortBy) {
      case 'newest':
        filteredProjects.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case 'oldest':
        filteredProjects.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        break;
      case 'budget_high':
        filteredProjects.sort((a, b) => b.budget - a.budget);
        break;
      case 'budget_low':
        filteredProjects.sort((a, b) => a.budget - b.budget);
        break;
      default:
        break;
    }

    return filteredProjects;
  };

  const filteredProjects = applyFilters();

  const categories = [
    'Web Development',
    'Mobile Development',
    'Graphic Design',
    'Writing & Translation',
    'Digital Marketing',
    'Data Science',
    'Video & Animation',
    'Music & Audio',
    'Programming & Tech',
    'Business'
  ];

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading projects...</p>
      </Container>
    );
  }

  return (
    <Container className="py-5">
      <div className="mb-4">
        <h1 className="display-6 fw-bold text-center mb-2">Browse Projects</h1>
        <p className="text-center text-muted">
          Find your next opportunity from thousands of available projects
        </p>
      </div>

      {error && (
        <Alert variant="danger" dismissible onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Search and Filter Bar */}
      <Row className="mb-4">
        <Col>
          <div className="bg-light p-3 rounded">
            <Row className="align-items-center">
              <Col md={6}>
                <InputGroup>
                  <Form.Control
                    type="text"
                    placeholder="Search projects by title, description, or skills..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  />
                  <Button variant="primary" onClick={handleSearch}>
                    <FaSearch />
                  </Button>
                </InputGroup>
              </Col>
              <Col md={6} className="mt-3 mt-md-0">
                <div className="d-flex justify-content-end gap-2">
                  <Button
                    variant={showFilters ? "secondary" : "outline-secondary"}
                    onClick={() => setShowFilters(!showFilters)}
                  >
                    <FaFilter className="me-2" />
                    Filters
                  </Button>
                  <Form.Select
                    value={filters.sortBy}
                    onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                    style={{ width: 'auto' }}
                  >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="budget_high">Highest Budget</option>
                    <option value="budget_low">Lowest Budget</option>
                  </Form.Select>
                </div>
              </Col>
            </Row>

            {/* Advanced Filters */}
            {showFilters && (
              <Row className="mt-3 pt-3 border-top">
                <Col md={3}>
                  <Form.Group>
                    <Form.Label>Category</Form.Label>
                    <Form.Select
                      value={filters.category}
                      onChange={(e) => handleFilterChange('category', e.target.value)}
                    >
                      <option value="">All Categories</option>
                      {categories.map(category => (
                        <option key={category} value={category}>{category}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group>
                    <Form.Label>Min Budget ($)</Form.Label>
                    <Form.Control
                      type="number"
                      placeholder="0"
                      value={filters.budgetMin}
                      onChange={(e) => handleFilterChange('budgetMin', e.target.value)}
                    />
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group>
                    <Form.Label>Max Budget ($)</Form.Label>
                    <Form.Control
                      type="number"
                      placeholder="No limit"
                      value={filters.budgetMax}
                      onChange={(e) => handleFilterChange('budgetMax', e.target.value)}
                    />
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group>
                    <Form.Label>Skills (comma separated)</Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="React, Node.js, Python"
                      value={filters.skills}
                      onChange={(e) => handleFilterChange('skills', e.target.value)}
                    />
                  </Form.Group>
                </Col>
              </Row>
            )}
          </div>
        </Col>
      </Row>

      {/* Results Count */}
      <div className="mb-3">
        <p className="text-muted">
          Showing {filteredProjects.length} project{filteredProjects.length !== 1 ? 's' : ''}
          {searchTerm && ` for "${searchTerm}"`}
        </p>
      </div>

      {/* Projects Grid */}
      {filteredProjects.length > 0 ? (
        <Row>
          {filteredProjects.map(project => (
            <Col key={project._id} lg={6} xl={4} className="mb-4">
              <ProjectCard project={project} />
            </Col>
          ))}
        </Row>
      ) : (
        <div className="text-center py-5">
          <h4>No projects found</h4>
          <p className="text-muted">
            {searchTerm || Object.values(filters).some(f => f) 
              ? 'Try adjusting your search criteria or filters'
              : 'No projects are currently available'
            }
          </p>
          {(searchTerm || Object.values(filters).some(f => f)) && (
            <Button 
              variant="outline-primary" 
              onClick={() => {
                setSearchTerm('');
                setFilters({
                  category: '',
                  budgetMin: '',
                  budgetMax: '',
                  skills: '',
                  sortBy: 'newest'
                });
                fetchProjects();
              }}
            >
              Clear All Filters
            </Button>
          )}
        </div>
      )}
    </Container>
  );
};

export default Projects;
