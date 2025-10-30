import { useEffect } from 'react';
import { useBoardContext } from '../context/BoardContext';

/**
 * Custom hook for board operations
 * Provides access to board state and operations with automatic fetching
 */
export const useBoards = (autoFetch: boolean = true) => {
  const { boards, loading, error, fetchBoards, createBoard, updateBoard, deleteBoard } =
    useBoardContext();

  useEffect(() => {
    if (autoFetch) {
      fetchBoards();
    }
  }, [autoFetch]); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    boards,
    loading,
    error,
    fetchBoards,
    createBoard,
    updateBoard,
    deleteBoard,
  };
};

export default useBoards;
