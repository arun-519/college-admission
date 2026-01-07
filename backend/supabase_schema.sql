-- Supabase Database Schema for College Portal
-- Run this in Supabase Dashboard > SQL Editor

-- Colleges Table
CREATE TABLE IF NOT EXISTS colleges (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  state TEXT NOT NULL,
  course TEXT NOT NULL,
  rating INTEGER DEFAULT 5,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ
);

-- Scholarships Table
CREATE TABLE IF NOT EXISTS scholarships (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  amount TEXT NOT NULL,
  eligibility TEXT NOT NULL,
  deadline TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Applications Table
CREATE TABLE IF NOT EXISTS applications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  student_name TEXT NOT NULL,
  course TEXT NOT NULL,
  college TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Loan Applications Table
CREATE TABLE IF NOT EXISTS loan_applications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  bank TEXT NOT NULL,
  amount DECIMAL NOT NULL,
  course TEXT NOT NULL,
  college TEXT NOT NULL,
  income DECIMAL NOT NULL,
  message TEXT,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enquiries Table
CREATE TABLE IF NOT EXISTS enquiries (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  state TEXT NOT NULL,
  course TEXT NOT NULL,
  type TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT DEFAULT 'new',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Documents Table
CREATE TABLE IF NOT EXISTS documents (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  application_number TEXT NOT NULL,
  files JSONB,
  file_count INTEGER,
  uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

-- Scholarship Applications Table
CREATE TABLE IF NOT EXISTS scholarship_applications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  student_name TEXT NOT NULL,
  email TEXT NOT NULL,
  scholarship_id TEXT,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_colleges_state ON colleges(state);
CREATE INDEX IF NOT EXISTS idx_colleges_course ON colleges(course);
CREATE INDEX IF NOT EXISTS idx_applications_status ON applications(status);
CREATE INDEX IF NOT EXISTS idx_enquiries_status ON enquiries(status);

-- Enable Row Level Security (optional, for production)
ALTER TABLE colleges ENABLE ROW LEVEL SECURITY;
ALTER TABLE scholarships ENABLE ROW LEVEL SECURITY;
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE loan_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE scholarship_applications ENABLE ROW LEVEL SECURITY;

-- Create policies for public read access (colleges and scholarships)
CREATE POLICY "Public read access for colleges" ON colleges
  FOR SELECT USING (true);

CREATE POLICY "Public read access for scholarships" ON scholarships
  FOR SELECT USING (true);

-- Create policies for authenticated users (applications, enquiries, etc.)
CREATE POLICY "Users can insert their own applications" ON applications
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can view their own applications" ON applications
  FOR SELECT USING (true);

CREATE POLICY "Users can insert enquiries" ON enquiries
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can insert loan applications" ON loan_applications
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can insert documents" ON documents
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can insert scholarship applications" ON scholarship_applications
  FOR INSERT WITH CHECK (true);

-- Note: For production, you should add more restrictive policies
-- based on user authentication and roles

