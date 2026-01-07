import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Courses from './pages/Courses';
import Scholarships from './pages/Scholarships';
import Loans from './pages/Loans';
import GetCollege from './pages/GetCollege';
import Admin from './pages/Admin';
import StudentPortal from './pages/StudentPortal';
import Enquiry from './pages/Enquiry';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Chatbot from './components/Chatbot';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/scholarships" element={<Scholarships />} />
            <Route path="/loans" element={<Loans />} />
            <Route path="/get-college" element={<GetCollege />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/student-portal" element={<StudentPortal />} />
            <Route path="/enquiry" element={<Enquiry />} />
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Routes>
        </main>
        <Footer />
        <Chatbot />
      </div>
    </Router>
  );
}

export default App;

