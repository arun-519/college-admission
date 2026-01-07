import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getColleges } from '../services/api';
import { isLoggedIn } from '../services/userService';
import './Courses.css';

const Courses = () => {
  const [colleges, setColleges] = useState([]);
  const [filteredColleges, setFilteredColleges] = useState([]);
  const [filters, setFilters] = useState({ state: '', district: '', course: '' });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadColleges();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [filters, colleges]);

  // Default colleges will be loaded from backend API
  const defaultColleges = [];

  const loadColleges = async () => {
    try {
      setLoading(true);
      const response = await getColleges();
      let collegesData = Array.isArray(response.data) ? response.data : [];
      
      // Colleges are loaded from backend API with district information
      // If no colleges from API, backend will provide default district-based colleges
      
      setColleges(collegesData);
      setFilteredColleges(collegesData);
    } catch (error) {
      console.error('Error loading colleges:', error);
      // Use default colleges on error
      setColleges(defaultColleges);
      setFilteredColleges(defaultColleges);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...colleges];

    if (filters.state) {
      filtered = filtered.filter(college => 
        college.state?.toLowerCase() === filters.state.toLowerCase()
      );
    }

    if (filters.district) {
      filtered = filtered.filter(college => 
        college.district?.toLowerCase() === filters.district.toLowerCase()
      );
    }

    if (filters.course) {
      filtered = filtered.filter(college => 
        college.course?.toLowerCase() === filters.course.toLowerCase()
      );
    }

    setFilteredColleges(filtered);
  };

  // Get unique districts for selected state
  const getDistrictsForState = (state) => {
    if (!state) return [];
    const stateColleges = colleges.filter(c => c.state?.toLowerCase() === state.toLowerCase());
    const districts = [...new Set(stateColleges.map(c => c.district).filter(Boolean))];
    return districts.sort();
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  const getCollegeImage = (college) => {
    // Use image from college data if available
    if (college?.image) {
      return college.image;
    }
    
    // Map college names/courses to Unsplash images
    const name = college?.name?.toLowerCase() || '';
    const course = college?.course?.toLowerCase() || '';
    
    // Engineering colleges
    if (name.includes('iit') || name.includes('nit') || name.includes('bits') || name.includes('engineering')) {
      return 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop';
    }
    
    // Medical colleges
    if (name.includes('medical') || name.includes('mbbs') || name.includes('aiims') || name.includes('cmc') || course === 'medical') {
      return 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=800&h=600&fit=crop';
    }
    
    // Business/MBA colleges
    if (name.includes('iim') || name.includes('business') || name.includes('mba') || course.includes('business')) {
      return 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800&h=600&fit=crop';
    }
    
    // Law colleges
    if (name.includes('law') || name.includes('nls') || course === 'law') {
      return 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&h=600&fit=crop';
    }
    
    // Arts & Humanities
    if (name.includes('arts') || name.includes('humanities') || name.includes('jnu') || name.includes('du') || course.includes('arts')) {
      return 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop';
    }
    
    // Default college image
    return 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop';
  };

  return (
    <section className="page-header">
      <div className="container">
        <h1>Courses & Colleges</h1>
        <p>Find the perfect college and course for your future</p>
      </div>

      <section className="content-section">
        <div className="container">
          <div className="filter-section">
            <h2 className="section-title">Filter Colleges</h2>
            <form onSubmit={(e) => { e.preventDefault(); applyFilters(); }}>
              <div className="filter-grid">
                <div className="form-group">
                  <label htmlFor="state-filter">Filter by State</label>
                  <select
                    id="state-filter"
                    name="state"
                    value={filters.state}
                    onChange={(e) => {
                      handleFilterChange(e);
                      // Reset district when state changes
                      setFilters(prev => ({ ...prev, district: '' }));
                    }}
                  >
                    <option value="">All States</option>
                    <option value="Tamil Nadu">Tamil Nadu</option>
                    <option value="Kerala">Kerala</option>
                    <option value="Karnataka">Karnataka</option>
                    <option value="Andhra Pradesh">Andhra Pradesh</option>
                    <option value="Telangana">Telangana</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="district-filter">Filter by District</label>
                  <select
                    id="district-filter"
                    name="district"
                    value={filters.district}
                    onChange={handleFilterChange}
                    disabled={!filters.state}
                  >
                    <option value="">All Districts</option>
                    {getDistrictsForState(filters.state).map(district => (
                      <option key={district} value={district}>{district}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="course-filter">Filter by Course</label>
                  <select
                    id="course-filter"
                    name="course"
                    value={filters.course}
                    onChange={handleFilterChange}
                  >
                    <option value="">All Courses</option>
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
              </div>
              <button type="submit" className="btn btn-primary mt-2">Apply Filters</button>
              <Link to="/enquiry" className="btn btn-success mt-2" style={{ marginLeft: '1rem' }}>Submit Enquiry</Link>
            </form>
          </div>

          <h2 className="section-title">List of Colleges</h2>
          {loading ? (
            <p>Loading colleges...</p>
          ) : (
            <div className="item-grid">
              {filteredColleges.length > 0 ? (
                filteredColleges.map((college) => (
                  <div 
                    key={college.id} 
                    className="item-card college-card"
                    onClick={() => {
                      if (!isLoggedIn()) {
                        // Store the intended destination and college data
                        sessionStorage.setItem('redirectAfterLogin', '/get-college');
                        sessionStorage.setItem('collegeData', JSON.stringify(college));
                        navigate('/login');
                      } else {
                        navigate('/get-college', { state: { college } });
                      }
                    }}
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="college-image-wrapper">
                      <img 
                        src={getCollegeImage(college)} 
                        alt={college.name || 'College'}
                        className="college-image"
                        onError={(e) => {
                          e.target.src = 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=400&h=300&fit=crop';
                        }}
                      />
                      <div className="college-rating-badge">
                        {'⭐'.repeat(college.rating || 5)}
                      </div>
                    </div>
                    <div className="college-info">
                      <h3>{college.name || 'College Name'}</h3>
                      <div className="college-details">
                        <p><strong>📍 District:</strong> {college.district || 'N/A'} | <strong>State:</strong> {college.state || 'N/A'}</p>
                        <p><strong>🎓 Course:</strong> {college.course || 'N/A'}</p>
                        {college.description && <p className="college-description">{college.description}</p>}
                      </div>
                      <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-light)' }}>
                        <p style={{ color: 'var(--primary-color)', fontWeight: 600, fontSize: '0.9375rem' }}>
                          Click to Apply →
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="no-colleges">
                  <p>No colleges found matching your filters.</p>
                  <p style={{ marginTop: '1rem', color: 'var(--text-light)' }}>
                    Try adjusting your filters or <Link to="/enquiry">submit an enquiry</Link> for personalized recommendations.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </section>
  );
};

export default Courses;

