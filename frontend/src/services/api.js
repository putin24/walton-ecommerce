import axios from 'axios';

export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1',
    withCredentials: true,
    timeout: 15000,
});

let refreshRequest;
api.interceptors.response.use(response => response, async error => {
    const original = error.config;
    const isAuthEndpoint = /\/auth\/(login|register|refresh|logout)/.test(original?.url || '');
    if (error.response?.status === 401 && original && !original._retried && !isAuthEndpoint) {
        original._retried = true;
        try {
            refreshRequest ||= axios.post(`${api.defaults.baseURL}/auth/refresh`, {}, { withCredentials: true }).finally(() => { refreshRequest = null; });
            await refreshRequest;
            return api(original);
        } catch { /* The caller handles an expired session. */ }
    }
    const message = error.response?.data?.message || error.message || 'Something went wrong';
    return Promise.reject(new Error(message));
});
