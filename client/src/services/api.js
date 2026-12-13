import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const isRequestCanceled = (error) =>
  axios.isCancel(error) || error?.code === 'ERR_CANCELED';

/**
 * Extracts a clean, user-friendly error message from an Axios error response.
 */
export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.code === 'ECONNABORTED') {
    return 'Request timed out. Please check if the server is running.';
  }
  if (error?.message === 'Network Error') {
    return 'Cannot reach the server. Please verify the backend is running.';
  }
  return error?.message || fallback;
};

export const extractApplicationsList = (payload) => {
  if (!payload || !Array.isArray(payload.data)) {
    throw new Error('Unexpected response format received from the server.');
  }
  return payload.data;
};

export const extractApplicationItem = (payload) => {
  if (!payload || !payload.data || typeof payload.data !== 'object' || !payload.data._id) {
    throw new Error('Unexpected application data format received from the server.');
  }
  return payload.data;
};

export const getApplications = async (params = {}, { signal } = {}) => {
  const cleanParams = {};
  if (params.search && params.search.trim()) {
    cleanParams.search = params.search.trim();
  }
  if (params.status && params.status !== 'All') {
    cleanParams.status = params.status;
  }
  if (params.sort) {
    cleanParams.sort = params.sort;
  }

  const response = await apiClient.get('/applications', { params: cleanParams, signal });
  return response.data;
};

export const getApplicationById = async (id, { signal } = {}) => {
  const response = await apiClient.get(`/applications/${id}`, { signal });
  return response.data;
};

export const createApplication = async (payload) => {
  const response = await apiClient.post('/applications', payload);
  return response.data;
};

export const updateApplication = async (id, payload) => {
  const response = await apiClient.put(`/applications/${id}`, payload);
  return response.data;
};

export const deleteApplication = async (id) => {
  const response = await apiClient.delete(`/applications/${id}`);
  return response.data;
};

export default apiClient;
