import React from 'react';
import { Task, TaskStatus, getStatusDisplayName } from '../../types/task';
import TaskCard from './TaskCard';
import styles from './TaskColumn.module.css';

interface TaskColumnProps {
  status: TaskStatus;
  tasks: Task[];
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onDragStart?: (task: Task, e: React.DragEvent) => void;
  onDragEnd?: () => void;
  onDrop?: (status: TaskStatus, targetTaskId?: string) => void;
  onDragOver?: (status: TaskStatus) => void;
  isDragOver?: boolean;
  draggedTaskId?: string | null;
  dragOverTaskId?: string | null;
}

export const TaskColumn: React.FC<TaskColumnProps> = ({
  status,
  tasks,
  onEditTask,
  onDeleteTask,
  onDragStart,
  onDragEnd,
  onDrop,
  onDragOver,
  isDragOver = false,
  draggedTaskId = null,
  dragOverTaskId = null,
}) => {
  const statusName = getStatusDisplayName(status);
  const taskCount = tasks.length;

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // Required to allow drop
    e.dataTransfer.dropEffect = 'move';
    if (onDragOver) {
      onDragOver(status);
    }
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    if (onDragOver) {
      onDragOver(status);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (onDrop) {
      onDrop(status);
    }
  };

  const handleTaskDragOver = (_taskId: string, e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleTaskDrop = (targetTaskId: string, e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onDrop) {
      onDrop(status, targetTaskId);
    }
  };

  const columnClassName = `${styles.taskColumn} ${isDragOver ? styles.dragOver : ''}`;

  return (
    <section
      className={columnClassName}
      aria-label={`${statusName} column with ${taskCount} task${taskCount !== 1 ? 's' : ''}`}
      onDragOver={handleDragOver}
      onDragEnter={handleDragEnter}
      onDrop={handleDrop}
    >
      <header className={styles.columnHeader}>
        <h2 className={styles.columnTitle}>
          {statusName}
          <span className={styles.taskCount} aria-label={`${taskCount} tasks`}>
            {taskCount}
          </span>
        </h2>
      </header>

      <div className={styles.taskList} role="list">
        {tasks.length === 0 ? (
          <div className={styles.emptyState}>
            <p className={styles.emptyText}>No tasks yet</p>
            <p className={styles.emptyHint}>
              {isDragOver ? 'Drop task here' : 'Create a task to get started'}
            </p>
          </div>
        ) : (
          tasks.map((task) => (
            <div
              key={task.id}
              role="listitem"
              onDragOver={(e) => handleTaskDragOver(task.id, e)}
              onDrop={(e) => handleTaskDrop(task.id, e)}
            >
              <TaskCard
                task={task}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
                onDragStart={onDragStart}
                onDragEnd={onDragEnd}
                isDragging={draggedTaskId === task.id}
                isDraggedOver={dragOverTaskId === task.id}
              />
            </div>
          ))
        )}
      </div>
    </section>
  );
};

export default TaskColumn;
