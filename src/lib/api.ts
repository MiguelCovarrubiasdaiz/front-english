import { ApiResponse, ApiError, PaginatedResponse, PaginationParams, SortParams } from '@/types';


const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

class ApiClient {
  private baseURL: string;
  private token: string | null = null;

  constructor(baseURL: string) {
    this.baseURL = baseURL;

    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('token');
    }
  }

  setToken(token: string | null) {
    // Trim whitespace from token
    this.token = token ? token.trim() : null;
    if (typeof window !== 'undefined') {
      if (this.token) {
        localStorage.setItem('token', this.token);
      } else {
        localStorage.removeItem('token');
      }
    }
  }

  clearToken() {
    this.token = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
    }
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    const data = await response.json();

    if (!response.ok) {
      // If it's an auth error, clear the token
      if (response.status === 401) {
        this.clearToken();
      }

      const error: ApiError = {
        message: data.error || data.message || 'An error occurred',
        errors: data.errors,
        status: response.status,
      };
      throw error;
    }

    return data;
  }

  private buildURL(endpoint: string, params?: Record<string, any>): string {
    const url = new URL(`${this.baseURL}${endpoint}`);

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          url.searchParams.append(key, String(value));
        }
      });
    }

    return url.toString();
  }

  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    return headers;
  }

  async get<T>(endpoint: string, params?: Record<string, any>): Promise<T> {
    const response = await fetch(this.buildURL(endpoint, params), {
      method: 'GET',
      headers: this.getHeaders(),
    });

    return this.handleResponse<T>(response);
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    const response = await fetch(this.buildURL(endpoint), {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });

    return this.handleResponse<T>(response);
  }

  async put<T>(endpoint: string, data?: any): Promise<T> {
    const response = await fetch(this.buildURL(endpoint), {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });

    return this.handleResponse<T>(response);
  }

  async patch<T>(endpoint: string, data?: any): Promise<T> {
    const response = await fetch(this.buildURL(endpoint), {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });

    return this.handleResponse<T>(response);
  }

  async delete<T>(endpoint: string): Promise<T> {
    const response = await fetch(this.buildURL(endpoint), {
      method: 'DELETE',
      headers: this.getHeaders(),
    });

    return this.handleResponse<T>(response);
  }

  // Helper methods for paginated requests
  async getPaginated<T>(
    endpoint: string,
    params?: PaginationParams & SortParams & Record<string, any>
  ): Promise<PaginatedResponse<T>> {
    return this.get<PaginatedResponse<T>>(endpoint, params);
  }

  auth = {
    register: (data: { email: string; password: string; name: string }) =>
      this.post('/auth/register', data),

    login: (data: { email: string; password: string }) =>
      this.post('/auth/login', data),

    getMe: () => this.get('/auth/me'),

    getProfile: () => this.get('/auth/profile'),

    updateProfile: (data: {
      name?: string;
      email?: string;
      weeklyGoalMinutes?: number;
      proficiencyLevel?: string;
      techStack?: string;
      learningFocus?: string;
    }) => this.put('/auth/profile', data),

    changePassword: (data: {
      currentPassword: string;
      newPassword: string;
    }) => this.put('/auth/change-password', data),
  };

  calendar = {
    getEvents: (params?: { startDate?: string; endDate?: string }) => {
      const query = params ? '?' + new URLSearchParams(params).toString() : '';
      return this.get(`/calendar${query}`);
    },

    createEvent: (data: any) => this.post('/calendar', data),

    updateEvent: (id: string, data: any) => this.put(`/calendar/${id}`, data),

    deleteEvent: (id: string) => this.delete(`/calendar/${id}`),
  };

  progress = {
    getLogs: (params?: { startDate?: string; endDate?: string; activityType?: string }) => {
      const query = params ? '?' + new URLSearchParams(params).toString() : '';
      return this.get(`/progress${query}`);
    },

    createLog: (data: any) => this.post('/progress', data),

    updateLog: (id: string, data: any) => this.put(`/progress/${id}`, data),

    deleteLog: (id: string) => this.delete(`/progress/${id}`),

    getSummary: (params?: { startDate?: string; endDate?: string }) => {
      const query = params ? '?' + new URLSearchParams(params).toString() : '';
      return this.get(`/progress/summary${query}`);
    },
  };

  vocabulary = {
    getWords: (params?: { search?: string; isMastered?: string; needsReview?: string }) => {
      const query = params ? '?' + new URLSearchParams(params).toString() : '';
      return this.get(`/vocabulary${query}`);
    },

    createWord: (data: any) => this.post('/vocabulary', data),

    updateWord: (id: string, data: any) => this.put(`/vocabulary/${id}`, data),

    deleteWord: (id: string) => this.delete(`/vocabulary/${id}`),

    reviewWord: (id: string, confidence: number) =>
      this.post(`/vocabulary/${id}/review`, { confidence }),

    getReviewWords: (limit?: number) => {
      const query = limit ? `?limit=${limit}` : '';
      return this.get(`/vocabulary/review${query}`);
    },
  };

  diary = {
    getEntries: (params?: { startDate?: string; endDate?: string; search?: string }) => {
      const query = params ? '?' + new URLSearchParams(params).toString() : '';
      return this.get(`/diary${query}`);
    },

    getEntry: (id: string) => this.get(`/diary/${id}`),

    createEntry: (data: any) => this.post('/diary', data),

    updateEntry: (id: string, data: any) => this.put(`/diary/${id}`, data),

    deleteEntry: (id: string) => this.delete(`/diary/${id}`),

    exportToPdf: (params?: { startDate?: string; endDate?: string }) => {
      const query = params ? '?' + new URLSearchParams(params).toString() : '';
      return this.get(`/diary/export/pdf${query}`);
    },
  };

  practice = {
    getTemplates: (category?: string) => {
      const query = category ? `?category=${category}` : '';
      return this.get(`/practice/templates${query}`);
    },

    getTemplate: (id: string) => this.get(`/practice/templates/${id}`),

    getRandomPrompt: (id: string) => this.get(`/practice/templates/${id}/random-prompt`),

    getSessions: (params?: { sessionType?: string; startDate?: string; endDate?: string }) => {
      const query = params ? '?' + new URLSearchParams(params).toString() : '';
      return this.get(`/practice/sessions${query}`);
    },

    createSession: (data: any) => this.post('/practice/sessions', data),

    updateSession: (id: string, data: any) => this.put(`/practice/sessions/${id}`, data),

    deleteSession: (id: string) => this.delete(`/practice/sessions/${id}`),
  };

  stats = {
    getDashboard: () => this.get('/stats/dashboard'),

    getProgressHistory: (weeks?: number) => {
      const query = weeks ? `?weeks=${weeks}` : '';
      return this.get(`/stats/progress-history${query}`);
    },

    getVocabularyGrowth: (months?: number) => {
      const query = months ? `?months=${months}` : '';
      return this.get(`/stats/vocabulary-growth${query}`);
    },

    getActivityDistribution: (params?: { startDate?: string; endDate?: string }) => {
      const query = params ? '?' + new URLSearchParams(params).toString() : '';
      return this.get(`/stats/activity-distribution${query}`);
    },
  };
}

export const api = new ApiClient(API_BASE_URL);
export type { ApiResponse };