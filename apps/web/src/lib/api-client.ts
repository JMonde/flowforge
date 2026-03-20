// ============================================
// API Client for FlowForge
// ============================================

import axios from 'axios';
import type {
  Pipeline,
  PipelineCreate,
  PipelineUpdate,
  PipelineListResponse,
  PipelineRun,
  NodeExecution,
  NodeTypeInfo,
  MetricsResponse,
  LogsResponse,
  StreamEvent,
  User,
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  HealthResponse,
} from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1';

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
apiClient.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Handle auth errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('auth_token');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ============================================
// Authentication API
// ============================================

export const authApi = {
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/auth/login', data);
    if (response.data.token) {
      localStorage.setItem('auth_token', response.data.token);
    }
    return response.data;
  },

  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/auth/register', data);
    if (response.data.token) {
      localStorage.setItem('auth_token', response.data.token);
    }
    return response.data;
  },

  logout: async (): Promise<void> => {
    await apiClient.post('/auth/logout');
    localStorage.removeItem('auth_token');
  },

  getCurrentUser: async (): Promise<User> => {
    const response = await apiClient.get<User>('/auth/me');
    return response.data;
  },
};

// ============================================
// Pipelines API
// ============================================

export const pipelinesApi = {
  list: async (params?: { status?: string; limit?: number; offset?: number }): Promise<PipelineListResponse> => {
    const response = await apiClient.get<PipelineListResponse>('/pipelines', { params });
    return response.data;
  },

  get: async (pipelineId: string): Promise<Pipeline> => {
    const response = await apiClient.get<Pipeline>(`/pipelines/${pipelineId}`);
    return response.data;
  },

  create: async (data: PipelineCreate): Promise<Pipeline> => {
    const response = await apiClient.post<Pipeline>('/pipelines', data);
    return response.data;
  },

  update: async (pipelineId: string, data: PipelineUpdate): Promise<Pipeline> => {
    const response = await apiClient.put<Pipeline>(`/pipelines/${pipelineId}`, data);
    return response.data;
  },

  delete: async (pipelineId: string): Promise<void> => {
    await apiClient.delete(`/pipelines/${pipelineId}`);
  },

  validate: async (pipelineId: string): Promise<{ valid: boolean; errors: string[]; warnings: string[] }> => {
    const response = await apiClient.post(`/pipelines/${pipelineId}/validate`);
    return response.data;
  },

  deploy: async (pipelineId: string, data?: { version?: number }): Promise<any> => {
    const response = await apiClient.post(`/pipelines/${pipelineId}/deploy`, data);
    return response.data;
  },

  stop: async (pipelineId: string): Promise<any> => {
    const response = await apiClient.post(`/pipelines/${pipelineId}/stop`);
    return response.data;
  },

  execute: async (pipelineId: string, data?: { triggerType?: string }): Promise<PipelineRun> => {
    const response = await apiClient.post<PipelineRun>(`/pipelines/${pipelineId}/execute`, data);
    return response.data;
  },

  getRuns: async (pipelineId: string, limit?: number): Promise<PipelineRun[]> => {
    const response = await apiClient.get<PipelineRun[]>(`/pipelines/${pipelineId}/runs`, { params: { limit } });
    return response.data;
  },

  getRun: async (pipelineId: string, runId: string): Promise<PipelineRun> => {
    const response = await apiClient.get<PipelineRun>(`/pipelines/${pipelineId}/runs/${runId}`);
    return response.data;
  },

  replayRun: async (pipelineId: string, runId: string, data?: any): Promise<PipelineRun> => {
    const response = await apiClient.post<PipelineRun>(`/pipelines/${pipelineId}/runs/${runId}/replay`, data);
    return response.data;
  },

  getNodeExecutions: async (pipelineId: string, runId: string): Promise<NodeExecution[]> => {
    const response = await apiClient.get<NodeExecution[]>(`/pipelines/${pipelineId}/runs/${runId}/nodes`);
    return response.data;
  },
};

// ============================================
// Nodes API
// ============================================

export const nodesApi = {
  listTypes: async (): Promise<NodeTypeInfo[]> => {
    const response = await apiClient.get<NodeTypeInfo[]>('/nodes');
    return response.data;
  },

  getType: async (nodeType: string): Promise<NodeTypeInfo> => {
    const response = await apiClient.get<NodeTypeInfo>(`/nodes/${nodeType}/schema`);
    return response.data;
  },

  test: async (nodeType: string, config: any): Promise<{ success: boolean; outputData: any }> => {
    const response = await apiClient.post(`/nodes/${nodeType}/test`, { config });
    return response.data;
  },
};

// ============================================
// Metrics API
// ============================================

export const metricsApi = {
  getThroughput: async (params?: { pipeline_id?: string; start_time?: string; end_time?: string }): Promise<MetricsResponse> => {
    const response = await apiClient.get<MetricsResponse>('/metrics/throughput', { params });
    return response.data;
  },

  getLatency: async (params?: { pipeline_id?: string; start_time?: string; end_time?: string }): Promise<MetricsResponse> => {
    const response = await apiClient.get<MetricsResponse>('/metrics/latency', { params });
    return response.data;
  },

  getErrors: async (params?: { pipeline_id?: string; start_time?: string; end_time?: string }): Promise<MetricsResponse> => {
    const response = await apiClient.get<MetricsResponse>('/metrics/errors', { params });
    return response.data;
  },
};

// ============================================
// Logs API
// ============================================

export const logsApi = {
  get: async (params?: { pipeline_id?: string; level?: string; limit?: number }): Promise<LogsResponse> => {
    const response = await apiClient.get<LogsResponse>('/logs', { params });
    return response.data;
  },
};

// ============================================
// Events API
// ============================================

export const eventsApi = {
  get: async (params: { pipeline_id: string; limit?: number; offset?: number }): Promise<StreamEvent[]> => {
    const response = await apiClient.get<StreamEvent[]>('/events', { params });
    return response.data;
  },
};

// ============================================
// Health API
// ============================================

export const healthApi = {
  check: async (): Promise<HealthResponse> => {
    const response = await apiClient.get<HealthResponse>('/health');
    return response.data;
  },
};

export default apiClient;
