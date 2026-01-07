import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { applyLoan, uploadDocuments } from '../services/api';
import { isLoggedIn } from '../services/userService';
import './Loans.css';

const Loans = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    bank: '',
    amount: '',
    course: '',
    college: '',
    income: '',
    message: ''
  });
  const [files, setFiles] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const banks = [
    { value: 'sbi', name: 'State Bank of India', rate: '8.5% - 10.5%', max: '₹20 Lakhs', fee: 'Nil' },
    { value: 'hdfc', name: 'HDFC Bank', rate: '9.0% - 11.0%', max: '₹25 Lakhs', fee: '₹1,000' },
    { value: 'icici', name: 'ICICI Bank', rate: '8.75% - 10.75%', max: '₹30 Lakhs', fee: '₹1,500' },
    { value: 'axis', name: 'Axis Bank', rate: '9.25% - 11.25%', max: '₹20 Lakhs', fee: '₹1,000' },
    { value: 'pnb', name: 'Punjab National Bank', rate: '8.5% - 10.0%', max: '₹15 Lakhs', fee: 'Nil' },
    { value: 'bob', name: 'Bank of Baroda', rate: '8.75% - 10.5%', max: '₹20 Lakhs', fee: '₹500' }
  ];

  useEffect(() => {
    // Check if user returned from login and restore form data
    if (isLoggedIn()) {
      const savedFormData = sessionStorage.getItem('loanFormData');
      if (savedFormData) {
        try {
          const parsedData = JSON.parse(savedFormData);
          setFormData(parsedData);
          sessionStorage.removeItem('loanFormData');
        } catch (error) {
          console.error('Error parsing loan form data:', error);
        }
      }
    }
  }, []);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Check if user is logged in
    if (!isLoggedIn()) {
      // Store the form data temporarily
      sessionStorage.setItem('redirectAfterLogin', '/loans');
      sessionStorage.setItem('loanFormData', JSON.stringify(formData));
      navigate('/login');
      return;
    }
    
    setSubmitting(true);
    setMessage('');

    try {
      // First submit loan application
      await applyLoan(formData);
      
      // Then upload documents
      const formDataObj = new FormData();
      formDataObj.append('name', formData.name);
      formDataObj.append('application', `LOAN-${Date.now()}`);
      
      // Map file names to backend expected names
      const fileMapping = {
        'admission_letter': 'file_12th',
        'mark_sheet': 'file_10th',
        'income_proof': 'file_income',
        'id_proof': 'file_id',
        'photo': 'file_photo',
        'co_applicant_id': 'file_caste'
      };
      
      Object.keys(files).forEach(key => {
        if (files[key]) {
          const backendKey = fileMapping[key] || key;
          formDataObj.append(backendKey, files[key]);
        }
      });

      await uploadDocuments(formDataObj);
      
      setMessage('Loan application submitted successfully! Your documents have been uploaded. We will contact you soon.');
      setFormData({
        name: '',
        email: '',
        phone: '',
        bank: '',
        amount: '',
        course: '',
        college: '',
        income: '',
        message: ''
      });
      setFiles({});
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
          <h1>Loan Assistance</h1>
          <p>Get financial support for your education through our trusted bank partners</p>
        </div>
      </section>

      <section className="content-section">
        <div className="container">
          <div className="card">
            <h2 className="section-title">Loan Process</h2>
            <div className="form-group">
              <h3>How to Apply for Education Loan:</h3>
              <ol style={{ marginLeft: '2rem', lineHeight: 2 }}>
                <li><strong>Research & Compare:</strong> Review different loan options and interest rates from our partner banks</li>
                <li><strong>Check Eligibility:</strong> Verify that you meet the eligibility criteria for the loan</li>
                <li><strong>Gather Documents:</strong> Collect all required documents (admission letter, mark sheets, income proof, etc.)</li>
                <li><strong>Fill Application:</strong> Complete the loan application form with accurate information</li>
                <li><strong>Upload Documents:</strong> Upload all required documents through the form below</li>
                <li><strong>Submit Application:</strong> Submit your application along with all documents to the bank</li>
                <li><strong>Verification:</strong> Bank will verify your documents and eligibility</li>
                <li><strong>Approval:</strong> Upon approval, the loan amount will be disbursed directly to your college</li>
                <li><strong>Repayment:</strong> Start repaying after course completion or as per the agreed terms</li>
              </ol>
            </div>
            <div className="form-group">
              <h3>Required Documents:</h3>
              <ul style={{ marginLeft: '2rem', lineHeight: 2 }}>
                <li>Admission letter from the college/university</li>
                <li>10th and 12th grade mark sheets</li>
                <li>Income proof of parent/guardian (salary slips, IT returns)</li>
                <li>Identity proof (Aadhar card, PAN card)</li>
                <li>Address proof (Aadhar card, utility bills)</li>
                <li>Passport size photographs</li>
                <li>Co-applicant documents (if applicable)</li>
                <li>Bank statements (last 6 months)</li>
              </ul>
            </div>
            <div className="form-group">
              <h3>Loan Features:</h3>
              <ul style={{ marginLeft: '2rem', lineHeight: 2 }}>
                <li>Coverage up to ₹20 lakhs for domestic courses</li>
                <li>Coverage up to ₹50 lakhs for international courses</li>
                <li>Low interest rates starting from 8.5%</li>
                <li>Flexible repayment options</li>
                <li>Moratorium period during course duration</li>
                <li>Tax benefits under Section 80E</li>
              </ul>
            </div>
          </div>

          <div className="card">
            <h2 className="section-title">Bank Partners</h2>
            <div className="item-grid">
              {banks.map((bank) => (
                <div key={bank.value} className="item-card">
                  <h3>{bank.name}</h3>
                  <p><strong>Interest Rate:</strong> {bank.rate}</p>
                  <p><strong>Max Loan Amount:</strong> {bank.max}</p>
                  <p><strong>Processing Fee:</strong> {bank.fee}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h2 className="section-title">Loan Application Form</h2>
            {message && (
              <div className={`message ${message.includes('successfully') ? 'success' : 'error'}`}>
                {message}
              </div>
            )}
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="loan-name">Full Name *</label>
                  <input
                    type="text"
                    id="loan-name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="loan-email">Email Address *</label>
                  <input
                    type="email"
                    id="loan-email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="loan-phone">Phone Number *</label>
                  <input
                    type="tel"
                    id="loan-phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="loan-bank">Preferred Bank *</label>
                  <select
                    id="loan-bank"
                    name="bank"
                    value={formData.bank}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Bank</option>
                    {banks.map((bank) => (
                      <option key={bank.value} value={bank.value}>{bank.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="loan-amount">Loan Amount Required (₹) *</label>
                  <input
                    type="number"
                    id="loan-amount"
                    name="amount"
                    value={formData.amount}
                    onChange={handleChange}
                    min="50000"
                    max="5000000"
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="loan-course">Course Name *</label>
                  <input
                    type="text"
                    id="loan-course"
                    name="course"
                    value={formData.course}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="loan-college">College/University Name *</label>
                  <input
                    type="text"
                    id="loan-college"
                    name="college"
                    value={formData.college}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="loan-income">Annual Family Income (₹) *</label>
                  <input
                    type="number"
                    id="loan-income"
                    name="income"
                    value={formData.income}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="loan-message">Additional Information</label>
                <textarea
                  id="loan-message"
                  name="message"
                  rows="4"
                  value={formData.message}
                  onChange={handleChange}
                ></textarea>
              </div>

              <h3 style={{ marginTop: '2rem', marginBottom: '1rem' }}>Upload Required Documents</h3>
              
              <div className="form-group">
                <label htmlFor="loan-admission">Admission Letter from College/University *</label>
                <input
                  type="file"
                  id="loan-admission"
                  name="admission_letter"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileChange}
                  required
                />
                <small>Accepted formats: PDF, JPG, PNG (Max size: 5MB)</small>
              </div>

              <div className="form-group">
                <label htmlFor="loan-mark-sheet">10th & 12th Grade Mark Sheets *</label>
                <input
                  type="file"
                  id="loan-mark-sheet"
                  name="mark_sheet"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileChange}
                  required
                />
                <small>Accepted formats: PDF, JPG, PNG (Max size: 5MB)</small>
              </div>

              <div className="form-group">
                <label htmlFor="loan-income-proof">Income Proof (Salary Slips / IT Returns) *</label>
                <input
                  type="file"
                  id="loan-income-proof"
                  name="income_proof"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileChange}
                  required
                />
                <small>Accepted formats: PDF, JPG, PNG (Max size: 5MB)</small>
              </div>

              <div className="form-group">
                <label htmlFor="loan-id-proof">Identity Proof (Aadhar Card / PAN Card) *</label>
                <input
                  type="file"
                  id="loan-id-proof"
                  name="id_proof"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileChange}
                  required
                />
                <small>Accepted formats: PDF, JPG, PNG (Max size: 5MB)</small>
              </div>

              <div className="form-group">
                <label htmlFor="loan-photo">Passport Size Photograph *</label>
                <input
                  type="file"
                  id="loan-photo"
                  name="photo"
                  accept=".jpg,.jpeg,.png"
                  onChange={handleFileChange}
                  required
                />
                <small>Accepted formats: JPG, PNG (Max size: 2MB)</small>
              </div>

              <div className="form-group">
                <label htmlFor="loan-co-applicant">Co-Applicant ID Proof (if applicable)</label>
                <input
                  type="file"
                  id="loan-co-applicant"
                  name="co_applicant_id"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileChange}
                />
                <small>Accepted formats: PDF, JPG, PNG (Max size: 5MB)</small>
              </div>

              <div className="text-center">
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Submit Application'}
                </button>
                <Link to="/enquiry" className="btn btn-success" style={{ marginLeft: '1rem' }}>General Enquiry</Link>
              </div>
            </form>
          </div>
        </div>
      </section>
    </>
  );
};

export default Loans;
