// User Management Service
// Stores users in localStorage for session persistence until tab is closed

const USERS_STORAGE_KEY = 'launchpad_users';
const CURRENT_USER_KEY = 'launchpad_current_user';

// Initialize default admin user if not exists
const initializeDefaultUsers = () => {
  const users = getUsers();
  const adminExists = users.find(u => u.email === 'admin@launchpad.com');
  
  if (!adminExists) {
    const defaultUsers = [
      {
        id: 'admin-1',
        email: 'admin@launchpad.com',
        password: 'admin123',
        name: 'Admin User',
        role: 'admin',
        createdAt: new Date().toISOString()
      }
    ];
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(defaultUsers));
  }
};

// Get all registered users
export const getUsers = () => {
  try {
    const users = localStorage.getItem(USERS_STORAGE_KEY);
    return users ? JSON.parse(users) : [];
  } catch (error) {
    console.error('Error getting users:', error);
    return [];
  }
};

// Register a new user
export const registerUser = (userData) => {
  try {
    const { email, password, name } = userData;
    // Always register as student - admin role cannot be registered
    const role = 'student';
    
    // Validate input
    if (!email || !password) {
      throw new Error('Email and password are required');
    }
    
    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters');
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new Error('Invalid email format');
    }
    
    const users = getUsers();
    
    // Check if user already exists
    const existingUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existingUser) {
      throw new Error('User with this email already exists');
    }
    
    // Create new user
    const newUser = {
      id: `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      email: email.toLowerCase(),
      password: password, // In production, this should be hashed
      name: name || email.split('@')[0],
      role: role,
      createdAt: new Date().toISOString(),
      applications: [],
      scholarships: [],
      loans: []
    };
    
    users.push(newUser);
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    
    return {
      success: true,
      user: {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role
      }
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
};

// Login user
export const loginUser = (email, password) => {
  try {
    const users = getUsers();
    
    // Find user by email (case-insensitive)
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (!user) {
      return {
        success: false,
        error: 'Invalid email or password'
      };
    }
    
    // Check password
    if (user.password !== password) {
      return {
        success: false,
        error: 'Invalid email or password'
      };
    }
    
    // Set current user session
    const sessionData = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      loginTime: new Date().toISOString()
    };
    
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(sessionData));
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('userType', user.role);
    localStorage.setItem('userEmail', user.email);
    
    return {
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    };
  } catch (error) {
    return {
      success: false,
      error: 'Login failed. Please try again.'
    };
  }
};

// Get current logged-in user
export const getCurrentUser = () => {
  try {
    const userData = localStorage.getItem(CURRENT_USER_KEY);
    return userData ? JSON.parse(userData) : null;
  } catch (error) {
    return null;
  }
};

// Logout user
export const logoutUser = () => {
  localStorage.removeItem(CURRENT_USER_KEY);
  localStorage.removeItem('isLoggedIn');
  localStorage.removeItem('userType');
  localStorage.removeItem('userEmail');
};

// Check if user is logged in
export const isLoggedIn = () => {
  return localStorage.getItem('isLoggedIn') === 'true' && getCurrentUser() !== null;
};

// Get user data
export const getUserData = (userId) => {
  const users = getUsers();
  return users.find(u => u.id === userId);
};

// Update user data
export const updateUserData = (userId, updates) => {
  try {
    const users = getUsers();
    const userIndex = users.findIndex(u => u.id === userId);
    
    if (userIndex === -1) {
      throw new Error('User not found');
    }
    
    users[userIndex] = { ...users[userIndex], ...updates };
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    
    // Update current session if it's the same user
    const currentUser = getCurrentUser();
    if (currentUser && currentUser.id === userId) {
      const updatedSession = { ...currentUser, ...updates };
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updatedSession));
    }
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Initialize default users on module load
initializeDefaultUsers();
