import axios from "axios";

const baseURL = import.meta.env.VITE_API_BASE_URL;

const options = {
  baseURL,
  withCredentials: true,
  timeout: 10000,
};

const API = axios.create(options);

export const APIRefresh = axios.create(options);
APIRefresh.interceptors.response.use((response) => response);

API.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { config, response } = error;
    if (!response || !config) {
      return Promise.reject({
        message:
          "Network error: Unable to reach the server. Please try again later.",
        originalError: error,
      });
    }

    const { data, status } = response;
    const prevRequest = config;

    if (data.errorCode === "AUTH_INVALID_SESSION") {
      window.location.reload();
    }

    if (
      !prevRequest.retry &&
      data.errorCode === "AUTH_INVALID_ACCESS_TOKEN" &&
      status === 401
    ) {
      prevRequest.retry = true;
      await APIRefresh.get("/auth/refresh");
      return APIRefresh(prevRequest);
    }

    return Promise.reject({
      ...data,
    });
  }
);

export default API;
