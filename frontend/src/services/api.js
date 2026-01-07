import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Colleges
export const getColleges = (filters = {}) => {
  return api.get('/api/colleges', { params: filters });
};

export const getCollege = (id) => {
  return api.get(`/api/colleges/${id}`);
};

export const createCollege = (data) => {
  return api.post('/api/colleges', data);
};

export const updateCollege = (id, data) => {
  return api.put(`/api/colleges/${id}`, data);
};

export const deleteCollege = (id) => {
  return api.delete(`/api/colleges/${id}`);
};

// Scholarships
export const getScholarships = () => {
  return api.get('/api/scholarships');
};

export const getScholarship = (id) => {
  return api.get(`/api/scholarships/${id}`);
};

export const applyScholarship = (data) => {
  return api.post('/api/scholarships/apply', data);
};

// Loans
export const getLoans = () => {
  return api.get('/api/loans');
};

export const applyLoan = (data) => {
  return api.post('/api/loans/apply', data);
};

// Applications
export const getApplications = () => {
  return api.get('/api/applications');
};

export const createApplication = (data) => {
  return api.post('/api/applications', data);
};

export const uploadDocuments = (formData) => {
  return api.post('/api/applications/documents', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

// Enquiries
export const createEnquiry = (data) => {
  return api.post('/api/enquiries', data);
};

export const getEnquiries = () => {
  return api.get('/api/enquiries');
};

// Auth
export const login = (email, password) => {
  return api.post('/api/auth/login', { email, password });
};

export const register = (data) => {
  return api.post('/api/auth/register', data);
};

export default api;

