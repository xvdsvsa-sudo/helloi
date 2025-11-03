// API client utilities

const API_BASE = '/api';

interface RequestOptions extends RequestInit {
  body?: any;
}

async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { body, ...customConfig } = options;

  const config: RequestInit = {
    method: body ? 'POST' : 'GET',
    ...customConfig,
    headers: {
      'Content-Type': 'application/json',
      ...customConfig.headers,
    },
    credentials: 'include',
  };

  if (body) {
    config.body = JSON.stringify(body);
  }

  const response = await fetch(`${API_BASE}${endpoint}`, config);

  if (!response.ok) {
    // Try to get JSON error response first
    let error;
    try {
      error = await response.json();
    } catch {
      // If not JSON, get text and create error
      const text = await response.text();
      error = { message: text || `HTTP ${response.status}: ${response.statusText}` };
    }
    
    throw new Error(error.message || 'Request failed');
  }

  const responseText = await response.text();
  
  // Handle empty responses
  if (!responseText) {
    return {} as T;
  }

  try {
    return JSON.parse(responseText);
  } catch (error) {
    console.warn(`Failed to parse JSON response for ${endpoint}:`, responseText);
    return { message: 'Invalid JSON response' } as T;
  }
}

// Auth API
export const authApi = {
  register: (data: { email: string; password: string; username: string; fullName?: string; role?: string }) =>
    request('/auth/register', { body: data }),
  
  login: (data: { email: string; password: string }) =>
    request('/auth/login', { body: data }),
  
  logout: () =>
    request('/auth/logout', { method: 'POST' }),
  
  getMe: () =>
    request('/auth/me'),
  
  updateProfile: (data: any) =>
    request('/auth/profile', { method: 'PUT', body: data }),
  
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    request('/auth/change-password', { method: 'POST', body: data }),
};

// Quiz API
export const quizApi = {
  getAll: () =>
    request('/quizzes'),
  
  getById: (id: number) =>
    request(`/quizzes/${id}`),
  
  create: (data: any) =>
    request('/quizzes', { body: data }),
  
  generate: (data: any) =>
    request('/quizzes/generate', { body: data }),
  
  update: (id: number, data: any) =>
    request(`/quizzes/${id}`, { method: 'PUT', body: data }),
  
  delete: (id: number) =>
    request(`/quizzes/${id}`, { method: 'DELETE' }),
  
  submit: (id: number, answers: any) =>
    request(`/quizzes/${id}/submit`, { body: { answers } }),
  
  getAttempts: (id: number) =>
    request(`/quizzes/${id}/attempts`),
  
  getSubmissions: (id: number) =>
    request(`/quizzes/${id}/submissions`),
  
  gradeSubmission: (quizId: number, submissionId: number, data: any) =>
    request(`/quizzes/${quizId}/submissions/${submissionId}/grade`, { body: data }),
};

// AI API
export const aiApi = {
  summarize: (data: { content: string; style?: string; language?: string }) =>
    request('/ai/summarize', { body: data }),
  
  grade: (data: { question: string; studentAnswer: string; correctAnswer?: string; rubric?: any }) =>
    request('/ai/grade', { body: data }),
  
  generateLearningPath: (data: { studentLevel: string; subject: string; goals: string[]; weakAreas?: string[] }) =>
    request('/ai/learning-path', { body: data }),
  
  generateStudySchedule: (data: { subjects: string[]; availableHours: number; deadline?: string; preferences?: string }) =>
    request('/ai/study-schedule', { body: data }),
  
  generateAdaptiveQuestions: (data: { subject: string; weakAreas: string[]; difficulty?: string; count?: number }) =>
    request('/ai/adaptive-questions', { body: data }),
  
  predictPerformance: (data: { studentHistory: any[]; upcomingAssessment: string }) =>
    request('/ai/predict-performance', { body: data }),
  
  research: (data: { query: string; topic?: string; sources?: string[] }) =>
    request('/ai/research', { body: data }),
  
  factCheck: (data: { statement: string }) =>
    request('/ai/fact-check', { body: data }),
  
  chat: (data: { message: string; context?: string; conversationHistory?: any[] }) =>
    request('/ai/chat', { body: data }),
};

