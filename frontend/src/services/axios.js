import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/instructor",
  withCredentials: true, // Crucial for cookie-based sessions (MERN token)
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor to attach Authorization header if a token is present in localStorage
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token") || localStorage.getItem("lms_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default API;
