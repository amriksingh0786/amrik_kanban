import React, { useState } from 'react';
import { TaskStatus } from '../../types/task';
import { getStatusDisplayName } from '../../types/task';
import { Input, Button } from '../common';
import styles from './CreateTaskForm.module.css';

interface CreateTaskFormProps {
  boardId: string;
  onSubmit: (data: {
    title: string;
    description: string | null;
    status: TaskStatus;
  }) => Promise<void>;
  onCancel: () => void;
}

const TASK_STATUSES: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'DONE'];

export const CreateTaskForm: React.FC<CreateTaskFormProps> = ({ onSubmit, onCancel }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('TODO');
  const [errors, setErrors] = useState<{ title?: string; description?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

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
      await onSubmit({
        title: title.trim(),
        description: description.trim() || null,
        status,
      });
      // Reset form on success
      setTitle('');
      setDescription('');
      setStatus('TODO');
      setErrors({});
    } catch (error) {
      console.error('Failed to create task:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className={styles.createTaskForm} onSubmit={handleSubmit} noValidate>
      <div className={styles.formGroup}>
        <label htmlFor="task-title" className={styles.label}>
          Title{' '}
          <span className={styles.required} aria-label="required">
            *
          </span>
        </label>
        <Input
          id="task-title"
          type="text"
          value={title}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTitle(e.target.value)}
          placeholder="Enter task title"
          maxLength={255}
          error={errors.title}
          disabled={isSubmitting}
          aria-required="true"
        />
        <span className={styles.charCount} aria-live="polite">
          {title.length}/255
        </span>
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="task-description" className={styles.label}>
          Description
        </label>
        <textarea
          id="task-description"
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
        <label htmlFor="task-status" className={styles.label}>
          Status
        </label>
        <select
          id="task-status"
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

      <div className={styles.actions}>
        <Button
          type="button"
          variant="secondary"
          size="md"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          size="md"
          disabled={isSubmitting}
          loading={isSubmitting}
        >
          {isSubmitting ? 'Creating...' : 'Create Task'}
        </Button>
      </div>
    </form>
  );
};

export default CreateTaskForm;
