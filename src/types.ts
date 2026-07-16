/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'admin' | 'manager' | 'member' | 'observer';

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  createdAt: string;
}

export type ProjectStatus = 'not_started' | 'active' | 'suspended' | 'completed';

export interface Project {
  id: string;
  name: string;
  description: string;
  managerId: string;
  memberIds: string[];
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  status: ProjectStatus;
  progress: number; // calculated on-the-fly or cached
  createdAt: string;
}

export type TaskStatus = 'undefined' | 'not_started' | 'in_progress' | 'suspended' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  assigneeId: string;
  priority: TaskPriority;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  status: TaskStatus;
  progress: number; // 0 to 100
  createdAt: string;
}

export interface HistoryLog {
  id: string;
  projectId: string;
  taskId: string | null;
  taskTitle?: string; // transient helper
  userId: string;
  userName: string;
  userRole: UserRole;
  timestamp: string; // ISO string
  field: string;
  oldValue: string;
  newValue: string;
  description: string;
}

export interface DashboardStats {
  totalProjects: number;
  activeProjects: number;
  suspendedProjects: number;
  completedProjects: number;
  overdueProjects: number;
  totalTasks: number;
  tasksByStatus: Record<TaskStatus, number>;
  myTasksCount: number;
  myPendingTasksCount: number;
  recentLogs: HistoryLog[];
}
