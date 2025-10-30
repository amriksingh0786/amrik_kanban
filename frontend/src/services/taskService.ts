import apiClient from './api';
import { Task, CreateTaskRequest, UpdateTaskRequest, TaskResponse } from '../types/task';

const taskService = {
  /**
   * Create a new task
   */
  createTask: async (data: CreateTaskRequest): Promise<Task> => {
    const response = await apiClient.post<TaskResponse>('/tasks', data);
    return response.data.task;
  },

  /**
   * Get a task by ID
   */
  getTaskById: async (id: string): Promise<Task> => {
    const response = await apiClient.get<TaskResponse>(`/tasks/${id}`);
    return response.data.task;
  },

  /**
   * Update a task
   */
  updateTask: async (id: string, data: UpdateTaskRequest): Promise<Task> => {
    const response = await apiClient.patch<TaskResponse>(`/tasks/${id}`, data);
    return response.data.task;
  },

  /**
   * Delete a task
   */
  deleteTask: async (id: string): Promise<void> => {
    await apiClient.delete(`/tasks/${id}`);
  },

  /**
   * Get all tasks for a board
   * Note: This uses the board endpoint to get tasks
   */
  getTasksForBoard: async (boardId: string): Promise<Task[]> => {
    const response = await apiClient.get<{ board: { tasks: Task[] } }>(`/boards/${boardId}`);
    return response.data.board.tasks || [];
  },
};

export default taskService;
