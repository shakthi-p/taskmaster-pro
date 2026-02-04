export enum Priority {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
}

export interface User {
  id: string;
  email: string;
  name: string;
  token: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  priority: Priority;
  completed: boolean;
  userId: string;
  createdAt: number;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export type SortOption = 'dueDate' | 'priority' | 'createdAt';
export type FilterOption = 'all' | 'completed' | 'pending';
