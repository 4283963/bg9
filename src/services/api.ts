const API_BASE = '/api';

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });
  return response.json();
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

export const authApi = {
  login: (username: string, password: string) =>
    request<ApiResponse<{ token: string; user: any }>>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
};

export const entranceApi = {
  recognize: (plateNumber: string) =>
    request<ApiResponse<any>>('/entrance/recognize', {
      method: 'POST',
      body: JSON.stringify({ plateNumber }),
    }),
};

export const exitApi = {
  recognize: (plateNumber: string) =>
    request<ApiResponse<any>>('/exit/recognize', {
      method: 'POST',
      body: JSON.stringify({ plateNumber }),
    }),
  confirmPayment: (recordId: number) =>
    request<ApiResponse<any>>('/exit/confirm-payment', {
      method: 'POST',
      body: JSON.stringify({ recordId }),
    }),
};

export const monthlyApi = {
  getAll: () => request<ApiResponse<any[]>>('/monthly'),
  getByPlate: (plateNumber: string) => request<ApiResponse<any>>(`/monthly/${plateNumber}`),
  create: (data: any) =>
    request<ApiResponse<any>>('/monthly', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id: number, data: any) =>
    request<ApiResponse<any>>(`/monthly/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  delete: (id: number) =>
    request<ApiResponse<any>>(`/monthly/${id}`, {
      method: 'DELETE',
    }),
};

export const vehiclesApi = {
  getRecords: (limit: number = 50) =>
    request<ApiResponse<any[]>>(`/vehicles/records?limit=${limit}`),
};

export const settingsApi = {
  getFeeRules: () => request<ApiResponse<any>>('/settings/fee-rules'),
  updateFeeRules: (data: any) =>
    request<ApiResponse<any>>('/settings/fee-rules', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
};

export const gateApi = {
  getStatus: () => request<ApiResponse<any>>('/gate/status'),
  open: (gate: 'entrance' | 'exit') =>
    request<ApiResponse<any>>('/gate/open', {
      method: 'POST',
      body: JSON.stringify({ gate }),
    }),
  manualOverride: (gate: 'entrance' | 'exit', operator: string, remark?: string) =>
    request<ApiResponse<any>>('/gate/manual-override', {
      method: 'POST',
      body: JSON.stringify({ gate, operator, remark }),
    }),
};
