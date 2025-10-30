import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Board, CreateBoardRequest, UpdateBoardRequest } from '../types/board';
import boardService from '../services/boardService';

interface BoardContextType {
  boards: Board[];
  loading: boolean;
  error: string | null;
  fetchBoards: () => Promise<void>;
  createBoard: (data: CreateBoardRequest) => Promise<Board>;
  updateBoard: (id: string, data: UpdateBoardRequest) => Promise<Board>;
  deleteBoard: (id: string) => Promise<void>;
}

const BoardContext = createContext<BoardContextType | undefined>(undefined);

interface BoardProviderProps {
  children: ReactNode;
}

export const BoardProvider: React.FC<BoardProviderProps> = ({ children }) => {
  const [boards, setBoards] = useState<Board[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBoards = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const fetchedBoards = await boardService.getAllBoards();
      setBoards(fetchedBoards);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to fetch boards');
      console.error('Error fetching boards:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const createBoard = useCallback(async (data: CreateBoardRequest): Promise<Board> => {
    try {
      setLoading(true);
      setError(null);
      const newBoard = await boardService.createBoard(data);
      setBoards((prev) => [...prev, newBoard]);
      return newBoard;
    } catch (err: any) {
      const errorMessage = err.response?.data?.error?.message || 'Failed to create board';
      setError(errorMessage);
      console.error('Error creating board:', err);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const updateBoard = useCallback(async (id: string, data: UpdateBoardRequest): Promise<Board> => {
    try {
      setLoading(true);
      setError(null);
      const updatedBoard = await boardService.updateBoard(id, data);
      setBoards((prev) => prev.map((board) => (board.id === id ? updatedBoard : board)));
      return updatedBoard;
    } catch (err: any) {
      const errorMessage = err.response?.data?.error?.message || 'Failed to update board';
      setError(errorMessage);
      console.error('Error updating board:', err);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteBoard = useCallback(async (id: string): Promise<void> => {
    try {
      setLoading(true);
      setError(null);
      await boardService.deleteBoard(id);
      setBoards((prev) => prev.filter((board) => board.id !== id));
    } catch (err: any) {
      const errorMessage = err.response?.data?.error?.message || 'Failed to delete board';
      setError(errorMessage);
      console.error('Error deleting board:', err);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const value: BoardContextType = {
    boards,
    loading,
    error,
    fetchBoards,
    createBoard,
    updateBoard,
    deleteBoard,
  };

  return <BoardContext.Provider value={value}>{children}</BoardContext.Provider>;
};

export const useBoardContext = () => {
  const context = useContext(BoardContext);
  if (context === undefined) {
    throw new Error('useBoardContext must be used within BoardProvider');
  }
  return context;
};

export default BoardContext;
