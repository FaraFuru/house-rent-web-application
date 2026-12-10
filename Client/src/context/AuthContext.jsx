import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('hh_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem('hh_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      localStorage.setItem('hh_user', JSON.stringify(data.user));
      return data.user;
    } catch {
      localStorage.removeItem('hh_token');
      localStorage.removeItem('hh_user');
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('hh_token', data.token);
    localStorage.setItem('hh_user', JSON.stringify(data.user));
    setUser(data.user);
    toast.success(data.message || 'Signed in successfully');
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('hh_token', data.token);
    localStorage.setItem('hh_user', JSON.stringify(data.user));
    setUser(data.user);
    toast.success(data.message || 'Account created!');
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('hh_token');
    localStorage.removeItem('hh_user');
    setUser(null);
    toast.success('Signed out');
  };

  const toggleSavedProperty = async (propertyId) => {
    if (!user) {
      toast.error('Please sign in to save favorite properties');
      return false;
    }
    const { data } = await api.post(`/auth/saved-properties/${propertyId}`);
    const updated = { ...user, savedProperties: data.savedProperties };
    setUser(updated);
    localStorage.setItem('hh_user', JSON.stringify(updated));
    toast.success(data.saved ? 'Saved to favorites' : 'Removed from favorites');
    return data.saved;
  };

  const saveSearch = async (searchPayload) => {
    if (!user) {
      toast.error('Sign in to save your search filters');
      return null;
    }
    const { data } = await api.post('/auth/saved-searches', searchPayload);
    const updated = { ...user, savedSearches: data.savedSearches };
    setUser(updated);
    localStorage.setItem('hh_user', JSON.stringify(updated));
    toast.success('Search criteria saved!');
    return data.savedSearches;
  };

  const deleteSavedSearch = async (searchId) => {
    const { data } = await api.delete(`/auth/saved-searches/${searchId}`);
    const updated = { ...user, savedSearches: data.savedSearches };
    setUser(updated);
    localStorage.setItem('hh_user', JSON.stringify(updated));
    toast.success('Saved search removed');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        refreshUser,
        toggleSavedProperty,
        saveSearch,
        deleteSavedSearch,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
