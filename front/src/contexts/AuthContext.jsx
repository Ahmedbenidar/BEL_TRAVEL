import React, { createContext, useContext, useEffect, useState } from 'react';
import * as api from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('agc_user'));
    } catch (e) {
      return null;
    }
  });

  useEffect(() => {
    if (user) localStorage.setItem('agc_user', JSON.stringify(user));
    else localStorage.removeItem('agc_user');
  }, [user]);

  const login = async ({ email, motDePasse }) => {
    try {
      const ok = await api.loginUtilisateur(email, motDePasse);
      if (!ok) return null;
      const fetched = await api.fetchUtilisateurByEmail(email);
      setUser(fetched);
      return fetched;
    } catch (e) {
      console.error('Login error', e);
      return null;
    }
  };

  const register = async (payload) => {
    try {
      const created = await api.registerUtilisateur(payload);
      if (created && created.email) {
        const ok = await api.loginUtilisateur(created.email, payload.motDePasse);
        if (!ok) return null;
        const fetched = await api.fetchUtilisateurByEmail(created.email);
        setUser(fetched);
        return fetched;
      }
      return null;
    } catch (e) {
      console.error('Register error', e);
      return null;
    }
  };

  const loginWithGoogle = async (credential) => {
    try {
      const fetched = await api.googleAuth(credential);
      if (fetched && fetched.email) {
        setUser(fetched);
        return fetched;
      }
      return null;
    } catch (e) {
      console.error('Google login error', e);
      return null;
    }
  };

  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout, register, loginWithGoogle }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
