import React, { createContext, useState, useContext, useEffect } from 'react';
import axiosInstance from '../utils/axios';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  roomNumber?: string;
  roomType?: string;
  joiningDate?: Date;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string, role: 'admin' | 'user') => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));

  useEffect(() => {
    if (token) {
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
  }, [token]);

  const login = async (email: string, password: string, role: 'admin' | 'user') => {
    try {
      console.log('Login attempt:', { email, role }); // Debug log

      const response = await axiosInstance.post('/api/auth/login', {
        email,
        password,
        role
      });

      console.log('Login response:', response.data); // Debug log

      const { token: newToken, user: userData } = response.data;
      
      if (!newToken || !userData) {
        throw new Error('Invalid response from server');
      }

      localStorage.setItem('token', newToken);
      setToken(newToken);
      setUser(userData);
      
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;

      return response.data;
    } catch (error: any) {
      console.error('Login error:', error);
      throw new Error(error.response?.data?.message || 'Login failed');
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    delete axiosInstance.defaults.headers.common['Authorization'];
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      login,
      logout,
      isAuthenticated: !!token,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;