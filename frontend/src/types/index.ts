// Common types for the application

export interface Board {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  boardId: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  position: number;
  createdAt: string;
  updatedAt: string;
}

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';

export interface BoardWithTasks extends Board {
  tasks: Task[];
}

export interface TaskWithBoard extends Task {
  board: {
    id: string;
    name: string;
  };
}

// API request/response types
export interface CreateBoardRequest {
  name: string;
}

export interface UpdateBoardRequest {
  name: string;
}

export interface CreateTaskRequest {
  boardId: string;
  title: string;
  description?: string | null;
  status?: TaskStatus;
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string | null;
  status?: TaskStatus;
  position?: number;
}

// API response wrappers
export interface BoardResponse {
  board: Board;
}

export interface BoardsResponse {
  boards: Board[];
}

export interface BoardWithTasksResponse {
  board: BoardWithTasks;
}

export interface TaskResponse {
  task: Task;
}

export interface TaskWithBoardResponse {
  task: TaskWithBoard;
}

// Error types
export interface APIError {
  error: {
    message: string;
    code: string;
    details?: Array<{
      field: string;
      message: string;
    }>;
  };
}

// Utility functions
export { getStatusDisplayName, getStatusColor } from './task';
