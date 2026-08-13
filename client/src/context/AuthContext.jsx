import { createContext, useContext, useState, useEffect } from 'react';
import { loginUser, registerUser, getMe } from '../api/endpoints';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // On first load, restore session from stored token
  useEffect(() => {
    const bootstrap = async () => {
      const token = localStorage.getItem('fixnest_token');
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const { data } = await getMe();
        setUser(data.data);
      } catch {
        localStorage.removeItem('fixnest_token');
        localStorage.removeItem('fixnest_user');
      } finally {
        setLoading(false);
      }
    };
    bootstrap();
  }, []);

  const login = async (credentials) => {
    setError('');
    try {
      const { data } = await loginUser(credentials);
      localStorage.setItem('fixnest_token', data.token);
      localStorage.setItem('fixnest_user', JSON.stringify(data.data));
      setUser(data.data);
      return { success: true, user: data.data };
    } catch (err) {
      const message = err.response?.data?.message || 'Login failed';
      setError(message);
      return { success: false, message };
    }
  };

  const register = async (payload) => {
    setError('');
    try {
      const { data } = await registerUser(payload);
      localStorage.setItem('fixnest_token', data.token);
      localStorage.setItem('fixnest_user', JSON.stringify(data.data));
      setUser(data.data);
      return { success: true, user: data.data };
    } catch (err) {
      const message = err.response?.data?.message || 'Registration failed';
      setError(message);
      return { success: false, message };
    }
  };

  const logout = () => {
    localStorage.removeItem('fixnest_token');
    localStorage.removeItem('fixnest_user');
    setUser(null);
  };

  const updateUserInContext = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('fixnest_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, error, login, register, logout, updateUserInContext, isAuthenticated: !!user }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};
