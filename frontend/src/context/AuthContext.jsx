import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi, getToken, setToken } from '../services/api';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  async function signup(email, password, fullName) {
    const response = await authApi.signup(email, password, fullName);
    return response;
  }

  async function login(email, password, expectedRole) {
    const response = await authApi.login(email, password, expectedRole);
    if (expectedRole && response?.user?.role !== expectedRole) {
      throw new Error(
        expectedRole === 'admin'
          ? 'Access denied. Admin credentials required.'
          : 'Access denied. Please use the Admin Login portal for admin accounts.'
      );
    }
    setToken(response.token);
    setCurrentUser(response.user);
    setUserData(response.user);
    return response;
  }

  function logout() {
    setToken(null);
    setCurrentUser(null);
    setUserData(null);
    return Promise.resolve();
  }

  async function reloadUserData() {
    const user = await authApi.me();
    setCurrentUser(user);
    setUserData(user);
    return user;
  }

  useEffect(() => {
    const restoreSession = async () => {
      const token = getToken();
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const user = await authApi.me();
        setCurrentUser(user);
        setUserData(user);
      } catch {
        setToken(null);
        setCurrentUser(null);
        setUserData(null);
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  const value = {
    currentUser,
    userData,
    userRole: userData?.role || null,
    profileCompleted: userData?.profileCompleted || false,
    loading,
    login,
    signup,
    logout,
    reloadUserData,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
