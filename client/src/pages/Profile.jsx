import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Tab, Tabs, Badge } from 'react-bootstrap';
import { useApp } from '../context/AppContext';
import { authAPI } from '../utils/api';

const Profile = () => {
  const { user, isAuthenticated, updateUser } = useApp();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    phone: '',
    bio: '',
    location: '',
    website: '',
    // Freelancer specific fields
    title: '',
    hourlyRate: '',
    skills: [],
    experience: '',
    education: '',
    certifications: [],
    // Client specific fields
    companyName: '',
    companySize: '',
    industry: ''
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [newSkill, setNewSkill] = useState('');
  const [newCertification, setNewCertification] = useState('');

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        bio: user.bio || '',
        location: user.location || '',
        website: user.website || '',
        title: user.title || '',
        hourlyRate: user.hourlyRate || '',
        skills: user.skills || [],
        experience: user.experience || '',
        education: user.education || '',
        certifications: user.certifications || [],
        companyName: user.companyName || '',
        companySize: user.companySize || '',
        industry: user.industry || ''
      });
    }
  }, [user]);

  const handleProfileChange = (e) => {
    setProfileData({
      ...profileData,
      [e.target.name]: e.target.value
    });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({
      ...passwordData,
      [e.target.name]: e.target.value
    });
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      setSuccess('');

      const response = await authAPI.updateProfile(profileData);
      updateUser(response.data);
      setSuccess('Profile updated successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError('New passwords do not match');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setError('New password must be at least 6 characters long');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setSuccess('');

      await authAPI.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });

      setSuccess('Password changed successfully!');
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const addSkill = () => {
    if (newSkill.trim() && !profileData.skills.includes(newSkill.trim())) {
      setProfileData({
        ...profileData,
        skills: [...profileData.skills, newSkill.trim()]
      });
      setNewSkill('');
    }
  };

  const removeSkill = (skillToRemove) => {
    setProfileData({
      ...profileData,
      skills: profileData.skills.filter(skill => skill !== skillToRemove)
    });
  };

  const addCertification = () => {
    if (newCertification.trim() && !profileData.certifications.includes(newCertification.trim())) {
      setProfileData({
        ...profileData,
        certifications: [...profileData.certifications, newCertification.trim()]
      });
      setNewCertification('');
    }
  };

  const removeCertification = (certToRemove) => {
    setProfileData({
      ...profileData,
      certifications: profileData.certifications.filter(cert => cert !== certToRemove)
    });
  };

  if (!isAuthenticated) {
    return (
      <Container className="mt-4">
        <Alert variant="warning">
          Please log in to access your profile.
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <Row className="justify-content-center">
        <Col lg={10}>
          <h2>My Profile</h2>
          
          {success && <Alert variant="success">{success}</Alert>}
          {error && <Alert variant="danger">{error}</Alert>}

          <Tabs defaultActiveKey="profile" className="mb-3">
            <Tab eventKey="profile" title="Profile Information">
              <Card>
                <Card.Body>
                  <Form onSubmit={handleProfileSubmit}>
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Full Name</Form.Label>
                          <Form.Control
                            type="text"
                            name="name"
                            value={profileData.name}
                            onChange={handleProfileChange}
                            required
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Email</Form.Label>
                          <Form.Control
                            type="email"
                            name="email"
                            value={profileData.email}
                            onChange={handleProfileChange}
                            required
                          />
                        </Form.Group>
                      </Col>
                    </Row>

                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Phone</Form.Label>
                          <Form.Control
                            type="tel"
                            name="phone"
                            value={profileData.phone}
                            onChange={handleProfileChange}
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Location</Form.Label>
                          <Form.Control
                            type="text"
                            name="location"
                            value={profileData.location}
                            onChange={handleProfileChange}
                            placeholder="City, Country"
                          />
                        </Form.Group>
                      </Col>
                    </Row>

                    <Form.Group className="mb-3">
                      <Form.Label>Bio</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={4}
                        name="bio"
                        value={profileData.bio}
                        onChange={handleProfileChange}
                        placeholder="Tell us about yourself..."
                      />
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>Website</Form.Label>
                      <Form.Control
                        type="url"
                        name="website"
                        value={profileData.website}
                        onChange={handleProfileChange}
                        placeholder="https://your-website.com"
                      />
                    </Form.Group>

                    {user?.role === 'freelancer' && (
                      <>
                        <hr />
                        <h5>Freelancer Information</h5>
                        
                        <Row>
                          <Col md={6}>
                            <Form.Group className="mb-3">
                              <Form.Label>Professional Title</Form.Label>
                              <Form.Control
                                type="text"
                                name="title"
                                value={profileData.title}
                                onChange={handleProfileChange}
                                placeholder="e.g., Full Stack Developer"
                              />
                            </Form.Group>
                          </Col>
                          <Col md={6}>
                            <Form.Group className="mb-3">
                              <Form.Label>Hourly Rate (USD)</Form.Label>
                              <Form.Control
                                type="number"
                                name="hourlyRate"
                                value={profileData.hourlyRate}
                                onChange={handleProfileChange}
                                min="1"
                              />
                            </Form.Group>
                          </Col>
                        </Row>

                        <Form.Group className="mb-3">
                          <Form.Label>Skills</Form.Label>
                          <div className="d-flex mb-2">
                            <Form.Control
                              type="text"
                              value={newSkill}
                              onChange={(e) => setNewSkill(e.target.value)}
                              placeholder="Add a skill"
                              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                            />
                            <Button variant="outline-primary" onClick={addSkill} className="ms-2">
                              Add
                            </Button>
                          </div>
                          <div>
                            {profileData.skills.map((skill, index) => (
                              <Badge
                                key={index}
                                bg="primary"
                                className="me-2 mb-2"
                                style={{ cursor: 'pointer' }}
                                onClick={() => removeSkill(skill)}
                              >
                                {skill} ×
                              </Badge>
                            ))}
                          </div>
                        </Form.Group>

                        <Form.Group className="mb-3">
                          <Form.Label>Experience</Form.Label>
                          <Form.Control
                            as="textarea"
                            rows={3}
                            name="experience"
                            value={profileData.experience}
                            onChange={handleProfileChange}
                            placeholder="Describe your professional experience..."
                          />
                        </Form.Group>

                        <Form.Group className="mb-3">
                          <Form.Label>Education</Form.Label>
                          <Form.Control
                            as="textarea"
                            rows={2}
                            name="education"
                            value={profileData.education}
                            onChange={handleProfileChange}
                            placeholder="Your educational background..."
                          />
                        </Form.Group>

                        <Form.Group className="mb-3">
                          <Form.Label>Certifications</Form.Label>
                          <div className="d-flex mb-2">
                            <Form.Control
                              type="text"
                              value={newCertification}
                              onChange={(e) => setNewCertification(e.target.value)}
                              placeholder="Add a certification"
                              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addCertification())}
                            />
                            <Button variant="outline-primary" onClick={addCertification} className="ms-2">
                              Add
                            </Button>
                          </div>
                          <div>
                            {profileData.certifications.map((cert, index) => (
                              <Badge
                                key={index}
                                bg="success"
                                className="me-2 mb-2"
                                style={{ cursor: 'pointer' }}
                                onClick={() => removeCertification(cert)}
                              >
                                {cert} ×
                              </Badge>
                            ))}
                          </div>
                        </Form.Group>
                      </>
                    )}

                    {user?.role === 'client' && (
                      <>
                        <hr />
                        <h5>Company Information</h5>
                        
                        <Row>
                          <Col md={6}>
                            <Form.Group className="mb-3">
                              <Form.Label>Company Name</Form.Label>
                              <Form.Control
                                type="text"
                                name="companyName"
                                value={profileData.companyName}
                                onChange={handleProfileChange}
                              />
                            </Form.Group>
                          </Col>
                          <Col md={6}>
                            <Form.Group className="mb-3">
                              <Form.Label>Company Size</Form.Label>
                              <Form.Select
                                name="companySize"
                                value={profileData.companySize}
                                onChange={handleProfileChange}
                              >
                                <option value="">Select size</option>
                                <option value="1-10">1-10 employees</option>
                                <option value="11-50">11-50 employees</option>
                                <option value="51-200">51-200 employees</option>
                                <option value="201-500">201-500 employees</option>
                                <option value="500+">500+ employees</option>
                              </Form.Select>
                            </Form.Group>
                          </Col>
                        </Row>

                        <Form.Group className="mb-3">
                          <Form.Label>Industry</Form.Label>
                          <Form.Control
                            type="text"
                            name="industry"
                            value={profileData.industry}
                            onChange={handleProfileChange}
                            placeholder="e.g., Technology, Healthcare, Finance"
                          />
                        </Form.Group>
                      </>
                    )}

                    <Button type="submit" variant="primary" disabled={loading}>
                      {loading ? 'Updating...' : 'Update Profile'}
                    </Button>
                  </Form>
                </Card.Body>
              </Card>
            </Tab>

            <Tab eventKey="password" title="Change Password">
              <Card>
                <Card.Body>
                  <Form onSubmit={handlePasswordSubmit}>
                    <Form.Group className="mb-3">
                      <Form.Label>Current Password</Form.Label>
                      <Form.Control
                        type="password"
                        name="currentPassword"
                        value={passwordData.currentPassword}
                        onChange={handlePasswordChange}
                        required
                      />
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>New Password</Form.Label>
                      <Form.Control
                        type="password"
                        name="newPassword"
                        value={passwordData.newPassword}
                        onChange={handlePasswordChange}
                        minLength="6"
                        required
                      />
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>Confirm New Password</Form.Label>
                      <Form.Control
                        type="password"
                        name="confirmPassword"
                        value={passwordData.confirmPassword}
                        onChange={handlePasswordChange}
                        minLength="6"
                        required
                      />
                    </Form.Group>

                    <Button type="submit" variant="primary" disabled={loading}>
                      {loading ? 'Changing...' : 'Change Password'}
                    </Button>
                  </Form>
                </Card.Body>
              </Card>
            </Tab>
          </Tabs>
        </Col>
      </Row>
    </Container>
  );
};

export default Profile;
