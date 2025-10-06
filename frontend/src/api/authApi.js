import axiosInstance from './axiosInstance';

/**
 * Sends a POST request to the login endpoint.
 * @param {object} credentials - An object with { email, password }.
 * @returns {Promise<object>} The user data and token from the server.
 */
export const loginUser = async (credentials) => {
  const response = await axiosInstance.post('/auth/login', credentials);
  return response.data;
};

/**
 * Sends a POST request to the register endpoint.
 * @param {object} userData - An object with { username, email, password, adminSecret? }.
 * @returns {Promise<object>} The server's response.
 */
export const registerUser = async (userData) => {
  const response = await axiosInstance.post('/auth/register', userData);
  return response.data;
};

// NEW: Function to call the backend logout endpoint
export const logoutUser = async () => {
    const response = await axiosInstance.post('/auth/logout');
    return response.data;
};