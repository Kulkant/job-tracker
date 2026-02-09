import axios from "axios";

const customFetch = axios.create({
  baseURL: `https://job-tracker-1-ta63.onrender.com/api/v1`,
});

customFetch.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers["Authorization"] = `Bearer ${token}`;
  }
  return config;
});

export default customFetch;
