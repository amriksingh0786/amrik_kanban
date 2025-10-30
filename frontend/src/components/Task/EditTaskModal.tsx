import React, { useState, useEffect } from 'react';
import { Task, TaskStatus, getStatusDisplayName } from '../../types/task';
import styles from './EditTaskModal.module.css';

interface EditTaskModalProps {
  task: Task;
  onSave: (data: {
    title: string;
    description: string | null;
    status: TaskStatus;
  }) => Promise<void>;
  onClose: () => void;
}

const TASK_STATUSES: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'DONE'];

export const EditTaskModal: React.FC<EditTaskModalProps> = ({ task, onSave, onClose }) => {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || '');
  const [status, setStatus] = useState<TaskStatus>(task.status);
  const [errors, setErrors] = useState<{ title?: string; description?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    // Lock body scroll when modal is open
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  const validateForm = (): boolean => {
    const newErrors: { title?: string; description?: string } = {};

    // Title validation
    if (!title.trim()) {
      newErrors.title = 'Title is required';
    } else if (title.trim().length > 255) {
      newErrors.title = 'Title must be 255 characters or less';
    }

    // Description validation
    if (description.trim().length > 5000) {
      newErrors.description = 'Description must be 5000 characters or less';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onSave({
        title: title.trim(),
        description: description.trim() || null,
        status,
      });
      onClose();
    } catch (error) {
      console.error('Failed to update task:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleEscapeKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <div
      className={styles.modalBackdrop}
      onClick={handleBackdropClick}
      onKeyDown={handleEscapeKey}
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-task-title"
    >
      <div className={styles.modalContent}>
        <header className={styles.modalHeader}>
          <h2 id="edit-task-title" className={styles.modalTitle}>
            Edit Task
          </h2>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close modal"
            disabled={isSubmitting}
          >
            &times;
          </button>
        </header>

        <form onSubmit={handleSubmit} noValidate>
          <div className={styles.modalBody}>
            <div className={styles.formGroup}>
              <label htmlFor="edit-task-title-input" className={styles.label}>
                Title{' '}
                <span className={styles.required} aria-label="required">
                  *
                </span>
              </label>
              <input
                id="edit-task-title-input"
                type="text"
                className={`${styles.input} ${errors.title ? styles.inputError : ''}`}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter task title"
                maxLength={255}
                aria-required="true"
                aria-invalid={!!errors.title}
                aria-describedby={errors.title ? 'title-error' : undefined}
                disabled={isSubmitting}
                autoFocus
              />
              {errors.title && (
                <span id="title-error" className={styles.errorText} role="alert">
                  {errors.title}
                </span>
              )}
              <span className={styles.charCount} aria-live="polite">
                {title.length}/255
              </span>
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="edit-task-description" className={styles.label}>
                Description
              </label>
              <textarea
                id="edit-task-description"
                className={`${styles.textarea} ${errors.description ? styles.inputError : ''}`}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter task description (optional)"
                rows={4}
                maxLength={5000}
                aria-invalid={!!errors.description}
                aria-describedby={errors.description ? 'description-error' : undefined}
                disabled={isSubmitting}
              />
              {errors.description && (
                <span id="description-error" className={styles.errorText} role="alert">
                  {errors.description}
                </span>
              )}
              <span className={styles.charCount} aria-live="polite">
                {description.length}/5000
              </span>
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="edit-task-status" className={styles.label}>
                Status
              </label>
              <select
                id="edit-task-status"
                className={styles.select}
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                disabled={isSubmitting}
              >
                {TASK_STATUSES.map((statusOption) => (
                  <option key={statusOption} value={statusOption}>
                    {getStatusDisplayName(statusOption)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <footer className={styles.modalFooter}>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button type="submit" className={styles.saveButton} disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Save Changes'}
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
};

export default EditTaskModal;
