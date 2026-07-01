// Global TypeScript types for the application

export interface User {
  id: string;
  name: string;
  email: string;
  picture?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Recruiter {
  id: string;
  name: string;
  company: string;
  email: string;
  position: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Template {
  id: string;
  title: string;
  subject: string;
  body: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Resume {
  id: string;
  name: string;
  originalName: string;
  fileSize: number;
  isDefault: boolean;
  createdAt: string;
}

export interface SentEmail {
  id: string;
  recruiterId?: string;
  templateId?: string;
  resumeId?: string;
  recipientEmail: string;
  recipientName: string;
  company: string;
  subject: string;
  body: string;
  status: 'pending' | 'sent' | 'failed';
  sentAt?: string;
  errorMessage?: string;
  gmailMessageId?: string;
  createdAt: string;
  recruiter?: Recruiter;
}

export interface Settings {
  id: string;
  defaultTemplateId?: string;
  defaultResumeId?: string;
  emailDelay: number;
  senderName?: string;
}

export interface DashboardStats {
  totalSent: number;
  totalFailed: number;
  totalPending: number;
  totalRecruiters: number;
  totalTemplates: number;
  totalResumes: number;
  recentEmails: SentEmail[];
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  lastPage: number;
}

export interface EmailPreview {
  recruiterId: string;
  recipientName: string;
  recipientEmail: string;
  company: string;
  subject: string;
  body: string;
}

export interface SendEmailResult {
  total: number;
  sent: number;
  failed: number;
  results: Array<{
    recruiterId: string;
    status: 'sent' | 'failed';
    error?: string;
  }>;
}

export interface CsvImportResult {
  imported: number;
  skipped: number;
  errors: string[];
}
