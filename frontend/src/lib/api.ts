import axios from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("role");
        window.location.href = "/auth/login";
      }
    }
    return Promise.reject(error);
  }
);

// Auth
export const authApi = {
  login: (data: { email: string; password: string; role: string }) =>
    api.post("/auth/login", data),
  logout: () => api.post("/auth/logout"),
  getProfile: () => api.get("/auth/profile"),
  changePassword: (data: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) => api.put("/auth/change-password", data),
  requestPasswordReset: (data: { email: string; role: string }) =>
    api.post("/auth/reset-password-request", data),
  resetPassword: (data: {
    token: string;
    password: string;
    confirmPassword: string;
  }) => api.post("/auth/reset-password", data),
};

// Students
export const studentApi = {
  getAll: (params?: Record<string, string>) =>
    api.get("/students", { params }),
  getById: (id: string) => api.get(`/students/${id}`),
  create: (data: Record<string, string>) => api.post("/students", data),
  update: (id: string, data: Record<string, unknown>) =>
    api.put(`/students/${id}`, data),
  getMyProfile: () => api.get("/students/me"),
};

// Batches
export const batchApi = {
  getAll: (params?: Record<string, string>) =>
    api.get("/batches", { params }),
  getById: (id: string) => api.get(`/batches/${id}`),
  create: (data: { month: number; year: number; description?: string; maxStudents?: number }) =>
    api.post("/batches", data),
  getDashboard: (id: string) => api.get(`/batches/${id}/dashboard`),
  assignStudents: (id: string, studentIds: string[]) =>
    api.post(`/batches/${id}/assign-students`, { studentIds }),
  update: (id: string, data: Record<string, unknown>) =>
    api.put(`/batches/${id}`, data),
};

// Attendance
export const attendanceApi = {
  markAttendance: () => api.post("/attendance"),
  getMyAttendance: (params?: Record<string, string>) =>
    api.get("/attendance/me", { params }),
  getBatchAttendance: (batchId: string, params?: Record<string, string>) =>
    api.get(`/attendance/batch/${batchId}`, { params }),
  getHeatmap: (batchId: string, params: { year: string; month: string }) =>
    api.get(`/attendance/batch/${batchId}/heatmap`, { params }),
  adminOverride: (data: {
    studentId: string;
    date: string;
    status: string;
    reason: string;
  }) => api.post("/attendance/override", data),
};

// Tasks
export const taskApi = {
  getAll: (params?: Record<string, string>) => api.get("/tasks", { params }),
  getById: (id: string) => api.get(`/tasks/${id}`),
  create: (data: Record<string, unknown>) => api.post("/tasks", data),
  getMyTasks: () => api.get("/tasks/my-tasks"),
  submitTask: (taskId: string, formData: FormData) =>
    api.post(`/tasks/${taskId}/submit`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  getSubmissions: (params?: Record<string, string>) =>
    api.get("/tasks/submissions/all", { params }),
  reviewSubmission: (
    submissionId: string,
    data: { status: string; score?: number; reviewComments?: string }
  ) => api.put(`/tasks/submissions/${submissionId}/review`, data),
};

// Awareness Reports
export const awarenessApi = {
  create: (formData: FormData) =>
    api.post("/awareness-reports", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  getMyReports: () => api.get("/awareness-reports/me"),
  getAll: (params?: Record<string, string>) =>
    api.get("/awareness-reports", { params }),
  review: (
    id: string,
    data: { status: string; reviewComments?: string }
  ) => api.put(`/awareness-reports/${id}/review`, data),
};

// Projects
export const projectApi = {
  submit: (formData: FormData) =>
    api.post("/projects", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  getMyProject: () => api.get("/projects/me"),
  getAll: (params?: Record<string, string>) =>
    api.get("/projects", { params }),
  submitPresentation: (formData: FormData) =>
    api.post("/projects/presentation", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  getMyPresentation: () => api.get("/projects/presentation/me"),
  getAllPresentations: (params?: Record<string, string>) =>
    api.get("/projects/presentations", { params }),
};

// Daily Notes
export const dailyNoteApi = {
  save: (data: { content: string; date?: string }) =>
    api.post("/daily-notes", data),
  getMyNotes: (params?: Record<string, string>) =>
    api.get("/daily-notes/me", { params }),
  getNoteByDate: (date: string) => api.get(`/daily-notes/me/${date}`),
  getStudentNotes: (studentId: string, params?: Record<string, string>) =>
    api.get(`/daily-notes/student/${studentId}`, { params }),
  getVersions: (noteId: string) =>
    api.get(`/daily-notes/versions/${noteId}`),
};

// Certificates
export const certificateApi = {
  checkEligibility: (studentId: string, batchId: string) =>
    api.get(`/certificates/eligibility/${studentId}/${batchId}`),
  generate: (studentId: string, batchId: string) =>
    api.post(`/certificates/generate/${studentId}/${batchId}`),
  getBatchCertificates: (batchId: string) =>
    api.get(`/certificates/batch/${batchId}`),
  getMyCertificate: () => api.get("/certificates/me"),
  verify: (certificateId: string) =>
    api.get(`/certificates/verify/${certificateId}`),
};

// Notifications
export const notificationApi = {
  create: (data: Record<string, unknown>) => api.post("/notifications", data),
  getMyNotifications: (params?: Record<string, string>) =>
    api.get("/notifications/me", { params }),
  markAsRead: (notificationId: string) =>
    api.put(`/notifications/${notificationId}/read`),
  markAllAsRead: () => api.put("/notifications/read-all"),
};

// Analytics
export const analyticsApi = {
  getBatchAnalytics: (batchId: string) =>
    api.get(`/analytics/batch/${batchId}`),
  getStudentAnalytics: (studentId: string) =>
    api.get(`/analytics/student/${studentId}`),
  getMyAnalytics: () => api.get("/analytics/me"),
  getAIInsights: (batchId: string) =>
    api.get(`/analytics/ai-insights/${batchId}`),
};

// Holidays
export const holidayApi = {
  getHolidays: (params?: { year?: string }) =>
    api.get("/holidays", { params }),
  getMonthlyHolidays: (params: { month: string; year: string }) =>
    api.get("/holidays/monthly", { params }),
};

export default api;
