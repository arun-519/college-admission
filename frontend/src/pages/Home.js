import React from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import './Home.css';

const Home = () => {
  return (
    <>
      <section className="hero">
        <div className="hero-background-image">
          <img 
            src="https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1920&h=1080&fit=crop" 
            alt="College campus"
            className="hero-bg-img"
          />
          <div className="hero-overlay"></div>
        </div>
        <div className="container">
          <div className="hero-content">
            <h1 className="hero-title">
              Getting your Dream College has never been easier
            </h1>
            <p className="hero-description">
              Our students have 10x higher chances of getting into top colleges with expert guidance and AI-powered tools
            </p>
            <div className="hero-buttons">
              <Link to="/courses" className="btn btn-primary btn-hero">
                Explore Colleges
              </Link>
              <Link to="/scholarships" className="btn btn-secondary btn-hero">
                Find Scholarships
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-number">4.96</div>
              <div className="stat-label">Google Rating</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">98.20%</div>
              <div className="stat-label">got into their dream college</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">5000+</div>
              <div className="stat-label">students guided</div>
            </div>
          </div>
        </div>
      </section>

      <section className="features">
        <div className="container">
          <h2 className="section-title">Smarter Guidance, Proven Results</h2>
          <p className="section-subtitle">We've got your back through every step of your college admission journey, ensuring your success.</p>
          <div className="feature-grid">
            <div className="feature-card">
              <div className="feature-icon">🎓</div>
              <h3>Data-Driven Insights</h3>
              <p>AI analyzes successful applications to craft your personalized admission strategy.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🎯</div>
              <h3>Algorithmic College Matching</h3>
              <p>Advanced algorithms match you with colleges that fit your profile and goals.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">👨‍🏫</div>
              <h3>Expert Guidance</h3>
              <p>Get advice from counselors who've successfully guided students to top colleges.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h3>All-in-One Application Hub</h3>
              <p>Effortlessly oversee your entire admission process with our easy-to-use dashboard.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🚀</div>
              <h3>Strategic Profile Building</h3>
              <p>Build a strong profile that stands out to admission committees.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">✅</div>
              <h3>Unbiased, Student-First Guidance</h3>
              <p>No partner colleges—just honest, data-backed advice tailored to you.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="testimonials">
        <div className="container">
          <h2 className="section-title">Real Stories, Real Success</h2>
          <p className="section-subtitle">Hear from our students how we helped transform their college admission journey.</p>
          <div className="testimonials-grid">
            <div className="testimonial-card">
              <div className="testimonial-content">
                <p>"The team was incredibly supportive throughout the entire process. The resources were top-notch, and my dedicated advisor was available 24/7. I highly recommend this platform."</p>
              </div>
              <div className="testimonial-author">
                <div className="author-avatar">R</div>
                <div className="author-info">
                  <div className="author-name">Rahul Sharma</div>
                  <div className="author-course">Engineering Student</div>
                </div>
              </div>
            </div>
            <div className="testimonial-card">
              <div className="testimonial-content">
                <p>"From helping me craft my applications to selecting the right college, my counselor made the entire admission process much smoother. I received offers from six colleges!"</p>
              </div>
              <div className="testimonial-author">
                <div className="author-avatar">P</div>
                <div className="author-info">
                  <div className="author-name">Priya Patel</div>
                  <div className="author-course">Medical Student</div>
                </div>
              </div>
            </div>
            <div className="testimonial-card">
              <div className="testimonial-content">
                <p>"This platform turned my dream of studying at a top college into reality. The team was both considerate and professional, taking my profile and needs into account."</p>
              </div>
              <div className="testimonial-author">
                <div className="author-avatar">A</div>
                <div className="author-info">
                  <div className="author-name">Amit Kumar</div>
                  <div className="author-course">Business Student</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Home;