// Subscription API
export const subscriptionApi = {
  get: () =>
    request('/subscription'),
  
  getTokens: () =>
    request('/subscription/tokens'),
  
  getTokenHistory: () =>
    request('/subscription/tokens/history'),
  
  createCheckout: (plan: string) =>
    request('/subscription/checkout', { body: { plan } }),
  
  cancel: () =>
    request('/subscription/cancel', { method: 'POST' }),
  
  reactivate: () =>
    request('/subscription/reactivate', { method: 'POST' }),
};

// Community API
export const communityApi = {
  getPosts: (params?: { category?: string; limit?: number }) =>
    request(`/community${params ? `?${new URLSearchParams(params as any)}` : ''}`),
  
  getPost: (id: number) =>
    request(`/community/${id}`),
  
  createPost: (data: { title: string; content: string; category?: string }) =>
    request('/community', { body: data }),
  
  updatePost: (id: number, data: { title?: string; content?: string; category?: string }) =>
    request(`/community/${id}`, { method: 'PUT', body: data }),
  
  deletePost: (id: number) =>
    request(`/community/${id}`, { method: 'DELETE' }),
  
  likePost: (id: number) =>
    request(`/community/${id}/like`, { method: 'POST' }),
  
  replyToPost: (id: number, content: string) =>
    request(`/community/${id}/reply`, { body: { content } }),
};

// Assessment API
export const assessmentApi = {
  getAll: () =>
    request('/assessments'),
  
  getById: (id: number) =>
    request(`/assessments/${id}`),
  
  create: (data: any) =>
    request('/assessments', { body: data }),
  
  submit: (id: number, data: { content: string; attachments?: any }) =>
    request(`/assessments/${id}/submit`, { body: data }),
  
  grade: (submissionId: number, data: { score?: string; feedback?: string; rubricScores?: any; useAI?: boolean }) =>
    request(`/assessments/submissions/${submissionId}/grade`, { body: data }),
  
  getSubmissions: (id: number) =>
    request(`/assessments/${id}/submissions`),
};

// Resource API
export const resourceApi = {
  getAll: (params?: { subject?: string; grade?: string; type?: string; search?: string }) =>
    request(`/resources${params ? `?${new URLSearchParams(params as any)}` : ''}`),
  
  getById: (id: number) =>
    request(`/resources/${id}`),
  
  create: (data: any) =>
    request('/resources', { body: data }),
  
  update: (id: number, data: any) =>
    request(`/resources/${id}`, { method: 'PUT', body: data }),
  
  delete: (id: number) =>
    request(`/resources/${id}`, { method: 'DELETE' }),
};

// Analytics API
export const analyticsApi = {
  getStudent: (id?: number) =>
    request(`/analytics/student${id ? `/${id}` : ''}`),
  
  getTeacher: () =>
    request('/analytics/teacher'),
  
  getClass: (params?: { subject?: string; grade?: string }) =>
    request(`/analytics/class${params ? `?${new URLSearchParams(params as any)}` : ''}`),
};

// Notification API
export const notificationApi = {
  getAll: (unreadOnly?: boolean) =>
    request(`/notifications${unreadOnly ? '?unreadOnly=true' : ''}`),
  
  markAsRead: (id: number) =>
    request(`/notifications/${id}/read`, { method: 'PUT' }),
  
  markAllAsRead: () =>
    request('/notifications/read-all', { method: 'PUT' }),
  
  delete: (id: number) =>
    request(`/notifications/${id}`, { method: 'DELETE' }),
};

