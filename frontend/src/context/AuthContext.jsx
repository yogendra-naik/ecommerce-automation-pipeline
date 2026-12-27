import { createContext, useCallback, useEffect, useState } from 'react';
import { authService } from '../services/authService';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('cloudcart_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const profile = await authService.getProfile();
      setUser(profile);
    } catch {
      localStorage.removeItem('cloudcart_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
    };
    window.addEventListener('cloudcart:unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('cloudcart:unauthorized', handleUnauthorized);
    };
  }, []);

  const login = async (credentials) => {
    const { user: loggedInUser, token } = await authService.login(credentials);
    localStorage.setItem('cloudcart_token', token);
    setUser(loggedInUser);
    return loggedInUser;
  };

  const register = async (payload) => {
    const { user: registeredUser, token } = await authService.register(payload);
    localStorage.setItem('cloudcart_token', token);
    setUser(registeredUser);
    return registeredUser;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      // Ignore network/401 errors during logout
    } finally {
      localStorage.removeItem('cloudcart_token');
      setUser(null);
    }
  };

  const updateProfile = async (payload) => {
    const updated = await authService.updateProfile(payload);
    setUser(updated);
    return updated;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        updateProfile,
        refreshProfile: loadUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
