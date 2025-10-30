import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBoards } from '../hooks/useBoards';
import { Board } from '../types/board';
import BoardCard from '../components/Board/BoardCard';
import CreateBoardForm from '../components/Board/CreateBoardForm';
import EditBoardModal from '../components/Board/EditBoardModal';
import { Header, Container } from '../components/layout';
import { Button, ThemeToggle } from '../components/common';
import styles from './Dashboard.module.css';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { boards, loading, error, createBoard, updateBoard, deleteBoard } = useBoards(true);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingBoard, setEditingBoard] = useState<Board | null>(null);

  const handleCreateBoard = async (name: string) => {
    try {
      await createBoard({ name });
      setShowCreateForm(false);
    } catch (err) {
      // Error is handled by context
      console.error('Failed to create board:', err);
    }
  };

  const handleEditBoard = async (boardId: string, newName: string) => {
    try {
      await updateBoard(boardId, { name: newName });
      setEditingBoard(null);
    } catch (err) {
      // Error is handled by context
      console.error('Failed to update board:', err);
    }
  };

  const handleDeleteBoard = async (boardId: string) => {
    try {
      await deleteBoard(boardId);
    } catch (err) {
      // Error is handled by context
      console.error('Failed to delete board:', err);
    }
  };

  const handleBoardClick = (board: Board) => {
    navigate(`/boards/${board.id}`);
  };

  return (
    <div className={styles.dashboard}>
      <Header title="My Boards">
        <ThemeToggle />
        <Button
          variant="primary"
          size="md"
          onClick={() => setShowCreateForm(true)}
          disabled={loading}
        >
          + Create Board
        </Button>
      </Header>

      <Container maxWidth="xl" as="main">
        {error && (
          <div className={styles.error} role="alert">
            <span className={styles.errorIcon}>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {showCreateForm && (
          <div className={styles.createFormContainer}>
            <CreateBoardForm
              onSubmit={handleCreateBoard}
              onCancel={() => setShowCreateForm(false)}
            />
          </div>
        )}

        {loading && boards.length === 0 ? (
          <div className={styles.loading}>
            <div className={styles.spinner} />
            <p>Loading boards...</p>
          </div>
        ) : boards.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>📋</div>
            <h2>No boards yet</h2>
            <p>Create your first board to start organizing tasks</p>
            <Button variant="primary" size="lg" onClick={() => setShowCreateForm(true)}>
              Create Your First Board
            </Button>
          </div>
        ) : (
          <div className={styles.boardGrid}>
            {boards.map((board) => (
              <BoardCard
                key={board.id}
                board={board}
                onClick={() => handleBoardClick(board)}
                onEdit={() => setEditingBoard(board)}
                onDelete={() => handleDeleteBoard(board.id)}
              />
            ))}
          </div>
        )}

        <EditBoardModal
          board={editingBoard}
          isOpen={editingBoard !== null}
          onSave={(boardId, newName) => handleEditBoard(boardId, newName)}
          onCancel={() => setEditingBoard(null)}
        />
      </Container>
    </div>
  );
};

export default Dashboard;
