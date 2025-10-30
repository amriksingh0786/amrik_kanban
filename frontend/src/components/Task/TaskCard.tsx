import React from 'react';
import { Task } from '../../types/task';
import { getStatusDisplayName } from '../../types/task';
import { Card } from '../common';
import styles from './TaskCard.module.css';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onDragStart?: (task: Task, e: React.DragEvent) => void;
  onDragEnd?: () => void;
  isDragging?: boolean;
  isDraggedOver?: boolean;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onEdit,
  onDragStart,
  onDragEnd,
  isDragging = false,
  isDraggedOver = false,
}) => {
  const handleEdit = () => {
    onEdit(task);
  };

  const handleDragStart = (e: React.DragEvent) => {
    if (onDragStart) {
      onDragStart(task, e);
    }
  };

  const handleDragEnd = () => {
    if (onDragEnd) {
      onDragEnd();
    }
  };

  const cardClassName = `${styles.taskCard} ${isDragging ? styles.dragging : ''} ${
    isDraggedOver ? styles.draggedOver : ''
  }`;

  return (
    <Card
      hoverable
      padding="md"
      onClick={handleEdit}
      className={cardClassName}
      aria-label={`Task: ${task.title}. Status: ${getStatusDisplayName(task.status)}. Click to edit.`}
      draggable={!!onDragStart}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <h3 className={styles.title}>{task.title}</h3>
      {task.description && <p className={styles.subtaskCount}>0 of 0 subtasks</p>}
    </Card>
  );
};

export default TaskCard;