// Admin API
export const adminApi = {
  // Dashboard
  getDashboardStats: () =>
    request('/admin/dashboard/stats'),
  
  // User management
  getUsers: (params?: { page?: number; limit?: number; role?: string; search?: string; isActive?: string }) =>
    request(`/admin/users${params ? `?${new URLSearchParams(params as any)}` : ''}`),
  
  createUser: (data: { email: string; password: string; username: string; fullName?: string; role?: string; organizationId?: number }) =>
    request('/admin/users', { body: data }),
  
  updateUser: (id: number, data: any) =>
    request(`/admin/users/${id}`, { method: 'PUT', body: data }),
  
  deleteUser: (id: number) =>
    request(`/admin/users/${id}`, { method: 'DELETE' }),
  
  getUserAnalytics: (id: number) =>
    request(`/admin/users/${id}/analytics`),
  
  bulkUserOperation: (data: { action: string; userIds: number[]; data?: any }) =>
    request('/admin/users/bulk', { body: data }),
  
  // Content management
  getContent: (params?: { type?: string; page?: number; limit?: number; search?: string }) =>
    request(`/admin/content${params ? `?${new URLSearchParams(params as any)}` : ''}`),
  
  deleteContent: (type: string, id: number) =>
    request(`/admin/content/${type}/${id}`, { method: 'DELETE' }),
  
  // Subscription management
  getSubscriptionAnalytics: () =>
    request('/admin/subscriptions/analytics'),
  
  updateSubscription: (userId: number, data: any) =>
    request(`/admin/subscriptions/${userId}`, { method: 'PUT', body: data }),
  
  // AI analytics
  getAiAnalytics: () =>
    request('/admin/ai/analytics'),
  
  // System health
  getSystemHealth: () =>
    request('/admin/system/health'),
  
  // Security logs
  getSecurityLogs: (params?: { page?: number; limit?: number; type?: string }) =>
    request(`/admin/security/logs${params ? `?${new URLSearchParams(params as any)}` : ''}`),
  
  // Notifications
  getNotifications: (params?: { page?: number; limit?: number }) =>
    request(`/admin/notifications/manage${params ? `?${new URLSearchParams(params as any)}` : ''}`),
  
  sendBulkNotification: (data: { title: string; message: string; type?: string; userIds?: number[]; role?: string }) =>
    request('/admin/notifications/bulk', { body: data }),
  
  // Teacher-Student relationships
  getRelationships: () =>
    request('/admin/relationships'),
  
  // Data export
  exportData: (type: string, params?: { format?: string }) =>
    request(`/admin/export/${type}${params ? `?${new URLSearchParams(params as any)}` : ''}`),
};

// Admin Settings Management API
export const adminSettingsApi = {
  // Settings Management
  getSettings: () =>
    request('/admin/settings'),
  
  updateSettings: (data: any) =>
    request('/admin/settings', { method: 'PUT', body: data }),
  
  // AI Configuration
  getAiConfig: () =>
    request('/admin/ai/config'),
  
  updateAiConfig: (data: any) =>
    request('/admin/ai/config', { method: 'PUT', body: data }),
  
  resetAiUsage: () =>
    request('/admin/ai/reset-usage', { method: 'POST' }),
  
  // Theme Management
  getThemes: () =>
    request('/admin/themes'),
  
  updateTheme: (id: number, data: any) =>
    request(`/admin/themes/${id}`, { method: 'PUT', body: data }),
  
  // Language Management
  getLanguages: () =>
    request('/admin/languages'),
  
  addLanguage: (data: any) =>
    request('/admin/languages', { body: data }),
  
  updateLanguage: (code: string, data: any) =>
    request(`/admin/languages/${code}`, { method: 'PUT', body: data }),
  
  // Security Settings
  getSecuritySettings: () =>
    request('/admin/security/settings'),
  
  updateSecuritySettings: (data: any) =>
    request('/admin/security/settings', { method: 'PUT', body: data }),
  
  // Bulk User Actions
  bulkUserAction: (action: string, userIds: number[], data?: any) =>
    request('/admin/users/bulk-action', { body: { action, userIds, data } }),
  
  // System Maintenance
  performMaintenance: (action: string) =>
    request('/admin/maintenance', { body: { action } }),
};


