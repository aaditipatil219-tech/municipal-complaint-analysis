import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in on mount
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    if (token && storedUser) {
      setUser(JSON.parse(storedUser));
      setIsAuthenticated(true);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      // Refresh profile from server to pick up latest points/workStatus
      (async () => {
        try {
          const resp = await axios.get('/api/auth/profile');
          setUser(resp.data);
          localStorage.setItem('user', JSON.stringify(resp.data));
        } catch (e) {
          // ignore; keep local data
        }
      })();
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const response = await axios.post('/api/auth/login', { email, password });
      const { token, user: userData } = response.data;
      
      localStorage.setItem('token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      // fetch fresh profile (to include points, workStatus)
      try {
        const profile = await axios.get('/api/auth/profile');
        localStorage.setItem('user', JSON.stringify(profile.data));
        setUser(profile.data);
      } catch (e) {
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
      }
      setIsAuthenticated(true);
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Login failed' 
      };
    }
  };

  const signup = async (name, email, password, role = 'citizen', workRole = null) => {
    try {
      const response = await axios.post('/api/auth/signup', { 
        name, 
        email, 
        password, 
        role,
        workRole
      });
      const { token, user: userData } = response.data;
      
      localStorage.setItem('token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      // fetch profile to ensure consistent data
      try {
        const profile = await axios.get('/api/auth/profile');
        localStorage.setItem('user', JSON.stringify(profile.data));
        setUser(profile.data);
      } catch (e) {
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
      }
      setIsAuthenticated(true);
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Signup failed' 
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
    setIsAuthenticated(false);
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

