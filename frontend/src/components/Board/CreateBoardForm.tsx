import React, { useState } from 'react';
import { Input, Button } from '../common';
import styles from './CreateBoardForm.module.css';

interface CreateBoardFormProps {
  onSubmit: (boardName: string) => void;
  onCancel: () => void;
}

const CreateBoardForm: React.FC<CreateBoardFormProps> = ({ onSubmit, onCancel }) => {
  const [boardName, setBoardName] = useState('');
  const [error, setError] = useState('');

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

    const validationError = validateBoardName(boardName);
    if (validationError) {
      setError(validationError);
      return;
    }

    onSubmit(boardName.trim());
    setBoardName('');
    setError('');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setBoardName(value);

    // Clear error when user starts typing
    if (error) {
      setError('');
    }
  };

  const handleCancel = () => {
    setBoardName('');
    setError('');
    onCancel();
  };

  const isSubmitDisabled = boardName.trim().length === 0;

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <Input
        id="board-name"
        label="Board Name"
        type="text"
        value={boardName}
        onChange={handleChange}
        placeholder="Enter board name"
        maxLength={255}
        error={error}
        autoFocus
      />

      <div className={styles.actions}>
        <Button
          type="submit"
          variant="primary"
          size="md"
          disabled={isSubmitDisabled}
          aria-label="Create board"
          fullWidth
        >
          Create Board
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="md"
          onClick={handleCancel}
          aria-label="Cancel board creation"
          fullWidth
        >
          Cancel
        </Button>
      </div>
    </form>
  );
};

export default CreateBoardForm;
