import {
  LoginRequest,
  AuthResponse,
  ImportBatch,
  ImportRowsResponse,
  ClientsResponse,
  DraftsResponse,
  EmailsResponse,
  DashboardStats,
  ListParams,
  EnrichmentResponse,
} from './types';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// Helper function for API calls
async function apiCall<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `API error: ${response.statusText}`);
  }

  return response.json();
}

// Auth API
export const authApi = {
  login: async (email: string, password: string): Promise<AuthResponse> => {
    const response = await apiCall<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (response.token) {
      localStorage.setItem('auth_token', response.token);
    }
    return response;
  },

  logout: () => {
    localStorage.removeItem('auth_token');
  },

  getCurrentUser: async () => {
    return apiCall('/api/auth/me', { method: 'GET' });
  },
};

// Dashboard API
export const dashboardApi = {
  getStats: async (): Promise<DashboardStats> => {
    return apiCall<DashboardStats>('/api/dashboard/stats', { method: 'GET' });
  },
};

// Imports API
export const importsApi = {
  list: async (params?: ListParams): Promise<ImportBatch[]> => {
    const query = new URLSearchParams();
    if (params?.page) query.append('page', params.page.toString());
    if (params?.page_size) query.append('page_size', params.page_size.toString());
    return apiCall<ImportBatch[]>(`/api/imports?${query}`, { method: 'GET' });
  },

  get: async (importId: string): Promise<ImportBatch> => {
    return apiCall<ImportBatch>(`/api/imports/${importId}`, { method: 'GET' });
  },

  listRows: async (importId: string, params?: ListParams): Promise<ImportRowsResponse> => {
    const query = new URLSearchParams();
    if (params?.page) query.append('page', params.page.toString());
    if (params?.page_size) query.append('page_size', params.page_size.toString());
    if (params?.search) query.append('search', params.search);
    if (params?.filters?.match_status)
      query.append('match_status', params.filters.match_status as string);
    if (params?.filters?.proposal_status)
      query.append('proposal_status', params.filters.proposal_status as string);
    return apiCall<ImportRowsResponse>(`/api/imports/${importId}/rows?${query}`, {
      method: 'GET',
    });
  },

  create: async (file: File, options?: Record<string, boolean>) => {
    const formData = new FormData();
    formData.append('file', file);
    if (options) {
      Object.entries(options).forEach(([key, value]) => {
        formData.append(key, String(value));
      });
    }

    const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
    const headers: HeadersInit = {};
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${BASE_URL}/api/imports`, {
      method: 'POST',
      headers,
      body: formData,
    });

    if (!response.ok) {
      throw new Error('Failed to upload import');
    }

    return response.json();
  },
};

// Clients API
export const clientsApi = {
  list: async (params?: ListParams): Promise<ClientsResponse> => {
    const query = new URLSearchParams();
    if (params?.page) query.append('page', params.page.toString());
    if (params?.page_size) query.append('page_size', params.page_size.toString());
    if (params?.search) query.append('search', params.search);
    if (params?.filters?.status) query.append('status', params.filters.status as string);
    return apiCall<ClientsResponse>(`/api/clients?${query}`, { method: 'GET' });
  },

  get: async (clientId: string): Promise<any> => {
    return apiCall(`/api/clients/${clientId}`, { method: 'GET' });
  },

  getEnrichment: async (clientId: string): Promise<EnrichmentResponse> => {
    return apiCall<EnrichmentResponse>(`/api/clients/${clientId}/enrichment`, {
      method: 'GET',
    });
  },

  getEmailHistory: async (clientId: string, params?: ListParams): Promise<EmailsResponse> => {
    const query = new URLSearchParams();
    if (params?.page) query.append('page', params.page.toString());
    if (params?.page_size) query.append('page_size', params.page_size.toString());
    return apiCall<EmailsResponse>(`/api/clients/${clientId}/emails?${query}`, {
      method: 'GET',
    });
  },
};

// Drafts API
export const draftsApi = {
  list: async (params?: ListParams): Promise<DraftsResponse> => {
    const query = new URLSearchParams();
    if (params?.page) query.append('page', params.page.toString());
    if (params?.page_size) query.append('page_size', params.page_size.toString());
    if (params?.filters?.status) query.append('status', params.filters.status as string);
    return apiCall<DraftsResponse>(`/api/drafts?${query}`, { method: 'GET' });
  },

  get: async (draftId: string): Promise<any> => {
    return apiCall(`/api/drafts/${draftId}`, { method: 'GET' });
  },

  approve: async (draftId: string, send_now?: boolean) => {
    return apiCall(`/api/drafts/${draftId}/approve`, {
      method: 'POST',
      body: JSON.stringify({ send_now: send_now || false }),
    });
  },

  reject: async (draftId: string, reason: string) => {
    return apiCall(`/api/drafts/${draftId}/reject`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  },

  update: async (draftId: string, subject: string, body: string) => {
    return apiCall(`/api/drafts/${draftId}`, {
      method: 'PUT',
      body: JSON.stringify({ subject, body }),
    });
  },
};

// Emails API
export const emailsApi = {
  list: async (params?: ListParams): Promise<EmailsResponse> => {
    const query = new URLSearchParams();
    if (params?.page) query.append('page', params.page.toString());
    if (params?.page_size) query.append('page_size', params.page_size.toString());
    if (params?.filters?.status) query.append('status', params.filters.status as string);
    return apiCall<EmailsResponse>(`/api/emails?${query}`, { method: 'GET' });
  },
};

// Actions API
export const actionsApi = {
  enqueueEnrichment: async (clientIds: string[]) => {
    return apiCall('/api/actions/enrich', {
      method: 'POST',
      body: JSON.stringify({ client_ids: clientIds }),
    });
  },

  generateDrafts: async (clientIds: string[], campaignId?: string) => {
    return apiCall('/api/actions/generate-drafts', {
      method: 'POST',
      body: JSON.stringify({ client_ids: clientIds, campaign_id: campaignId }),
    });
  },

  markDoNotContact: async (clientIds: string[]) => {
    return apiCall('/api/actions/do-not-contact', {
      method: 'POST',
      body: JSON.stringify({ client_ids: clientIds }),
    });
  },

  sendDraft: async (draftId: string) => {
    return apiCall(`/api/actions/send-draft/${draftId}`, {
      method: 'POST',
    });
  },
};
