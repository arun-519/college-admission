import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser, logoutUser, isLoggedIn, getUserData } from '../services/userService';
import { getColleges, getApplications } from '../services/api';
import './Dashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [colleges, setColleges] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in
    if (!isLoggedIn()) {
      navigate('/login');
      return;
    }

    const currentUser = getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
      const fullUserData = getUserData(currentUser.id);
      setUserData(fullUserData);
    }

    loadDashboardData();
  }, [navigate]);

  const loadDashboardData = async () => {
    try {
      // Load colleges and applications
      const [collegesRes, appsRes] = await Promise.all([
        getColleges().catch(() => ({ data: [] })),
        getApplications().catch(() => ({ data: [] }))
      ]);
      
      setColleges(collegesRes.data || []);
      setApplications(appsRes.data || []);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
    window.location.reload();
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  // Filter applications for current user (if student)
  const userApplications = user.role === 'student' 
    ? applications.filter(app => app.email === user.email)
    : applications;

  const stats = {
    applications: userApplications.length,
    scholarships: userData?.scholarships?.length || 0,
    loans: userData?.loans?.length || 0,
    colleges: colleges.length
  };

  return (
    <>
      <section className="page-header">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <h1>Dashboard</h1>
              <p>Welcome back, {user.name || user.email}</p>
            </div>
            <button onClick={handleLogout} className="btn btn-secondary">
              Logout
            </button>
          </div>
        </div>
      </section>

      <section className="content-section">
        <div className="container">
          {/* Dashboard Stats */}
          <div className="dashboard-grid">
            <div className="dashboard-card">
              <div className="dashboard-card-icon">📋</div>
              <h3>My Applications</h3>
              <div className="dashboard-number">{stats.applications}</div>
              <p>Active applications</p>
            </div>
            <div className="dashboard-card">
              <div className="dashboard-card-icon">💰</div>
              <h3>Scholarships</h3>
              <div className="dashboard-number">{stats.scholarships}</div>
              <p>Applied</p>
            </div>
            <div className="dashboard-card">
              <div className="dashboard-card-icon">🏦</div>
              <h3>Loan Status</h3>
              <div className="dashboard-number">{stats.loans}</div>
              <p>Under review</p>
            </div>
            {user.role === 'admin' && (
              <div className="dashboard-card">
                <div className="dashboard-card-icon">🏛️</div>
                <h3>Colleges</h3>
                <div className="dashboard-number">{stats.colleges}</div>
                <p>Total colleges</p>
              </div>
            )}
          </div>

          {/* User Info Card */}
          <div className="card">
            <h2 className="section-title">Account Information</h2>
            <div className="user-info-grid">
              <div className="user-info-item">
                <label>Name:</label>
                <span>{user.name || 'Not set'}</span>
              </div>
              <div className="user-info-item">
                <label>Email:</label>
                <span>{user.email}</span>
              </div>
              <div className="user-info-item">
                <label>Role:</label>
                <span className={`role-badge role-${user.role}`}>
                  {user.role === 'admin' ? '👨‍💼 Admin' : '🎓 Student'}
                </span>
              </div>
              <div className="user-info-item">
                <label>Member Since:</label>
                <span>{userData?.createdAt ? new Date(userData.createdAt).toLocaleDateString() : 'Recently'}</span>
              </div>
            </div>
          </div>

          {/* Applications Table */}
          {user.role === 'student' && (
            <div className="card">
              <h2 className="section-title">My Applications</h2>
              {userApplications.length > 0 ? (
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
                      {userApplications.map((app, index) => (
                        <tr key={app.id || index}>
                          <td>{app.id || `APP${String(index + 1).padStart(3, '0')}`}</td>
                          <td>{app.college || 'N/A'}</td>
                          <td>{app.course || 'N/A'}</td>
                          <td>
                            <span className={`status status-${app.status || 'pending'}`}>
                              {app.status || 'Pending'}
                            </span>
                          </td>
                          <td>{app.date || new Date().toLocaleDateString()}</td>
                          <td>
                            <button className="btn btn-outline" style={{ padding: '0.5rem 1rem' }}>
                              View
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="empty-state">
                  <p>No applications yet. Start by exploring colleges!</p>
                  <button 
                    className="btn btn-primary" 
                    onClick={() => navigate('/courses')}
                    style={{ marginTop: '1rem' }}
                  >
                    Browse Colleges
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Admin Dashboard */}
          {user.role === 'admin' && (
            <>
              <div className="card">
                <h2 className="section-title">Recent Applications</h2>
                {applications.length > 0 ? (
                  <div className="table-container">
                    <table>
                      <thead>
                        <tr>
                          <th>Application ID</th>
                          <th>Student Name</th>
                          <th>Email</th>
                          <th>Course</th>
                          <th>College</th>
                          <th>Status</th>
                          <th>Date</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {applications.slice(0, 10).map((app, index) => (
                          <tr key={app.id || index}>
                            <td>{app.id || `APP${String(index + 1).padStart(3, '0')}`}</td>
                            <td>{app.studentName || app.name || 'N/A'}</td>
                            <td>{app.email || 'N/A'}</td>
                            <td>{app.course || 'N/A'}</td>
                            <td>{app.college || 'N/A'}</td>
                            <td>
                              <span className={`status status-${app.status || 'pending'}`}>
                                {app.status || 'Pending'}
                              </span>
                            </td>
                            <td>{app.date || new Date().toLocaleDateString()}</td>
                            <td>
                              <button className="btn btn-outline" style={{ padding: '0.5rem 1rem' }}>
                                Review
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="empty-state">
                    <p>No applications found.</p>
                  </div>
                )}
              </div>

              <div className="card">
                <h2 className="section-title">Quick Actions</h2>
                <div className="quick-actions">
                  <button 
                    className="btn btn-primary" 
                    onClick={() => navigate('/admin')}
                  >
                    Manage Colleges
                  </button>
                  <button 
                    className="btn btn-secondary" 
                    onClick={() => navigate('/courses')}
                  >
                    View All Colleges
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
};

export default Dashboard;

