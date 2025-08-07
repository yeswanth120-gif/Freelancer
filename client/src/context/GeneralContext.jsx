import React, { createContext, useContext, useState } from 'react';

const GeneralContext = createContext();

export const useGeneralContext = () => {
  const context = useContext(GeneralContext);
  if (!context) {
    throw new Error('useGeneralContext must be used within a GeneralContextProvider');
  }
  return context;
};

export const GeneralContextProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userType, setUserType] = useState(''); // 'client', 'freelancer', 'admin'
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);

  const login = (userData) => {
    setUser(userData);
    setIsAuthenticated(true);
    setUserType(userData.userType);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    setUserType('');
    localStorage.removeItem('user');
  };

  const value = {
    user,
    setUser,
    isAuthenticated,
    setIsAuthenticated,
    userType,
    setUserType,
    projects,
    setProjects,
    loading,
    setLoading,
    login,
    logout
  };

  return (
    <GeneralContext.Provider value={value}>
      {children}
    </GeneralContext.Provider>
  );
};
