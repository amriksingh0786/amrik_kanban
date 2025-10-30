import React from 'react';
import { Board } from '../../types';
import { Card, Button } from '../common';
import styles from './BoardCard.module.css';

interface BoardCardProps {
  board: Board;
  onEdit: (board: Board) => void;
  onDelete: (boardId: string) => void;
  onClick: (boardId: string) => void;
}

const BoardCard: React.FC<BoardCardProps> = ({ board, onEdit, onDelete, onClick }) => {
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const handleCardClick = () => {
    onClick(board.id);
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit(board);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete "${board.name}"?`)) {
      onDelete(board.id);
    }
  };

  return (
    <Card
      hoverable
      padding="lg"
      onClick={handleCardClick}
      className={styles.boardCard}
      aria-label={`Board: ${board.name}`}
    >
      <div className={styles.content}>
        <h3 className={styles.title}>{board.name}</h3>
        <time className={styles.date} dateTime={board.createdAt}>
          Created {formatDate(board.createdAt)}
        </time>
      </div>

      <div className={styles.actions}>
        <Button
          variant="primary"
          size="sm"
          onClick={handleEdit}
          aria-label={`Edit board ${board.name}`}
          className={styles.editButton}
        >
          Edit
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={handleDelete}
          aria-label={`Delete board ${board.name}`}
          className={styles.deleteButton}
        >
          Delete
        </Button>
      </div>
    </Card>
  );
};

export default BoardCard;
