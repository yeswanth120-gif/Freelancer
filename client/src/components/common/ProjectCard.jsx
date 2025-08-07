import React from 'react';
import { Card, Badge, Button, Row, Col } from 'react-bootstrap';
import { FaMapMarkerAlt, FaClock, FaDollarSign, FaUser, FaTags } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import './ProjectCard.css';

const ProjectCard = ({ project, showActions = true, compact = false }) => {
  const navigate = useNavigate();

  const formatBudget = (budget) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(budget);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusVariant = (status) => {
    switch (status) {
      case 'open': return 'success';
      case 'in_progress': return 'warning';
      case 'completed': return 'info';
      case 'cancelled': return 'danger';
      default: return 'secondary';
    }
  };

  const truncateText = (text, maxLength) => {
    return text?.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  const handleViewProject = () => {
    navigate(`/projects/${project._id}`);
  };

  const handleApplyNow = () => {
    navigate(`/projects/${project._id}/apply`);
  };

  return (
    <Card className={`project-card ${compact ? 'compact' : ''} h-100`}>
      <Card.Body className="d-flex flex-column">
        {/* Header */}
        <div className="project-header mb-3">
          <div className="d-flex justify-content-between align-items-start">
            <div className="flex-grow-1">
              <Card.Title className="project-title">
                {compact ? truncateText(project.title, 50) : project.title}
              </Card.Title>
              <div className="project-meta">
                <span className="meta-item">
                  <FaUser className="me-1" />
                  {project.client?.username || 'Anonymous Client'}
                </span>
                <span className="meta-item">
                  <FaClock className="me-1" />
                  {formatDate(project.createdAt)}
                </span>
              </div>
            </div>
            <Badge bg={getStatusVariant(project.status)} className="status-badge">
              {project.status.replace('_', ' ').toUpperCase()}
            </Badge>
          </div>
        </div>

        {/* Description */}
        <Card.Text className="project-description flex-grow-1">
          {compact 
            ? truncateText(project.description, 120) 
            : truncateText(project.description, 200)
          }
        </Card.Text>

        {/* Skills */}
        {project.skills && project.skills.length > 0 && (
          <div className="project-skills mb-3">
            <FaTags className="skills-icon me-2" />
            <div className="skills-container">
              {project.skills.slice(0, compact ? 3 : 5).map((skill, index) => (
                <Badge key={index} bg="light" text="dark" className="skill-badge">
                  {skill}
                </Badge>
              ))}
              {project.skills.length > (compact ? 3 : 5) && (
                <Badge bg="secondary" className="skill-badge">
                  +{project.skills.length - (compact ? 3 : 5)} more
                </Badge>
              )}
            </div>
          </div>
        )}

        {/* Project Details */}
        <Row className="project-details mb-3">
          <Col xs={6}>
            <div className="detail-item">
              <FaDollarSign className="detail-icon" />
              <span className="detail-label">Budget:</span>
              <span className="detail-value budget-value">
                {formatBudget(project.budget)}
              </span>
            </div>
          </Col>
          <Col xs={6}>
            <div className="detail-item">
              <FaClock className="detail-icon" />
              <span className="detail-label">Deadline:</span>
              <span className="detail-value">
                {formatDate(project.deadline)}
              </span>
            </div>
          </Col>
        </Row>

        {/* Category */}
        <div className="project-category mb-3">
          <Badge bg="primary" className="category-badge">
            {project.category}
          </Badge>
        </div>

        {/* Actions */}
        {showActions && (
          <div className="project-actions mt-auto">
            <Row>
              <Col>
                <Button 
                  variant="outline-primary" 
                  size="sm" 
                  onClick={handleViewProject}
                  className="w-100"
                >
                  View Details
                </Button>
              </Col>
              {project.status === 'open' && (
                <Col>
                  <Button 
                    variant="primary" 
                    size="sm" 
                    onClick={handleApplyNow}
                    className="w-100"
                  >
                    Apply Now
                  </Button>
                </Col>
              )}
            </Row>
          </div>
        )}

        {/* Footer Info */}
        <div className="project-footer mt-2">
          <small className="text-muted">
            {project.applicationsCount || 0} applications • Posted {formatDate(project.createdAt)}
          </small>
        </div>
      </Card.Body>
    </Card>
  );
};

export default ProjectCard;
