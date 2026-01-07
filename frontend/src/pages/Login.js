import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser, registerUser, isLoggedIn } from '../services/userService';
import './Login.css';

const Login = () => {
  const [activeTab, setActiveTab] = useState('signin'); // 'signin' or 'register'
  const [selectedRole, setSelectedRole] = useState('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  // Redirect if already logged in
  useEffect(() => {
    if (isLoggedIn()) {
      navigate('/dashboard');
    }
  }, [navigate]);

  const handleRoleSelection = (role) => {
    setSelectedRole(role);
    setError('');
    setSuccess('');
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    const result = loginUser(email, password);
    
    if (result.success) {
      // Check if user role matches selected role
      if (result.user.role !== selectedRole) {
        setError(`Please select ${result.user.role === 'admin' ? 'Admin' : 'Student'} role to login`);
        return;
      }
      
      setSuccess('Login successful! Redirecting...');
      setTimeout(() => {
        // Check if there's a redirect path stored
        const redirectPath = sessionStorage.getItem('redirectAfterLogin');
        if (redirectPath) {
          sessionStorage.removeItem('redirectAfterLogin');
          navigate(redirectPath);
        } else {
          navigate('/dashboard');
        }
        window.location.reload();
      }, 500);
    } else {
      setError(result.error || 'Invalid credentials. Please check your email and password.');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email || !password || !name) {
      setError('Please fill in all required fields');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    const result = registerUser({
      email,
      password,
      name,
      role: 'student' // Always register as student
    });

    if (result.success) {
      setSuccess('Registration successful! Please sign in.');
      setTimeout(() => {
        setActiveTab('signin');
        setEmail(email);
        setPassword('');
        setName('');
        setConfirmPassword('');
      }, 1500);
    } else {
      setError(result.error || 'Registration failed. Please try again.');
    }
  };

  return (
    <div className="login-page">
      <div className="login-wrapper">
        <div className="login-left">
          <div className="login-brand">
            <h1 className="login-brand-title">Launchpad</h1>
            <p className="login-brand-subtitle">Your gateway to college admissions</p>
          </div>
          <div className="login-illustration">
            <div className="illustration-circle"></div>
            <div className="illustration-circle"></div>
            <div className="illustration-circle"></div>
          </div>
        </div>
        <div className="login-right">
          <div className="login-container">
            <div className="login-header">
              <h2>{activeTab === 'signin' ? 'Welcome Back' : 'Create Account'}</h2>
              <p>{activeTab === 'signin' ? 'Sign in to continue to Launchpad' : 'Register to get started'}</p>
            </div>

            {/* Tab Switcher */}
            <div className="login-tab-switcher">
              <button
                className={`tab-btn ${activeTab === 'signin' ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab('signin');
                  setError('');
                  setSuccess('');
                }}
              >
                Sign In
              </button>
              <button
                className={`tab-btn ${activeTab === 'register' ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab('register');
                  setSelectedRole('student'); // Reset to student for registration
                  setError('');
                  setSuccess('');
                }}
              >
                Register
              </button>
            </div>

            {/* Role Selection - Only for Sign In */}
            {activeTab === 'signin' && (
              <div className="role-selection-section">
                <h3 className="role-selection-title">Select Your Role</h3>
                <div className="role-selection-grid">
                  <div 
                    className={`role-card ${selectedRole === 'student' ? 'selected' : ''}`}
                    onClick={() => handleRoleSelection('student')}
                  >
                    <div className="role-icon">🎓</div>
                    <h3>Student</h3>
                    <p>Access your applications, documents, and admission status</p>
                  </div>

                  <div 
                    className={`role-card ${selectedRole === 'admin' ? 'selected' : ''}`}
                    onClick={() => handleRoleSelection('admin')}
                  >
                    <div className="role-icon">👨‍💼</div>
                    <h3>Admin</h3>
                    <p>Manage colleges, applications, and system settings</p>
                  </div>
                </div>
              </div>
            )}

            {/* Sign In Form */}
            {activeTab === 'signin' && (
              <form onSubmit={handleSignIn} className="login-form">
                {error && <div className="error-message">{error}</div>}
                {success && <div className="success-message">{success}</div>}

                <div className="form-group">
                  <label htmlFor="email">Email Address</label>
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="password">Password</label>
                  <input
                    type="password"
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                  />
                </div>

                <button type="submit" className="btn btn-primary btn-login">
                  Sign In
                </button>

                <div className="login-demo-info">
                  <p><strong>Demo Admin:</strong></p>
                  <p>
                    Email: admin@launchpad.com<br />
                    Password: admin123
                  </p>
                </div>
              </form>
            )}

            {/* Register Form */}
            {activeTab === 'register' && (
              <form onSubmit={handleRegister} className="login-form">
                {error && <div className="error-message">{error}</div>}
                {success && <div className="success-message">{success}</div>}

                <div className="form-group">
                  <label htmlFor="name">Full Name</label>
                  <input
                    type="text"
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="reg-email">Email Address</label>
                  <input
                    type="email"
                    id="reg-email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="reg-password">Password</label>
                  <input
                    type="password"
                    id="reg-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password (min 6 characters)"
                    required
                    minLength={6}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="confirm-password">Confirm Password</label>
                  <input
                    type="password"
                    id="confirm-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm your password"
                    required
                  />
                </div>

                <button type="submit" className="btn btn-primary btn-login">
                  Register
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
