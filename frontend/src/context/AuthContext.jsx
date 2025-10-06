// src/context/AuthContext.jsx
import { createContext, useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { logoutUser } from '../api/authApi'; // Import the new function

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); 
  const navigate = useNavigate();

  useEffect(() => {
    // MODIFIED: The token is not in localStorage, so we just check for user details
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = (userData) => {
    // MODIFIED: We only store non-sensitive user data now. The token is in the cookie.
    const userDetails = {
        user_id: userData.user_id,
        username: userData.username,
        email: userData.email,
        role: userData.role,
    };
    localStorage.setItem('user', JSON.stringify(userDetails));
    setUser(userDetails);
    if (userData.role === 'admin') {
        navigate('/admin/dashboard');
    } else {
        navigate('/dashboard');
    }
  };

  // MODIFIED: Logout is now an async function that calls the backend
  const logout = async () => {
    try {
      await logoutUser(); // Call the API to clear the cookie
    } catch (error) {
      console.error("Logout failed", error);
    } finally {
      localStorage.removeItem('user');
      setUser(null);
      navigate('/login');
    }
  };

  const value = { user, login, logout, isAuthenticated: !!user, loading };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};