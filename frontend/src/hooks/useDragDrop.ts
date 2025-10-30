import { useState, useCallback } from 'react';
import { Task, TaskStatus } from '../types/task';

interface DragDropState {
  draggedTask: Task | null;
  dragOverColumn: TaskStatus | null;
  dragOverTaskId: string | null;
  isDragging: boolean;
}

interface UseDragDropReturn {
  draggedTask: Task | null;
  dragOverColumn: TaskStatus | null;
  dragOverTaskId: string | null;
  isDragging: boolean;
  handleDragStart: (task: Task, e: React.DragEvent) => void;
  handleDragEnd: () => void;
  handleDragOver: (status: TaskStatus, taskId?: string) => void;
  handleDragLeave: () => void;
}

/**
 * Custom hook for managing drag and drop state
 * Handles task dragging between columns and reordering within columns
 */
export const useDragDrop = (): UseDragDropReturn => {
  const [state, setState] = useState<DragDropState>({
    draggedTask: null,
    dragOverColumn: null,
    dragOverTaskId: null,
    isDragging: false,
  });

  /**
   * Handle drag start event
   * Sets the dragged task and initiates drag state
   */
  const handleDragStart = useCallback((task: Task, e: React.DragEvent) => {
    // Set drag data for accessibility and fallback
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', task.id);

    // Set drag image opacity
    if (e.dataTransfer.setDragImage && e.currentTarget instanceof HTMLElement) {
      const dragImage = e.currentTarget.cloneNode(true) as HTMLElement;
      dragImage.style.opacity = '0.5';
      document.body.appendChild(dragImage);
      e.dataTransfer.setDragImage(dragImage, 0, 0);
      setTimeout(() => document.body.removeChild(dragImage), 0);
    }

    setState({
      draggedTask: task,
      dragOverColumn: null,
      dragOverTaskId: null,
      isDragging: true,
    });
  }, []);

  /**
   * Handle drag end event
   * Clears drag state
   */
  const handleDragEnd = useCallback(() => {
    setState({
      draggedTask: null,
      dragOverColumn: null,
      dragOverTaskId: null,
      isDragging: false,
    });
  }, []);

  /**
   * Handle drag over event
   * Updates which column or task is being dragged over
   */
  const handleDragOver = useCallback((status: TaskStatus, taskId?: string) => {
    setState((prev) => ({
      ...prev,
      dragOverColumn: status,
      dragOverTaskId: taskId || null,
    }));
  }, []);

  /**
   * Handle drag leave event
   * Clears drag over state
   */
  const handleDragLeave = useCallback(() => {
    setState((prev) => ({
      ...prev,
      dragOverColumn: null,
      dragOverTaskId: null,
    }));
  }, []);

  return {
    draggedTask: state.draggedTask,
    dragOverColumn: state.dragOverColumn,
    dragOverTaskId: state.dragOverTaskId,
    isDragging: state.isDragging,
    handleDragStart,
    handleDragEnd,
    handleDragOver,
    handleDragLeave,
  };
};

export default useDragDrop;
