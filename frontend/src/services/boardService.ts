import apiClient from './api';
import {
  Board,
  BoardWithTasks,
  CreateBoardRequest,
  UpdateBoardRequest,
  BoardsResponse,
  BoardResponse,
} from '../types/board';

/**
 * Board API Service
 * All board-related API calls following OpenAPI spec
 */

export const boardService = {
  /**
   * Get all boards
   */
  async getAllBoards(): Promise<Board[]> {
    const response = await apiClient.get<BoardsResponse>('/boards');
    return response.data.boards;
  },

  /**
   * Get board by ID with tasks
   */
  async getBoardById(id: string): Promise<BoardWithTasks> {
    const response = await apiClient.get<BoardResponse>(`/boards/${id}`);
    return response.data.board as BoardWithTasks;
  },

  /**
   * Create a new board
   */
  async createBoard(data: CreateBoardRequest): Promise<Board> {
    const response = await apiClient.post<BoardResponse>('/boards', data);
    return response.data.board as Board;
  },

  /**
   * Update board name
   */
  async updateBoard(id: string, data: UpdateBoardRequest): Promise<Board> {
    const response = await apiClient.put<BoardResponse>(`/boards/${id}`, data);
    return response.data.board as Board;
  },

  /**
   * Delete board
   */
  async deleteBoard(id: string): Promise<void> {
    await apiClient.delete(`/boards/${id}`);
  },
};

export default boardService;
