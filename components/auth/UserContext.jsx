'use client';
import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

// Configure axios to send cookies with requests
axios.defaults.withCredentials = true;

const UserContext = createContext();

export function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      console.log('UserContext: Checking auth status...');
      const response = await axios.get('/api/auth/verify', {
        timeout: 10000 // 10 second timeout
      });
      console.log('UserContext: Auth verify response:', response.data);
      
      if (response.data.user) {
        console.log('UserContext: Setting user:', response.data.user.email);
        setUser(response.data.user);
        console.log('UserContext: User authenticated:', response.data.user.email);
      } else {
        console.log('UserContext: No user found in auth response');
        setUser(null);
      }
    } catch (error) {
      console.log('UserContext: Auth check failed:', error.response?.status, error.response?.data);
      console.log('UserContext: Auth check error details:', error.message);
      
      // If it's a 401 error, clear user state
      if (error.response?.status === 401) {
        console.log('UserContext: 401 error, clearing user state');
        setUser(null);
      } else if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
        // Timeout error - keep current state but log
        console.log('UserContext: Auth check timeout, keeping current state');
      } else {
        // For other errors, clear user state
        console.error('UserContext: Auth check error:', error);
        setUser(null);
      }
    } finally {
      console.log('UserContext: Setting loading to false');
      setLoading(false);
    }
  };

  const login = async (credentials) => {
    try {
      console.log('UserContext: Attempting login...');
      const response = await axios.post('/api/auth/login', credentials);
      console.log('UserContext: Login response:', response.data);
      
      // Check if response has user data (either as user object or direct properties)
      if (response.data.user || response.data._id) {
        const userData = response.data.user || response.data;
        setUser(userData);
        console.log('UserContext: Login successful, user set:', userData.email);
        return { success: true, user: userData };
      } else {
        console.log('UserContext: No user data in response:', response.data);
        return { success: false, error: 'Login failed - no user data received' };
      }
    } catch (error) {
      console.error('UserContext: Login error:', error.response?.data || error.message);
      return { success: false, error: error.response?.data?.error || 'Login failed' };
    }
  };

  const logout = async () => {
    try {
      console.log('UserContext: Attempting logout...');
      await axios.post('/api/auth/logout');
      setUser(null);
      console.log('UserContext: Logout successful');
      return { success: true };
    } catch (error) {
      console.error('UserContext: Logout error:', error.response?.data || error.message);
      setUser(null);
      return { success: true }; // Still clear local state
    }
  };

  const register = async (userData) => {
    try {
      console.log('UserContext: Attempting registration...');
      const response = await axios.post('/api/auth/register', userData);
      console.log('UserContext: Register response:', response.data);
      
      // Check if response has user data (either as user object or direct properties)
      if (response.data.user || response.data._id) {
        const userData = response.data.user || response.data;
        setUser(userData);
        console.log('UserContext: Registration successful, user set:', userData.email);
        return { success: true, user: userData };
      } else {
        console.log('UserContext: No user data in response:', response.data);
        return { success: false, error: 'Registration failed - no user data received' };
      }
    } catch (error) {
      console.error('UserContext: Register error:', error.response?.data || error.message);
      return { success: false, error: error.response?.data?.error || 'Registration failed' };
    }
  };

  console.log('UserContext: Current state - loading:', loading, 'user:', user ? user.email : 'null');

  return (
    <UserContext.Provider value={{ user, loading, login, logout, register, checkAuthStatus }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
} 