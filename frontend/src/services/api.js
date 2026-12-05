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
    const url = error?.config?.url || "";

    // Don't hijack auth form submissions — let the calling code show the error.
    const isAuthAttempt =
      url.includes("/user/login") ||
      url.includes("/user/register") ||
      url.includes("/user/send-otp") ||
      url.includes("/user/forgot-password") ||
      url.includes("/user/reset-password");

    if ((status === 401 || status === 403) && !isAuthAttempt) {
      // Clear local auth state used by this app
      localStorage.removeItem("token");
      localStorage.removeItem("lms_token");
      localStorage.removeItem("lms_current_user");
      localStorage.removeItem("currentUser");
      localStorage.removeItem("user");

      // This SPA uses internal view state (no /login route). Send user to home.
      if (typeof window !== "undefined" && window.location.pathname !== "/") {
        window.location.href = "/";
      }
    }

    return Promise.reject(error);
  }
);

export default API;
