import React, { useState, useEffect, useRef } from 'react';
import { Board } from '../../types';
import styles from './EditBoardModal.module.css';

interface EditBoardModalProps {
  board: Board | null;
  isOpen: boolean;
  onSave: (boardId: string, newName: string) => void;
  onCancel: () => void;
}

const EditBoardModal: React.FC<EditBoardModalProps> = ({ board, isOpen, onSave, onCancel }) => {
  const [boardName, setBoardName] = useState('');
  const [error, setError] = useState('');
  const modalRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && board) {
      setBoardName(board.name);
      setError('');
      // Focus the input when modal opens
      setTimeout(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      }, 0);
    }
  }, [isOpen, board]);

  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onCancel]);

  const validateBoardName = (name: string): string | null => {
    const trimmedName = name.trim();

    if (trimmedName.length === 0) {
      return 'Board name is required';
    }

    if (trimmedName.length > 255) {
      return 'Board name must be 255 characters or less';
    }

    return null;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!board) return;

    const validationError = validateBoardName(boardName);
    if (validationError) {
      setError(validationError);
      return;
    }

    onSave(board.id, boardName.trim());
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setBoardName(value);

    if (error) {
      setError('');
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onCancel();
    }
  };

  if (!isOpen || !board) {
    return null;
  }

  const isSubmitDisabled = boardName.trim().length === 0 || boardName.trim() === board.name;

  return (
    <div
      className={styles.overlay}
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-board-title"
    >
      <div className={styles.modal} ref={modalRef}>
        <div className={styles.header}>
          <h2 id="edit-board-title" className={styles.title}>
            Edit Board
          </h2>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onCancel}
            aria-label="Close modal"
          >
            ×
          </button>
        </div>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <div className={styles.formGroup}>
            <label htmlFor="edit-board-name" className={styles.label}>
              Board Name
            </label>
            <input
              ref={inputRef}
              type="text"
              id="edit-board-name"
              className={`${styles.input} ${error ? styles.inputError : ''}`}
              value={boardName}
              onChange={handleChange}
              placeholder="Enter board name"
              maxLength={255}
              aria-invalid={!!error}
              aria-describedby={error ? 'edit-board-name-error' : undefined}
            />
            {error && (
              <span id="edit-board-name-error" className={styles.errorMessage} role="alert">
                {error}
              </span>
            )}
          </div>

          <div className={styles.actions}>
            <button
              type="submit"
              className={styles.saveButton}
              disabled={isSubmitDisabled}
              aria-label="Save board changes"
            >
              Save Changes
            </button>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={onCancel}
              aria-label="Cancel editing"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditBoardModal;
