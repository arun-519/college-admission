import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getColleges, createCollege, updateCollege, deleteCollege, getApplications, getEnquiries } from '../services/api';
import './Admin.css';

const Admin = () => {
  const navigate = useNavigate();
  const [colleges, setColleges] = useState([]);
  const [applications, setApplications] = useState([]);
  const [collegeForm, setCollegeForm] = useState({
    name: '',
    state: '',
    district: '',
    course: '',
    rating: '5',
    description: ''
  });
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    // Check if user is logged in as admin
    const loggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const userType = localStorage.getItem('userType');
    
    if (!loggedIn || userType !== 'admin') {
      // Redirect to login if not authenticated as admin
      navigate('/login');
      return;
    }
    
    loadData();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('userType');
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('userEmail');
    navigate('/login');
  };

  const loadData = async () => {
    try {
      const [collegesRes, appsRes] = await Promise.all([
        getColleges(),
        getApplications()
      ]);
      setColleges(collegesRes.data);
      setApplications(appsRes.data || []);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const handleCollegeChange = (e) => {
    setCollegeForm({
      ...collegeForm,
      [e.target.name]: e.target.value
    });
  };

  const handleCollegeSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateCollege(editingId, collegeForm);
        setMessage('College updated successfully!');
      } else {
        await createCollege(collegeForm);
        setMessage('College added successfully!');
      }
      setCollegeForm({ name: '', state: '', district: '', course: '', rating: '5', description: '' });
      setEditingId(null);
      loadData();
    } catch (error) {
      setMessage('Error saving college. Please try again.');
      console.error('Error:', error);
    }
  };

  const handleEdit = (college) => {
    setCollegeForm(college);
    setEditingId(college.id);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this college?')) {
      try {
        await deleteCollege(id);
        setMessage('College deleted successfully!');
        loadData();
      } catch (error) {
        setMessage('Error deleting college. Please try again.');
        console.error('Error:', error);
      }
    }
  };

  return (
    <>
      <section className="page-header">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h1>Admin Dashboard</h1>
              <p>Manage and monitor all portal activities</p>
            </div>
            <button 
              onClick={handleLogout} 
              className="btn btn-secondary"
            >
              Logout
            </button>
          </div>
        </div>
      </section>

      <section className="content-section">
        <div className="container">
          <div className="dashboard-grid">
            <div className="dashboard-card">
              <h3>Total Applications</h3>
              <div className="number">{applications.length}</div>
              <p>This month</p>
            </div>
            <div className="dashboard-card">
              <h3>Pending Reviews</h3>
              <div className="number">{applications.filter(app => app.status === 'pending').length}</div>
              <p>Require attention</p>
            </div>
            <div className="dashboard-card">
              <h3>Approved</h3>
              <div className="number">{applications.filter(app => app.status === 'approved').length}</div>
              <p>This month</p>
            </div>
            <div className="dashboard-card">
              <h3>Colleges</h3>
              <div className="number">{colleges.length}</div>
              <p>Total colleges</p>
            </div>
          </div>

          {message && (
            <div className={`message ${message.includes('successfully') ? 'success' : 'error'}`}>
              {message}
            </div>
          )}

          <div className="card">
            <h2 className="section-title">Recent Applications</h2>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Application ID</th>
                    <th>Student Name</th>
                    <th>Course</th>
                    <th>College</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.length > 0 ? (
                    applications.map((app) => (
                      <tr key={app.id}>
                        <td>{app.id}</td>
                        <td>{app.studentName || 'N/A'}</td>
                        <td>{app.course || 'N/A'}</td>
                        <td>{app.college || 'N/A'}</td>
                        <td>
                          <span className={`status status-${app.status || 'pending'}`}>
                            {app.status || 'Pending'}
                          </span>
                        </td>
                        <td>{app.date || 'N/A'}</td>
                        <td>
                          <button className="btn btn-outline" style={{ padding: '0.5rem 1rem' }}>
                            Review
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center' }}>No applications found</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <h2 className="section-title">Manage Colleges</h2>
            <form onSubmit={handleCollegeSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="college-name">College Name *</label>
                  <input
                    type="text"
                    id="college-name"
                    name="name"
                    value={collegeForm.name}
                    onChange={handleCollegeChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="college-state">State *</label>
                  <select
                    id="college-state"
                    name="state"
                    value={collegeForm.state}
                    onChange={(e) => {
                      handleCollegeChange(e);
                      // Reset district when state changes
                      setCollegeForm(prev => ({ ...prev, district: '' }));
                    }}
                    required
                  >
                    <option value="">Select State</option>
                    <option value="Tamil Nadu">Tamil Nadu</option>
                    <option value="Kerala">Kerala</option>
                    <option value="Karnataka">Karnataka</option>
                    <option value="Andhra Pradesh">Andhra Pradesh</option>
                    <option value="Telangana">Telangana</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="college-district">District *</label>
                  <input
                    type="text"
                    id="college-district"
                    name="district"
                    value={collegeForm.district}
                    onChange={handleCollegeChange}
                    placeholder="Enter district name"
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="college-course">Course *</label>
                  <select
                    id="college-course"
                    name="course"
                    value={collegeForm.course}
                    onChange={handleCollegeChange}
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
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="college-rating">Rating</label>
                  <select
                    id="college-rating"
                    name="rating"
                    value={collegeForm.rating}
                    onChange={handleCollegeChange}
                  >
                    <option value="5">⭐⭐⭐⭐⭐</option>
                    <option value="4">⭐⭐⭐⭐</option>
                    <option value="3">⭐⭐⭐</option>
                    <option value="2">⭐⭐</option>
                    <option value="1">⭐</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="college-description">Description</label>
                <textarea
                  id="college-description"
                  name="description"
                  rows="4"
                  value={collegeForm.description}
                  onChange={handleCollegeChange}
                ></textarea>
              </div>
              <div className="text-center">
                <button type="submit" className="btn btn-primary">
                  {editingId ? 'Update College' : 'Add College'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    className="btn btn-outline"
                    style={{ marginLeft: '1rem' }}
                    onClick={() => {
                      setCollegeForm({ name: '', state: '', district: '', course: '', rating: '5', description: '' });
                      setEditingId(null);
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="colleges-list" style={{ marginTop: '2rem' }}>
              <h3>Existing Colleges</h3>
              <div className="item-grid">
                {colleges.map((college) => (
                  <div key={college.id} className="item-card">
                    <h4>{college.name}</h4>
                    <p><strong>District:</strong> {college.district || 'N/A'} | <strong>State:</strong> {college.state}</p>
                    <p><strong>Course:</strong> {college.course}</p>
                    <p><strong>Rating:</strong> {'⭐'.repeat(parseInt(college.rating) || 5)}</p>
                    <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
                      <button
                        className="btn btn-outline"
                        onClick={() => handleEdit(college)}
                        style={{ padding: '0.5rem 1rem' }}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-outline"
                        onClick={() => handleDelete(college.id)}
                        style={{ padding: '0.5rem 1rem', background: 'var(--error-color)', color: 'white', border: 'none' }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Admin;

