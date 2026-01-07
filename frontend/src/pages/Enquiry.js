import React, { useState } from 'react';
import { createEnquiry } from '../services/api';
import './Enquiry.css';

const Enquiry = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    state: '',
    course: '',
    type: '',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage('');

    try {
      await createEnquiry(formData);
      setMessage('Your enquiry has been submitted successfully! We will contact you within 24 hours.');
      setFormData({
        name: '', email: '', phone: '', state: '', course: '', type: '', message: ''
      });
    } catch (error) {
      setMessage('Error submitting enquiry. Please try again.');
      console.error('Error:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section className="page-header">
        <div className="container">
          <h1>Enquiry Form</h1>
          <p>Have questions? We're here to help!</p>
        </div>
      </section>

      <section className="content-section">
        <div className="container">
          <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
            <h2 className="section-title">Submit Your Enquiry</h2>
            {message && (
              <div className={`message ${message.includes('successfully') ? 'success' : 'error'}`}>
                {message}
              </div>
            )}
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="enquiry-name">Full Name *</label>
                  <input
                    type="text"
                    id="enquiry-name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="enquiry-email">Email Address *</label>
                  <input
                    type="email"
                    id="enquiry-email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="enquiry-phone">Phone Number *</label>
                  <input
                    type="tel"
                    id="enquiry-phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="enquiry-state">State *</label>
                  <select
                    id="enquiry-state"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select State</option>
                    <option value="maharashtra">Maharashtra</option>
                    <option value="karnataka">Karnataka</option>
                    <option value="tamil-nadu">Tamil Nadu</option>
                    <option value="delhi">Delhi</option>
                    <option value="gujarat">Gujarat</option>
                    <option value="rajasthan">Rajasthan</option>
                    <option value="west-bengal">West Bengal</option>
                    <option value="kerala">Kerala</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="enquiry-course">Course Interest *</label>
                  <select
                    id="enquiry-course"
                    name="course"
                    value={formData.course}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Course</option>
                    <option value="engineering">Engineering</option>
                    <option value="medical">Medical</option>
                    <option value="business">Business Administration</option>
                    <option value="arts">Arts & Humanities</option>
                    <option value="science">Science</option>
                    <option value="law">Law</option>
                    <option value="pharmacy">Pharmacy</option>
                    <option value="architecture">Architecture</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="enquiry-type">Enquiry Type *</label>
                  <select
                    id="enquiry-type"
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Type</option>
                    <option value="admission">Admission</option>
                    <option value="scholarship">Scholarship</option>
                    <option value="loan">Loan</option>
                    <option value="general">General Information</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="enquiry-message">Your Message *</label>
                <textarea
                  id="enquiry-message"
                  name="message"
                  rows="6"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  placeholder="Please provide details about your enquiry..."
                ></textarea>
              </div>
              <div className="form-group">
                <label>
                  <input type="checkbox" required />
                  I agree to the terms and conditions and privacy policy *
                </label>
              </div>
              <div className="text-center">
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Submit Enquiry'}
                </button>
                <button type="reset" className="btn btn-outline" style={{ marginLeft: '1rem' }}>
                  Reset Form
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </>
  );
};

export default Enquiry;

