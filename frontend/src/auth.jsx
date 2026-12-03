import { createContext, useContext, useState } from 'react';
import api, { clearSession, getSession, saveSession } from './api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(getSession);

  const login = async (username, password) => {
    const { data } = await api.post('/auth/login', { username, password });
    saveSession(data);
    setSession(data);
  };
  const logout = () => {
    clearSession();
    setSession(null);
  };

  return <AuthContext.Provider value={{ session, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
