import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('bw_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('bw_token');
    if (token && !user) {
      setLoading(true);
      api.get('/auth/me')
        .then((res) => {
          setUser(res.data);
          localStorage.setItem('bw_user', JSON.stringify(res.data));
        })
        .catch(() => {
          localStorage.removeItem('bw_token');
          localStorage.removeItem('bw_user');
          setUser(null);
        })
        .finally(() => setLoading(false));
    }
  }, [user]);

  const login = (token, userData) => {
    localStorage.setItem('bw_token', token);
    localStorage.setItem('bw_user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('bw_token');
    localStorage.removeItem('bw_user');
    setUser(null);
  };

  const isAdmin = user?.role === 'ROLE_ADMIN';
  const isAuthenticated = Boolean(user && localStorage.getItem('bw_token'));

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, isAdmin, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
