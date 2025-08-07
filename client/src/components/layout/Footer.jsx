import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { FaFacebook, FaTwitter, FaLinkedin, FaInstagram, FaHeart } from 'react-icons/fa';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer bg-dark text-light py-5 mt-5">
      <Container>
        <Row>
          <Col md={4} className="mb-4">
            <h5 className="footer-heading">SB Works</h5>
            <p className="footer-description">
              The premier freelancing platform connecting talented professionals 
              with clients worldwide. Build your career or find the perfect 
              freelancer for your next project.
            </p>
            <div className="social-links">
              <a href="#" className="social-link"><FaFacebook /></a>
              <a href="#" className="social-link"><FaTwitter /></a>
              <a href="#" className="social-link"><FaLinkedin /></a>
              <a href="#" className="social-link"><FaInstagram /></a>
            </div>
          </Col>
          
          <Col md={2} className="mb-4">
            <h6 className="footer-heading">For Clients</h6>
            <ul className="footer-links">
              <li><a href="/projects">Browse Projects</a></li>
              <li><a href="/post-project">Post a Project</a></li>
              <li><a href="/freelancers">Find Talent</a></li>
              <li><a href="/how-it-works">How It Works</a></li>
            </ul>
          </Col>
          
          <Col md={2} className="mb-4">
            <h6 className="footer-heading">For Freelancers</h6>
            <ul className="footer-links">
              <li><a href="/projects">Find Work</a></li>
              <li><a href="/register">Join as Freelancer</a></li>
              <li><a href="/success-stories">Success Stories</a></li>
              <li><a href="/resources">Resources</a></li>
            </ul>
          </Col>
          
          <Col md={2} className="mb-4">
            <h6 className="footer-heading">Company</h6>
            <ul className="footer-links">
              <li><a href="/about">About Us</a></li>
              <li><a href="/careers">Careers</a></li>
              <li><a href="/press">Press</a></li>
              <li><a href="/contact">Contact</a></li>
            </ul>
          </Col>
          
          <Col md={2} className="mb-4">
            <h6 className="footer-heading">Support</h6>
            <ul className="footer-links">
              <li><a href="/help">Help Center</a></li>
              <li><a href="/safety">Trust & Safety</a></li>
              <li><a href="/terms">Terms of Service</a></li>
              <li><a href="/privacy">Privacy Policy</a></li>
            </ul>
          </Col>
        </Row>
        
        <hr className="footer-divider" />
        
        <Row className="align-items-center">
          <Col md={6}>
            <p className="footer-copyright mb-0">
              © 2024 SB Works. All rights reserved.
            </p>
          </Col>
          <Col md={6} className="text-md-end">
            <p className="footer-love mb-0">
              Made with <FaHeart className="text-danger" /> for freelancers worldwide
            </p>
          </Col>
        </Row>
      </Container>
    </footer>
  );
};

export default Footer;
