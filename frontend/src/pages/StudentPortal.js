import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../services/api';
import './StudentPortal.css';

const StudentPortal = () => {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [message, setMessage] = useState('');

  useEffect(() => {
    // Check if user is already logged in from localStorage
    const loggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const userType = localStorage.getItem('userType');
    
    if (loggedIn && userType === 'student') {
      setIsLoggedIn(true);
    } else if (loggedIn && userType === 'admin') {
      // Redirect admin to admin page
      navigate('/admin');
    }
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage('');
    
    // Check credentials
    if (loginData.email === 'student@example.com' && loginData.password === 'student123') {
      localStorage.setItem('userType', 'student');
      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('userEmail', loginData.email);
      setIsLoggedIn(true);
      setMessage('Login successful! Welcome to your dashboard.');
    } else {
      setMessage('Invalid credentials. Please use: student@example.com / student123');
    }
  };

  if (!isLoggedIn) {
    return (
      <>
        <section className="page-header">
          <div className="container">
            <h1>Student Portal</h1>
            <p>Access your applications, documents, and admission status</p>
          </div>
        </section>

        <section className="content-section">
          <div className="container">
            <div className="card" style={{ maxWidth: '500px', margin: '0 auto' }}>
              <h2 className="section-title">Login to Your Account</h2>
              {message && (
                <div className={`message ${message.includes('successful') ? 'success' : 'error'}`}>
                  {message}
                </div>
              )}
              <form onSubmit={handleLogin}>
                <div className="form-group">
                  <label htmlFor="login-email">Email Address *</label>
                  <input
                    type="email"
                    id="login-email"
                    name="email"
                    value={loginData.email}
                    onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="login-password">Password *</label>
                  <input
                    type="password"
                    id="login-password"
                    name="password"
                    value={loginData.password}
                    onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <a href="#" style={{ color: 'var(--primary-color)' }}>Forgot Password?</a>
                </div>
                <div className="text-center">
                  <button type="submit" className="btn btn-primary">Login</button>
                  <button type="button" className="btn btn-outline" style={{ marginLeft: '1rem' }}>
                    Register
                  </button>
                </div>
              </form>
            </div>
          </div>
        </section>
      </>
    );
  }

  const handleLogout = () => {
    localStorage.removeItem('userType');
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('userEmail');
    setIsLoggedIn(false);
    navigate('/login');
  };

  const userEmail = localStorage.getItem('userEmail') || 'student@example.com';

  return (
    <>
      <section className="page-header">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <h1>Student Portal</h1>
              <p>Welcome back, {userEmail}</p>
            </div>
            <button onClick={handleLogout} className="btn btn-secondary">
              Logout
            </button>
          </div>
        </div>
      </section>

      <section className="content-section">
        <div className="container">
          <div className="card">
            <h2 className="section-title">My Dashboard</h2>
            <div className="dashboard-grid">
              <div className="dashboard-card">
                <h3>My Applications</h3>
                <div className="number">3</div>
                <p>Active applications</p>
              </div>
              <div className="dashboard-card">
                <h3>Scholarships</h3>
                <div className="number">2</div>
                <p>Applied</p>
              </div>
              <div className="dashboard-card">
                <h3>Loan Status</h3>
                <div className="number">1</div>
                <p>Under review</p>
              </div>
              <div className="dashboard-card">
                <h3>Documents</h3>
                <div className="number">5</div>
                <p>Uploaded</p>
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="section-title">My Applications</h2>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Application ID</th>
                    <th>College</th>
                    <th>Course</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>APP001</td>
                    <td>IIT Mumbai</td>
                    <td>Engineering</td>
                    <td><span className="status status-pending">Pending</span></td>
                    <td>2024-12-10</td>
                    <td><button className="btn btn-outline" style={{ padding: '0.5rem 1rem' }}>View</button></td>
                  </tr>
                  <tr>
                    <td>APP002</td>
                    <td>AIIMS Bangalore</td>
                    <td>Medical</td>
                    <td><span className="status status-approved">Approved</span></td>
                    <td>2024-12-09</td>
                    <td><button className="btn btn-outline" style={{ padding: '0.5rem 1rem' }}>View</button></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default StudentPortal;

