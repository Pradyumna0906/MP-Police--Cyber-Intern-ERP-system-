export interface User {
  _id: string;
  name: string;
  email: string;
  role?: string;
  userId?: string;
  college?: string;
  course?: string;
  contact?: string;
  batch?: Batch;
  isActive?: boolean;
  isFirstLogin?: boolean;
  lastLogin?: string;
  department?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Batch {
  _id: string;
  name: string;
  month: number;
  year: number;
  startDate: string;
  endDate: string;
  students: User[] | string[];
  isActive: boolean;
  createdBy: User | string;
  description?: string;
  maxStudents: number;
  totalStudents?: number;
  createdAt?: string;
}

export interface AttendanceRecord {
  _id: string;
  student: User | string;
  batch: Batch | string;
  date: string;
  status: "present" | "absent" | "holiday" | "admin_override";
  loginTime?: string;
  logoutTime?: string;
  adminOverride?: boolean;
  overrideReason?: string;
  isHoliday?: boolean;
  holidayName?: string;
}

export interface Task {
  _id: string;
  title: string;
  description: string;
  type: "awareness_program" | "software_project" | "final_presentation";
  batch: Batch | string;
  dueDate: string;
  createdBy: User | string;
  isActive: boolean;
  requirements?: string[];
  maxScore: number;
  submission?: Submission;
}

export interface Submission {
  _id: string;
  student: User | string;
  task: Task | string;
  batch: Batch | string;
  status: "pending" | "submitted" | "under_review" | "approved" | "rejected";
  submittedAt?: string;
  files?: FileInfo[];
  comments?: string;
  score?: number;
  reviewedBy?: User | string;
  reviewComments?: string;
}

export interface FileInfo {
  filename: string;
  originalName?: string;
  url: string;
  mimeType?: string;
  size?: number;
}

export interface AwarenessReport {
  _id: string;
  student: User | string;
  batch: Batch | string;
  institutionName: string;
  institutionType: string;
  location: string;
  date: string;
  audienceSize: number;
  awarenessTopic: string;
  description: string;
  photos?: FileInfo[];
  reportPdf?: { filename: string; url: string };
  status: string;
  reviewComments?: string;
}

export interface Project {
  _id: string;
  student: User | string;
  batch: Batch | string;
  title: string;
  description: string;
  githubUrl?: string;
  documentation?: { filename: string; url: string };
  screenshots?: FileInfo[];
  demoVideo?: { filename: string; url: string };
  technologies?: string[];
  status: string;
}

export interface DailyNote {
  _id: string;
  student: User | string;
  date: string;
  content: string;
  versions?: { content: string; savedAt: string }[];
  lastAutoSave?: string;
}

export interface Certificate {
  _id: string;
  student: User | string;
  batch: Batch | string;
  certificateId: string;
  studentName: string;
  batchName: string;
  duration: string;
  issueDate: string;
  pdfUrl?: string;
  isEligible: boolean;
  attendanceDays: number;
  tasksCompleted: boolean;
}

export interface Notification {
  _id: string;
  title: string;
  message: string;
  type: string;
  recipients: { user: string; read: boolean; readAt?: string }[];
  batch?: Batch | string;
  createdBy?: User | string;
  createdAt: string;
}

export interface Holiday {
  date: string;
  name: string;
}

export interface StudentAnalytics {
  student: {
    _id: string;
    name: string;
    userId: string;
  };
  attendanceDays: number;
  tasksSubmitted: number;
  tasksApproved: number;
  notesCount: number;
  progressScore: number;
  riskLevel: "low" | "medium" | "high";
}

export interface BatchAnalytics {
  batch: { _id: string; name: string };
  batchAverage: number;
  totalStudents: number;
  awarenessStats: {
    totalPrograms: number;
    totalAudience: number;
    approved: number;
  };
  students: StudentAnalytics[];
  riskStudents: StudentAnalytics[];
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: string[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}
