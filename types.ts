export enum Role {
  ADMIN = 'ADMIN',
  USER = 'USER',
}

export enum Priority {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
}

export enum Status {
  TODO = 'To Do',
  IN_PROGRESS = 'In Progress',
  DONE = 'Done',
  OVERDUE = 'Overdue',
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  avatar: string;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  assigneeId: number;
  assignerId: number;
  priority: Priority;
  deadline: string; // ISO string
  submittedAt: string | null; // ISO string
  status: Status;
  score: number | null;
  file?: {
    name: string;
    url: string;
  };
}

export interface MonthlyScoreItem {
  month: number;
  year: number;
  total_score: number;
  trend: 'up' | 'down' | 'stable';
}
