import { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AppContext = createContext();

const AppContextProvider = ({ children }) => {
  const backendUrl = import.meta.env.VITE_BACKEND_URL;

  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [problems, setProblems] = useState([]);

  const login = async (email, password) => {
    const { data } = await axios.post(`${backendUrl}/api/auth/login`, { email, password });
    if (data.success) {
      localStorage.setItem('token', data.token);
      setToken(data.token);
    }
    return data;
  };

  const register = async (name, email, password) => {
    const { data } = await axios.post(`${backendUrl}/api/auth/register`, { name, email, password });
    if (data.success) {
      localStorage.setItem('token', data.token);
      setToken(data.token);
    }
    return data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken('');
  };

  const getProblems = async () => {
    const { data } = await axios.get(`${backendUrl}/api/problems`);
    if (data.success) setProblems(data.problems);
  };

  useEffect(() => {
    getProblems();
  }, []);

  const value = { backendUrl, token, login, register, logout, problems };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export default AppContextProvider;
