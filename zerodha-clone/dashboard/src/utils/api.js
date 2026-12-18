// API Configuration - shared across the dashboard app
const API_BASE_URL = process.env.REACT_APP_API_URL || "";

// Get stored auth token
export const getToken = () => {
  return localStorage.getItem("zerodha_token");
};

// Get stored user info
export const getUser = () => {
  const user = localStorage.getItem("zerodha_user");
  return user ? JSON.parse(user) : null;
};

// Save auth data
export const saveAuth = (token, user) => {
  localStorage.setItem("zerodha_token", token);
  localStorage.setItem("zerodha_user", JSON.stringify(user));
};

// Clear auth data (logout)
export const clearAuth = () => {
  localStorage.removeItem("zerodha_token");
  localStorage.removeItem("zerodha_user");
};

// Check if user is authenticated
export const isAuthenticated = () => {
  return !!getToken();
};

// Create authenticated axios config
export const authHeaders = () => {
  const token = getToken();
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

export default API_BASE_URL;
