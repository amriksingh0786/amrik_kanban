import React from 'react';
import { Task } from '../../types/task';
import { getStatusDisplayName, getStatusColor } from '../../types/task';
import { Card, Button } from '../common';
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
  onDelete,
  onDragStart,
  onDragEnd,
  isDragging = false,
  isDraggedOver = false,
}) => {
  const handleEdit = () => {
    onEdit(task);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this task?')) {
      onDelete(task.id);
    }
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

  const statusColor = getStatusColor(task.status);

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
      <div className={styles.header}>
        <h3 className={styles.title}>{task.title}</h3>
        <span
          className={`${styles.statusBadge} ${styles[`status-${statusColor}`]}`}
          aria-label={`Status: ${getStatusDisplayName(task.status)}`}
        >
          {getStatusDisplayName(task.status)}
        </span>
      </div>

      {task.description && <p className={styles.description}>{task.description}</p>}

      <div className={styles.footer}>
        <div className={styles.actions}>
          <Button
            variant="primary"
            size="sm"
            onClick={handleEdit}
            aria-label={`Edit task ${task.title}`}
            className={styles.editButton}
          >
            Edit
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={handleDelete}
            aria-label={`Delete task ${task.title}`}
            className={styles.deleteButton}
          >
            Delete
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default TaskCard;
