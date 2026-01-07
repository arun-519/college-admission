import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getScholarships, applyScholarship, uploadDocuments } from '../services/api';
import { isLoggedIn } from '../services/userService';
import './Scholarships.css';

const Scholarships = () => {
  const [scholarships, setScholarships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedScholarship, setSelectedScholarship] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    scholarship_id: '',
    application_number: ''
  });
  const [files, setFiles] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const formRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadScholarships();
  }, []);

  useEffect(() => {
    // Check if user returned from login and restore selected scholarship
    const selectedScholarshipId = sessionStorage.getItem('selectedScholarshipId');
    if (selectedScholarshipId && isLoggedIn() && scholarships.length > 0) {
      const scholarship = scholarships.find(s => s.id === parseInt(selectedScholarshipId));
      if (scholarship) {
        setSelectedScholarship(scholarship);
        setFormData(prev => ({
          ...prev,
          scholarship_id: scholarship.id
        }));
        // Clear the stored ID
        sessionStorage.removeItem('selectedScholarshipId');
        // Scroll to form after a short delay
        setTimeout(() => {
          if (formRef.current) {
            formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 500);
      }
    }
  }, [scholarships]);

  const loadScholarships = async () => {
    try {
      setLoading(true);
      const response = await getScholarships();
      setScholarships(response.data);
    } catch (error) {
      console.error('Error loading scholarships:', error);
      // Fallback to default data
      setScholarships([
        {
          id: 1,
          name: 'Merit-Based Scholarship',
          amount: 'Up to ₹50,000 per year',
          eligibility: 'Minimum 90% in 12th grade',
          deadline: 'March 31, 2024',
          description: 'Rewards academic excellence with financial support for deserving students.'
        },
        {
          id: 2,
          name: 'Need-Based Scholarship',
          amount: 'Up to ₹75,000 per year',
          eligibility: 'Family income below ₹5 lakhs',
          deadline: 'April 15, 2024',
          description: 'Supports students from economically disadvantaged backgrounds.'
        },
        {
          id: 3,
          name: 'Sports Scholarship',
          amount: 'Up to ₹30,000 per year',
          eligibility: 'State/National level sports achievements',
          deadline: 'May 1, 2024',
          description: 'Encourages talented athletes to pursue higher education.'
        },
        {
          id: 4,
          name: 'Minority Scholarship',
          amount: 'Up to ₹60,000 per year',
          eligibility: 'Students from minority communities',
          deadline: 'April 30, 2024',
          description: 'Promotes education among minority communities.'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFileChange = (e) => {
    setFiles({
      ...files,
      [e.target.name]: e.target.files[0]
    });
  };

  const handleApply = (scholarship) => {
    // Check if user is logged in
    if (!isLoggedIn()) {
      // Store the intended scholarship data
      sessionStorage.setItem('redirectAfterLogin', '/scholarships');
      sessionStorage.setItem('selectedScholarshipId', scholarship.id);
      navigate('/login');
      return;
    }

    setSelectedScholarship(scholarship);
    setFormData({
      ...formData,
      scholarship_id: scholarship.id
    });
    setMessage('');

    // Smooth scroll to the application form so the user sees it
    if (formRef.current) {
      formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage('');

    try {
      // First submit scholarship application
      const applicationData = {
        ...formData,
        scholarship_id: selectedScholarship.id,
        scholarship_name: selectedScholarship.name
      };
      
      await applyScholarship(applicationData);
      
      // Then upload documents
      const formDataObj = new FormData();
      formDataObj.append('name', formData.name);
      formDataObj.append('application', formData.application_number);
      
      // Map file names
      const fileMapping = {
        'mark_sheet': 'file_10th',
        'income_cert': 'file_income',
        'id_proof': 'file_id',
        'photo': 'file_photo',
        'admission_letter': 'file_12th'
      };
      
      Object.keys(files).forEach(key => {
        if (files[key]) {
          const backendKey = fileMapping[key] || key;
          formDataObj.append(backendKey, files[key]);
        }
      });

      await uploadDocuments(formDataObj);
      
      setMessage('Scholarship application submitted successfully! Your documents have been uploaded.');
      setFormData({
        name: '',
        email: '',
        phone: '',
        scholarship_id: '',
        application_number: ''
      });
      setFiles({});
      setSelectedScholarship(null);
    } catch (error) {
      const errorMessage = error.response?.data?.detail || error.message || 'Error submitting application. Please try again.';
      setMessage(`Error: ${errorMessage}`);
      console.error('Error:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section className="page-header">
        <div className="container">
          <h1>Scholarships</h1>
          <p>Discover financial aid opportunities for your education</p>
        </div>
      </section>

      <section className="content-section">
        <div className="container">
          <div className="card">
            <h2 className="section-title">Available Scholarships</h2>
            {loading ? (
              <p>Loading scholarships...</p>
            ) : (
              <div className="item-grid">
                {scholarships.map((scholarship) => (
                  <div key={scholarship.id} className="item-card">
                    <h3>{scholarship.name}</h3>
                    <p><strong>Amount:</strong> {scholarship.amount}</p>
                    <p><strong>Eligibility:</strong> {scholarship.eligibility}</p>
                    <p><strong>Application Deadline:</strong> {scholarship.deadline}</p>
                    <p>{scholarship.description}</p>
                    <button 
                      className="btn btn-primary" 
                      onClick={() => handleApply(scholarship)}
                      style={{ marginTop: '1rem', width: '100%' }}
                    >
                      Apply Now
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <h2 className="section-title">Eligibility Criteria</h2>
            <div className="form-group">
              <h3>General Eligibility Requirements:</h3>
              <ul style={{ marginLeft: '2rem', lineHeight: 2 }}>
                <li>Must be an Indian citizen</li>
                <li>Must have completed 12th grade or equivalent</li>
                <li>Must be enrolled or seeking admission in a recognized college/university</li>
                <li>Must meet the specific criteria for each scholarship type</li>
                <li>Must submit all required documents before the deadline</li>
              </ul>
            </div>
            <div className="form-group">
              <h3>Required Documents:</h3>
              <ul style={{ marginLeft: '2rem', lineHeight: 2 }}>
                <li>12th grade mark sheet</li>
                <li>Income certificate (for need-based scholarships)</li>
                <li>Identity proof (Aadhar card)</li>
                <li>Admission letter or enrollment proof</li>
                <li>Bank account details</li>
                <li>Passport size photographs</li>
              </ul>
            </div>
          </div>

          {selectedScholarship && (
            <div className="card" ref={formRef}>
              <h2 className="section-title">Scholarship Application Form - {selectedScholarship.name}</h2>
              {message && (
                <div className={`message ${message.includes('successfully') ? 'success' : 'error'}`}>
                  {message}
                </div>
              )}
              <form onSubmit={handleSubmit}>
                <div className="form-grid">
                  <div className="form-group">
                    <label htmlFor="sch-name">Full Name *</label>
                    <input
                      type="text"
                      id="sch-name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="sch-email">Email Address *</label>
                    <input
                      type="email"
                      id="sch-email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="sch-phone">Phone Number *</label>
                    <input
                      type="tel"
                      id="sch-phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="sch-app">Application Number *</label>
                    <input
                      type="text"
                      id="sch-app"
                      name="application_number"
                      value={formData.application_number}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <h3 style={{ marginTop: '2rem', marginBottom: '1rem' }}>Upload Required Documents</h3>
                
                <div className="form-group">
                  <label htmlFor="sch-mark-sheet">12th Grade Mark Sheet *</label>
                  <input
                    type="file"
                    id="sch-mark-sheet"
                    name="mark_sheet"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleFileChange}
                    required
                  />
                  <small>Accepted formats: PDF, JPG, PNG (Max size: 5MB)</small>
                </div>

                <div className="form-group">
                  <label htmlFor="sch-income">Income Certificate *</label>
                  <input
                    type="file"
                    id="sch-income"
                    name="income_cert"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleFileChange}
                    required
                  />
                  <small>Accepted formats: PDF, JPG, PNG (Max size: 5MB)</small>
                </div>

                <div className="form-group">
                  <label htmlFor="sch-id">Identity Proof (Aadhar Card) *</label>
                  <input
                    type="file"
                    id="sch-id"
                    name="id_proof"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleFileChange}
                    required
                  />
                  <small>Accepted formats: PDF, JPG, PNG (Max size: 5MB)</small>
                </div>

                <div className="form-group">
                  <label htmlFor="sch-admission">Admission Letter / Enrollment Proof *</label>
                  <input
                    type="file"
                    id="sch-admission"
                    name="admission_letter"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleFileChange}
                    required
                  />
                  <small>Accepted formats: PDF, JPG, PNG (Max size: 5MB)</small>
                </div>

                <div className="form-group">
                  <label htmlFor="sch-photo">Passport Size Photograph *</label>
                  <input
                    type="file"
                    id="sch-photo"
                    name="photo"
                    accept=".jpg,.jpeg,.png"
                    onChange={handleFileChange}
                    required
                  />
                  <small>Accepted formats: JPG, PNG (Max size: 2MB)</small>
                </div>

                <div className="text-center">
                  <button type="submit" className="btn btn-primary" disabled={submitting}>
                    {submitting ? 'Submitting...' : 'Submit Application'}
                  </button>
                  <button 
                    type="button" 
                    className="btn btn-secondary" 
                    onClick={() => {
                      setSelectedScholarship(null);
                      setFormData({
                        name: '',
                        email: '',
                        phone: '',
                        scholarship_id: '',
                        application_number: ''
                      });
                      setFiles({});
                      setMessage('');
                    }}
                    style={{ marginLeft: '1rem' }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="card">
            <h2 className="section-title">Application Process</h2>
            <div className="form-group">
              <ol style={{ marginLeft: '2rem', lineHeight: 2 }}>
                <li><strong>Step 1:</strong> Browse available scholarships and check eligibility</li>
                <li><strong>Step 2:</strong> Click "Apply Now" on the scholarship you want to apply for</li>
                <li><strong>Step 3:</strong> Fill out the scholarship application form with your details</li>
                <li><strong>Step 4:</strong> Upload all required documents (mark sheet, income certificate, ID proof, etc.)</li>
                <li><strong>Step 5:</strong> Submit the application before the deadline</li>
                <li><strong>Step 6:</strong> Wait for review and approval</li>
                <li><strong>Step 7:</strong> Receive scholarship confirmation via email</li>
              </ol>
            </div>
            {!selectedScholarship && (
              <div className="text-center mt-3">
                <Link to="/enquiry" className="btn btn-success">General Enquiry</Link>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
};

export default Scholarships;
