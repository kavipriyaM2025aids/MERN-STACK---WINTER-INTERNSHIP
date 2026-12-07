import axios from "axios";

export const API_ORIGIN = import.meta.env.VITE_API_ORIGIN || "http://localhost:5000";
export const API_BASE_URL = import.meta.env.VITE_API_URL || `${API_ORIGIN}/api`;

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true
});

export default api;
