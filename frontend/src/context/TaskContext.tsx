import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Task, CreateTaskRequest, UpdateTaskRequest, TaskStatus } from '../types/task';
import taskService from '../services/taskService';

interface TaskContextType {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  fetchTasksForBoard: (boardId: string) => Promise<void>;
  createTask: (data: CreateTaskRequest) => Promise<Task>;
  updateTask: (id: string, data: UpdateTaskRequest) => Promise<Task>;
  deleteTask: (id: string) => Promise<void>;
  moveTask: (id: string, newStatus: TaskStatus, newPosition: number) => Promise<Task>;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

interface TaskProviderProps {
  children: ReactNode;
}

export const TaskProvider: React.FC<TaskProviderProps> = ({ children }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTasksForBoard = useCallback(async (boardId: string) => {
    try {
      setLoading(true);
      setError(null);
      const fetchedTasks = await taskService.getTasksForBoard(boardId);
      setTasks(fetchedTasks);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to fetch tasks');
      console.error('Error fetching tasks:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const createTask = useCallback(async (data: CreateTaskRequest): Promise<Task> => {
    try {
      setLoading(true);
      setError(null);
      const newTask = await taskService.createTask(data);
      setTasks((prev) => [...prev, newTask]);
      return newTask;
    } catch (err: any) {
      const errorMessage = err.response?.data?.error?.message || 'Failed to create task';
      setError(errorMessage);
      console.error('Error creating task:', err);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const updateTask = useCallback(async (id: string, data: UpdateTaskRequest): Promise<Task> => {
    try {
      setLoading(true);
      setError(null);
      const updatedTask = await taskService.updateTask(id, data);
      setTasks((prev) => prev.map((task) => (task.id === id ? updatedTask : task)));
      return updatedTask;
    } catch (err: any) {
      const errorMessage = err.response?.data?.error?.message || 'Failed to update task';
      setError(errorMessage);
      console.error('Error updating task:', err);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteTask = useCallback(async (id: string): Promise<void> => {
    try {
      setLoading(true);
      setError(null);
      await taskService.deleteTask(id);
      setTasks((prev) => prev.filter((task) => task.id !== id));
    } catch (err: any) {
      const errorMessage = err.response?.data?.error?.message || 'Failed to delete task';
      setError(errorMessage);
      console.error('Error deleting task:', err);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const moveTask = useCallback(async (
    id: string,
    newStatus: TaskStatus,
    newPosition: number
  ): Promise<Task> => {
    try {
      setLoading(true);
      setError(null);
      const updatedTask = await taskService.updateTask(id, {
        status: newStatus,
        position: newPosition,
      });
      setTasks((prev) => prev.map((task) => (task.id === id ? updatedTask : task)));
      return updatedTask;
    } catch (err: any) {
      const errorMessage = err.response?.data?.error?.message || 'Failed to move task';
      setError(errorMessage);
      console.error('Error moving task:', err);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const value: TaskContextType = {
    tasks,
    loading,
    error,
    fetchTasksForBoard,
    createTask,
    updateTask,
    deleteTask,
    moveTask,
  };

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
};

export const useTaskContext = () => {
  const context = useContext(TaskContext);
  if (context === undefined) {
    throw new Error('useTaskContext must be used within TaskProvider');
  }
  return context;
};

export default TaskContext;
