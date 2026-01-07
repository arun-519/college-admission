import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { uploadDocuments } from '../services/api';
import { isLoggedIn } from '../services/userService';
import { initiatePayment, processPayment } from '../services/paymentService';
import './GetCollege.css';

const GetCollege = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [selectedCollege, setSelectedCollege] = useState(null);
  
  // Generate 10 alphanumeric application number
  const generateApplicationNumber = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 10; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  useEffect(() => {
    // Check if user is logged in, if not redirect to login
    if (!isLoggedIn()) {
      // Store the college data if available
      if (location.state?.college) {
        sessionStorage.setItem('collegeData', JSON.stringify(location.state.college));
      }
      sessionStorage.setItem('redirectAfterLogin', '/get-college');
      navigate('/login');
      return;
    }
    
    // Get college from location state or sessionStorage
    if (location.state?.college) {
      setSelectedCollege(location.state.college);
    } else {
      // Try to restore from sessionStorage if coming from login
      const collegeData = sessionStorage.getItem('collegeData');
      if (collegeData) {
        try {
          const college = JSON.parse(collegeData);
          setSelectedCollege(college);
          sessionStorage.removeItem('collegeData');
        } catch (error) {
          console.error('Error parsing college data:', error);
        }
      }
    }

    // Generate application number when component loads
    if (!applicationNumber) {
      setApplicationNumber(generateApplicationNumber());
    }
  }, [location]);

  const [docFormData, setDocFormData] = useState({
    name: ''
  });
  const [applicationNumber, setApplicationNumber] = useState('');
  const [files, setFiles] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  
  // Payment states
  const [paymentAmount, setPaymentAmount] = useState(5000); // Default admission fee
  const [processingPayment, setProcessingPayment] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [paymentDetails, setPaymentDetails] = useState(null);

  const handleDocChange = (e) => {
    setDocFormData({
      ...docFormData,
      [e.target.name]: e.target.value
    });
  };

  const handleFileChange = (e) => {
    setFiles({
      ...files,
      [e.target.name]: e.target.files[0]
    });
  };

  const handleDocumentSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage('');

    try {
      const formData = new FormData();
      formData.append('name', docFormData.name);
      formData.append('application', applicationNumber || generateApplicationNumber());
      
      // Map frontend file names to backend expected names
      const fileMapping = {
        '10th': 'file_10th',
        '12th': 'file_12th',
        'id': 'file_id',
        'photo': 'file_photo',
        'caste': 'file_caste',
        'income': 'file_income'
      };
      
      Object.keys(files).forEach(key => {
        if (files[key]) {
          const backendKey = fileMapping[key] || key;
          formData.append(backendKey, files[key]);
        }
      });

      const response = await uploadDocuments(formData);
      setMessage(`Documents uploaded successfully! Your application number is: ${applicationNumber || generateApplicationNumber()}. Your application is under review.`);
      setDocFormData({ name: '' });
      setFiles({});
      // Generate new application number for next submission
      setApplicationNumber(generateApplicationNumber());
    } catch (error) {
      const errorMessage = error.response?.data?.detail || error.message || 'Error uploading documents. Please try again.';
      setMessage(`Error: ${errorMessage}`);
      console.error('Upload error:', error);
      if (error.response) {
        console.error('Response data:', error.response.data);
        console.error('Response status:', error.response.status);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleOfferCheck = (e) => {
    e.preventDefault();
    setMessage('Your offer letter is ready! Please check your email or student portal.');
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    
    if (!selectedCollege) {
      setPaymentStatus({ type: 'error', message: 'Please select a college first' });
      return;
    }

    setProcessingPayment(true);
    setPaymentStatus(null);

    try {
      // Initiate payment
      const orderData = await initiatePayment(
        paymentAmount,
        selectedCollege.name,
        applicationNumber || generateApplicationNumber()
      );

      // Process payment (mock implementation)
      const paymentResult = await processPayment({
        orderId: orderData.orderId,
        amount: orderData.amount,
        collegeName: selectedCollege.name
      });

      if (paymentResult.status === 'success') {
        setPaymentStatus({
          type: 'success',
          message: `Payment successful! Transaction ID: ${paymentResult.transactionId}`,
          details: paymentResult
        });
        setPaymentDetails(paymentResult);
      } else {
        setPaymentStatus({
          type: 'error',
          message: 'Payment failed. Please try again.'
        });
      }
    } catch (error) {
      console.error('Payment error:', error);
      setPaymentStatus({
        type: 'error',
        message: error.message || 'Payment processing failed. Please try again.'
      });
    } finally {
      setProcessingPayment(false);
    }
  };

  return (
    <>
      <section className="page-header">
        <div className="container">
          <h1>Get Your College</h1>
          <p>Complete your admission process and secure your seat</p>
          {selectedCollege && (
            <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'rgba(255, 255, 255, 0.2)', borderRadius: '12px' }}>
              <p style={{ margin: 0, fontSize: '1.125rem', fontWeight: 600 }}>
                Applying for: <strong>{selectedCollege.name}</strong>
              </p>
              <p style={{ margin: '0.5rem 0 0 0', opacity: 0.9 }}>
                Course: {selectedCollege.course} | District: {selectedCollege.district} | State: {selectedCollege.state}
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="content-section">
        <div className="container">
          <div className="card">
            <h2 className="section-title">Admission Process</h2>
            <div className="form-group">
              <h3>Step-by-Step Admission Guide:</h3>
              <ol style={{ marginLeft: '2rem', lineHeight: 2 }}>
                <li><strong>Registration:</strong> Create an account on our portal and complete your profile</li>
                <li><strong>College Selection:</strong> Browse and select your preferred colleges and courses</li>
                <li><strong>Eligibility Check:</strong> Verify that you meet the eligibility criteria for your chosen course</li>
                <li><strong>Application Form:</strong> Fill out the admission application form with accurate details</li>
                <li><strong>Document Upload:</strong> Upload all required documents (mark sheets, certificates, ID proof, etc.)</li>
                <li><strong>Application Fee:</strong> Pay the application fee online through secure payment gateway</li>
                <li><strong>Application Review:</strong> Our team reviews your application and documents</li>
                <li><strong>Entrance Exam:</strong> Appear for entrance exam if required (some colleges may have direct admission)</li>
                <li><strong>Interview:</strong> Attend personal interview if scheduled by the college</li>
                <li><strong>Offer Letter:</strong> Receive your admission offer letter upon selection</li>
                <li><strong>Fee Payment:</strong> Pay the admission fee to confirm your seat</li>
                <li><strong>Enrollment:</strong> Complete the enrollment process and join your college</li>
              </ol>
            </div>
          </div>

          <div className="card">
            <h2 className="section-title">Document Upload</h2>
            {message && (
              <div className={`message ${message.includes('successfully') ? 'success' : 'error'}`}>
                {message}
              </div>
            )}
            <form onSubmit={handleDocumentSubmit}>
              <div className="form-group">
                <label htmlFor="doc-name">Full Name *</label>
                <input
                  type="text"
                  id="doc-name"
                  name="name"
                  value={docFormData.name}
                  onChange={handleDocChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="doc-application">Application Number</label>
                <input
                  type="text"
                  id="doc-application"
                  name="application"
                  value={applicationNumber}
                  readOnly
                  style={{ 
                    background: 'var(--bg-tertiary)', 
                    cursor: 'not-allowed',
                    fontWeight: 600,
                    letterSpacing: '0.1em'
                  }}
                />
                <small>This application number is auto-generated and unique to your application.</small>
              </div>
              <div className="form-group">
                <label htmlFor="doc-10th">10th Grade Mark Sheet *</label>
                <input
                  type="file"
                  id="doc-10th"
                  name="10th"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileChange}
                  required
                />
                <small>Accepted formats: PDF, JPG, PNG (Max size: 5MB)</small>
              </div>
              <div className="form-group">
                <label htmlFor="doc-12th">12th Grade Mark Sheet *</label>
                <input
                  type="file"
                  id="doc-12th"
                  name="12th"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileChange}
                  required
                />
                <small>Accepted formats: PDF, JPG, PNG (Max size: 5MB)</small>
              </div>
              <div className="form-group">
                <label htmlFor="doc-id">Identity Proof (Aadhar/PAN) *</label>
                <input
                  type="file"
                  id="doc-id"
                  name="id"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileChange}
                  required
                />
                <small>Accepted formats: PDF, JPG, PNG (Max size: 5MB)</small>
              </div>
              <div className="form-group">
                <label htmlFor="doc-photo">Passport Size Photograph *</label>
                <input
                  type="file"
                  id="doc-photo"
                  name="photo"
                  accept=".jpg,.jpeg,.png"
                  onChange={handleFileChange}
                  required
                />
                <small>Accepted formats: JPG, PNG (Max size: 2MB)</small>
              </div>
              <div className="form-group">
                <label htmlFor="doc-caste">Caste Certificate (if applicable)</label>
                <input
                  type="file"
                  id="doc-caste"
                  name="caste"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileChange}
                />
                <small>Accepted formats: PDF, JPG, PNG (Max size: 5MB)</small>
              </div>
              <div className="form-group">
                <label htmlFor="doc-income">Income Certificate (if applicable)</label>
                <input
                  type="file"
                  id="doc-income"
                  name="income"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileChange}
                />
                <small>Accepted formats: PDF, JPG, PNG (Max size: 5MB)</small>
              </div>
              <div className="text-center">
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Uploading...' : 'Upload Documents'}
                </button>
              </div>
            </form>
          </div>

          {/* Payment Gateway Section */}
          {selectedCollege && (
            <div className="card">
              <h2 className="section-title">Pay Admission Fee</h2>
              {paymentStatus && (
                <div className={`message ${paymentStatus.type === 'success' ? 'success' : 'error'}`}>
                  {paymentStatus.message}
                  {paymentStatus.details && (
                    <div style={{ marginTop: '1rem', fontSize: '0.875rem', opacity: 0.9 }}>
                      <p><strong>Order ID:</strong> {paymentStatus.details.orderId}</p>
                      <p><strong>Amount:</strong> ₹{paymentStatus.details.amount / 100}</p>
                      <p><strong>Date:</strong> {new Date(paymentStatus.details.timestamp).toLocaleString()}</p>
                    </div>
                  )}
                </div>
              )}
              <div className="form-group">
                <p style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>
                  Complete your admission by paying the application fee. This fee is required to process your application.
                </p>
                <div style={{ 
                  background: 'var(--bg-gradient-soft)', 
                  padding: '1.5rem', 
                  borderRadius: '12px',
                  marginBottom: '1.5rem'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontWeight: 600 }}>College:</span>
                    <span>{selectedCollege.name}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontWeight: 600 }}>Course:</span>
                    <span>{selectedCollege.course}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1rem', borderTop: '2px solid var(--border-light)' }}>
                    <span style={{ fontWeight: 700, fontSize: '1.125rem' }}>Admission Fee:</span>
                    <span style={{ fontWeight: 700, fontSize: '1.25rem', color: 'var(--primary-color)' }}>₹{paymentAmount.toLocaleString()}</span>
                  </div>
                </div>
              </div>
              <form onSubmit={handlePayment}>
                <div className="form-group">
                  <label htmlFor="payment-amount">Admission Fee Amount (₹) *</label>
                  <input
                    type="number"
                    id="payment-amount"
                    min="1000"
                    step="100"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(parseInt(e.target.value) || 0)}
                    required
                    disabled={processingPayment || paymentStatus?.type === 'success'}
                    style={{ fontSize: '1.125rem', fontWeight: 600 }}
                  />
                  <small>Minimum amount: ₹1,000</small>
                </div>
                <div className="form-group">
                  <h3 style={{ marginBottom: '1rem', fontSize: '1rem', color: 'var(--text-secondary)' }}>
                    Payment Methods:
                  </h3>
                  <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', 
                    gap: '1rem',
                    marginBottom: '1.5rem'
                  }}>
                    <div style={{ 
                      padding: '1rem', 
                      border: '2px solid var(--border-light)', 
                      borderRadius: '8px',
                      textAlign: 'center',
                      background: 'var(--white)'
                    }}>
                      <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>💳</div>
                      <div style={{ fontWeight: 600 }}>Credit/Debit Card</div>
                    </div>
                    <div style={{ 
                      padding: '1rem', 
                      border: '2px solid var(--border-light)', 
                      borderRadius: '8px',
                      textAlign: 'center',
                      background: 'var(--white)'
                    }}>
                      <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🏦</div>
                      <div style={{ fontWeight: 600 }}>Net Banking</div>
                    </div>
                    <div style={{ 
                      padding: '1rem', 
                      border: '2px solid var(--border-light)', 
                      borderRadius: '8px',
                      textAlign: 'center',
                      background: 'var(--white)'
                    }}>
                      <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📱</div>
                      <div style={{ fontWeight: 600 }}>UPI</div>
                    </div>
                    <div style={{ 
                      padding: '1rem', 
                      border: '2px solid var(--border-light)', 
                      borderRadius: '8px',
                      textAlign: 'center',
                      background: 'var(--white)'
                    }}>
                      <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>💼</div>
                      <div style={{ fontWeight: 600 }}>Wallet</div>
                    </div>
                  </div>
                </div>
                <div className="text-center">
                  <button 
                    type="submit" 
                    className="btn btn-primary" 
                    disabled={processingPayment || paymentStatus?.type === 'success'}
                    style={{ 
                      minWidth: '200px',
                      fontSize: '1.125rem',
                      padding: '1rem 2rem'
                    }}
                  >
                    {processingPayment ? (
                      <>Processing Payment...</>
                    ) : paymentStatus?.type === 'success' ? (
                      <>Payment Successful ✓</>
                    ) : (
                      <>Pay ₹{paymentAmount.toLocaleString()}</>
                    )}
                  </button>
                </div>
                {paymentStatus?.type === 'success' && (
                  <div style={{ 
                    marginTop: '1.5rem', 
                    padding: '1rem', 
                    background: 'var(--bg-gradient-soft)', 
                    borderRadius: '8px',
                    textAlign: 'center'
                  }}>
                    <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                      Your payment has been processed successfully. You will receive a confirmation email shortly.
                    </p>
                  </div>
                )}
              </form>
            </div>
          )}

          <div className="card">
            <h2 className="section-title">Offer Letter</h2>
            <div className="form-group">
              <p>Once your application is reviewed and accepted, you will receive an offer letter from the college. The offer letter will contain:</p>
              <ul style={{ marginLeft: '2rem', lineHeight: 2, marginTop: '1rem' }}>
                <li>College name and course details</li>
                <li>Admission confirmation</li>
                <li>Fee structure and payment schedule</li>
                <li>Important dates and deadlines</li>
                <li>Required documents for enrollment</li>
                <li>Contact information for queries</li>
              </ul>
            </div>
            <div className="form-group">
              <h3>Check Your Offer Letter Status:</h3>
              <form onSubmit={handleOfferCheck} style={{ maxWidth: '500px' }}>
                <div className="form-group">
                  <label htmlFor="offer-application">Application Number *</label>
                  <input type="text" id="offer-application" name="application" required />
                </div>
                <div className="form-group">
                  <label htmlFor="offer-dob">Date of Birth *</label>
                  <input type="date" id="offer-dob" name="dob" required />
                </div>
                <button type="submit" className="btn btn-primary">Check Status</button>
              </form>
            </div>
            <div className="text-center mt-3">
              <Link to="/enquiry" className="btn btn-success">Submit Enquiry</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default GetCollege;

