// Supabase service for direct database operations (optional - can use backend API instead)
import { supabase } from '../config/supabase';

// Colleges
export const getCollegesFromSupabase = async (filters = {}) => {
  try {
    let query = supabase.from('colleges').select('*');
    
    if (filters.state) {
      query = query.eq('state', filters.state);
    }
    if (filters.course) {
      query = query.eq('course', filters.course);
    }
    
    const { data, error } = await query;
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error fetching colleges:', error);
    throw error;
  }
};

export const getCollegeFromSupabase = async (id) => {
  try {
    const { data, error } = await supabase
      .from('colleges')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error fetching college:', error);
    throw error;
  }
};

export const createCollegeInSupabase = async (collegeData) => {
  try {
    const { data, error } = await supabase
      .from('colleges')
      .insert(collegeData)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error creating college:', error);
    throw error;
  }
};

export const updateCollegeInSupabase = async (id, collegeData) => {
  try {
    const { data, error } = await supabase
      .from('colleges')
      .update(collegeData)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error updating college:', error);
    throw error;
  }
};

export const deleteCollegeFromSupabase = async (id) => {
  try {
    const { error } = await supabase
      .from('colleges')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
    return { id, message: 'College deleted successfully' };
  } catch (error) {
    console.error('Error deleting college:', error);
    throw error;
  }
};

// Scholarships
export const getScholarshipsFromSupabase = async () => {
  try {
    const { data, error } = await supabase
      .from('scholarships')
      .select('*');
    
    if (error) throw error;
    
    // Return default scholarships if none exist
    if (!data || data.length === 0) {
      return [
        {
          id: "1",
          name: "Merit-Based Scholarship",
          amount: "Up to ₹50,000 per year",
          eligibility: "Minimum 90% in 12th grade",
          deadline: "March 31, 2024",
          description: "Rewards academic excellence with financial support for deserving students."
        },
        {
          id: "2",
          name: "Need-Based Scholarship",
          amount: "Up to ₹75,000 per year",
          eligibility: "Family income below ₹5 lakhs",
          deadline: "April 15, 2024",
          description: "Supports students from economically disadvantaged backgrounds."
        },
        {
          id: "3",
          name: "Sports Scholarship",
          amount: "Up to ₹30,000 per year",
          eligibility: "State/National level sports achievements",
          deadline: "May 1, 2024",
          description: "Encourages talented athletes to pursue higher education."
        },
        {
          id: "4",
          name: "Minority Scholarship",
          amount: "Up to ₹60,000 per year",
          eligibility: "Students from minority communities",
          deadline: "April 30, 2024",
          description: "Promotes education among minority communities."
        }
      ];
    }
    
    return data;
  } catch (error) {
    console.error('Error fetching scholarships:', error);
    throw error;
  }
};

// Applications
export const createApplicationInSupabase = async (applicationData) => {
  try {
    const { data, error } = await supabase
      .from('applications')
      .insert(applicationData)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error creating application:', error);
    throw error;
  }
};

export const getApplicationsFromSupabase = async () => {
  try {
    const { data, error } = await supabase
      .from('applications')
      .select('*');
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error fetching applications:', error);
    throw error;
  }
};

// Enquiries
export const createEnquiryInSupabase = async (enquiryData) => {
  try {
    const { data, error } = await supabase
      .from('enquiries')
      .insert(enquiryData)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error creating enquiry:', error);
    throw error;
  }
};

// Document Upload
export const uploadDocumentToSupabase = async (file, path) => {
  try {
    const { data, error } = await supabase.storage
      .from('documents')
      .upload(path, file, {
        cacheControl: '3600',
        upsert: false
      });
    
    if (error) throw error;
    
    // Get public URL
    const { data: urlData } = supabase.storage
      .from('documents')
      .getPublicUrl(path);
    
    return urlData.publicUrl;
  } catch (error) {
    console.error('Error uploading document:', error);
    throw error;
  }
};

// Loan Applications
export const createLoanApplicationInSupabase = async (loanData) => {
  try {
    const { data, error } = await supabase
      .from('loan_applications')
      .insert(loanData)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error creating loan application:', error);
    throw error;
  }
};

// Auth
export const signInWithSupabase = async (email, password) => {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error signing in:', error);
    throw error;
  }
};

export const signUpWithSupabase = async (email, password, userData = {}) => {
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: userData
      }
    });
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error signing up:', error);
    throw error;
  }
};

