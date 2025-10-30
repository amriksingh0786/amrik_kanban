import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Board } from '../../types/board';
import { ThemeToggle } from '../common';
import styles from './Sidebar.module.css';

interface SidebarProps {
  boards: Board[];
  onCreateBoard: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ boards, onCreateBoard }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (boardId: string) => {
    return location.pathname.includes(boardId);
  };

  return (
    <aside className={styles.sidebar}>
      <div className={styles.header}>
        <div className={styles.logo}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <rect x="4" y="4" width="6" height="6" fill="#635FC7" rx="1" />
            <rect x="4" y="14" width="6" height="6" fill="#635FC7" rx="1" opacity="0.5" />
            <rect x="14" y="4" width="6" height="6" fill="#635FC7" rx="1" opacity="0.5" />
          </svg>
          <span>kanban</span>
        </div>
      </div>

      <div className={styles.content}>
        <div className={styles.boardsSection}>
          <h2 className={styles.sectionTitle}>ALL BOARDS ({boards.length})</h2>
          <nav className={styles.boardList}>
            {boards.map((board) => (
              <button
                key={board.id}
                className={`${styles.boardItem} ${isActive(board.id) ? styles.active : ''}`}
                onClick={() => navigate(`/boards/${board.id}`)}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <rect width="16" height="16" fill="currentColor" opacity="0.25" rx="2" />
                  <rect x="3" y="3" width="10" height="2" fill="currentColor" rx="1" />
                  <rect x="3" y="7" width="7" height="2" fill="currentColor" rx="1" />
                  <rect x="3" y="11" width="9" height="2" fill="currentColor" rx="1" />
                </svg>
                <span>{board.name}</span>
              </button>
            ))}
            <button className={styles.createBoard} onClick={onCreateBoard}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect width="16" height="16" fill="currentColor" opacity="0.25" rx="2" />
                <path
                  d="M8 4v8M4 8h8"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              <span>+ Create New Board</span>
            </button>
          </nav>
        </div>
      </div>

      <div className={styles.footer}>
        <ThemeToggle />
      </div>
    </aside>
  );
};

export default Sidebar;
