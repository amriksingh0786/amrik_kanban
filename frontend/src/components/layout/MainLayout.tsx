import React, { useState } from 'react';
import { useBoards } from '../../hooks/useBoards';
import { Sidebar } from './Sidebar';
import CreateBoardForm from '../Board/CreateBoardForm';
import styles from './MainLayout.module.css';

interface MainLayoutProps {
  children: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const { boards, createBoard } = useBoards(true);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const handleCreateBoard = async (name: string) => {
    try {
      await createBoard({ name });
      setShowCreateForm(false);
    } catch (error) {
      console.error('Failed to create board:', error);
    }
  };

  return (
    <div className={styles.mainLayout}>
      <Sidebar boards={boards} onCreateBoard={() => setShowCreateForm(true)} />
      <div className={styles.content}>{children}</div>

      {showCreateForm && (
        <div className={styles.modalOverlay} onClick={() => setShowCreateForm(false)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <CreateBoardForm
              onSubmit={handleCreateBoard}
              onCancel={() => setShowCreateForm(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default MainLayout;
