/**
 * Task types matching OpenAPI specification
 */

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';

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

export interface CreateTaskRequest {
  boardId: string;
  title: string;
  description?: string | null;
  status?: TaskStatus;
  position?: number;
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string | null;
  status?: TaskStatus;
  position?: number;
}

export interface TaskResponse {
  task: Task;
}

export interface TasksResponse {
  tasks: Task[];
}

/**
 * Get display name for task status
 */
export const getStatusDisplayName = (status: TaskStatus): string => {
  const statusMap: Record<TaskStatus, string> = {
    TODO: 'To Do',
    IN_PROGRESS: 'In Progress',
    DONE: 'Done',
  };
  return statusMap[status];
};

/**
 * Get color for task status
 */
export const getStatusColor = (status: TaskStatus): string => {
  const colorMap: Record<TaskStatus, string> = {
    TODO: 'blue',
    IN_PROGRESS: 'orange',
    DONE: 'green',
  };
  return colorMap[status];
};
