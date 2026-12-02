import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

// Response interceptor for global error handling
API.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { status } = error?.response || {};

    if (status === 401 || status === 403) {
      // Clear any localStorage tokens on auth failure
      localStorage.removeItem("token");
      localStorage.removeItem("lms_token");
      localStorage.removeItem("currentUser");
      localStorage.removeItem("user");

      // Only redirect to login if not already on login page
      if (typeof window !== "undefined" && !window.location.pathname.includes("/login")) {
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);

export default API;
