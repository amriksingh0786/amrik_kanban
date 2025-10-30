import { useEffect, useMemo } from 'react';
import { useTaskContext } from '../context/TaskContext';
import { Task } from '../types/task';

interface UseTasksOptions {
  boardId?: string;
  autoFetch?: boolean;
}

interface UseTasksReturn {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  fetchTasks: () => Promise<void>;
  createTask: ReturnType<typeof useTaskContext>['createTask'];
  updateTask: ReturnType<typeof useTaskContext>['updateTask'];
  deleteTask: ReturnType<typeof useTaskContext>['deleteTask'];
  moveTask: ReturnType<typeof useTaskContext>['moveTask'];
}

/**
 * Custom hook for managing tasks with optional board filtering
 * @param options Configuration options
 * @returns Task management functions and state
 */
export const useTasks = (options: UseTasksOptions = {}): UseTasksReturn => {
  const { boardId, autoFetch = true } = options;
  const {
    tasks: allTasks,
    loading,
    error,
    fetchTasksForBoard,
    createTask,
    updateTask,
    deleteTask,
    moveTask,
  } = useTaskContext();

  // Filter tasks by boardId if provided
  const tasks = useMemo(() => {
    if (!boardId) return allTasks;
    return allTasks.filter((task) => task.boardId === boardId);
  }, [allTasks, boardId]);

  // Auto-fetch tasks for board on mount
  useEffect(() => {
    if (autoFetch && boardId) {
      fetchTasksForBoard(boardId);
    }
  }, [autoFetch, boardId, fetchTasksForBoard]);

  const fetchTasks = async () => {
    if (boardId) {
      await fetchTasksForBoard(boardId);
    }
  };

  return {
    tasks,
    loading,
    error,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    moveTask,
  };
};

export default useTasks;
