import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  headers: {
    'Content-Type': 'application/json',
  },
});

const extractMessage = (error: unknown): string => {
  if (!axios.isAxiosError(error)) return String(error);

  const data = error.response?.data;

  if (!data) return error.message || 'Erro desconhecido';

  // FastAPI validation error: { detail: [ { loc, msg, type } ] }
  if (Array.isArray(data.detail)) {
    return data.detail
      .map((d: { msg?: string; loc?: string[] }) => {
        const field = d.loc ? d.loc.filter(l => l !== 'body').join('.') : '';
        return field ? `${field}: ${d.msg}` : d.msg || 'Erro de validação';
      })
      .join(' | ');
  }

  // FastAPI HTTP error: { detail: "string" }
  if (typeof data.detail === 'string') return data.detail;

  if (typeof data.message === 'string') return data.message;
  if (typeof data === 'string') return data;

  return error.message || 'Erro desconhecido';
};

api.interceptors.response.use(
  (response) => response,
  (error) => {
    return Promise.reject(new Error(extractMessage(error)));
  }
);

export default api;