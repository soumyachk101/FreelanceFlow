import axios, { type AxiosInstance, type InternalAxiosRequestConfig } from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

const apiClient: AxiosInstance = axios.create({
 baseURL: API_BASE_URL,
 headers: {
 "Content-Type": "application/json",
 },
});

let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
 accessToken = token;
 if (token) {
 apiClient.defaults.headers.common["Authorization"] = `Bearer ${token}`;
 } else {
 delete apiClient.defaults.headers.common["Authorization"];
 }
}

apiClient.interceptors.request.use(
 (config: InternalAxiosRequestConfig) => {
 if (accessToken) {
 config.headers.Authorization = `Bearer ${accessToken}`;
 }
 return config;
 },
 (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
 (response) => response,
 (error) => {
 if (error.response?.status === 401) {
 setAccessToken(null);
 window.location.href = "/auth/login";
 }
 return Promise.reject(error);
 }
);

export default apiClient;
