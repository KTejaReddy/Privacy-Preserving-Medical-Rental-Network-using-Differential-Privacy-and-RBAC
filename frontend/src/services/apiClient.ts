import axios from 'axios';

// The environment variable dictates if we use real APIs or mock data
const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK_DATA !== 'false';
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Mock Service Factory
// All services should implement this pattern to allow instant switching between Mock and Real APIs
export function createService<T, K>(
  mockImplementation: T,
  realImplementation: K
): T | K {
  return USE_MOCK_DATA ? mockImplementation : realImplementation;
}

// Example Generic Response format expected by the frontend
export interface ApiResponse<T> {
  data: T;
  message?: string;
  meta?: {
    total: number;
    page: number;
    size: number;
  };
}
