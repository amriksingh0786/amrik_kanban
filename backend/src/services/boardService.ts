import { PrismaClient, Board } from '@prisma/client';
import { AppError } from '../api/middleware/errorHandler';

const prisma = new PrismaClient();

export interface BoardWithTasks extends Board {
  tasks: any[];
}

/**
 * Board Service
 * CRUD operations for boards following OpenAPI specification
 */
export class BoardService {
  /**
   * Get all boards ordered by creation date
   * @returns Array of all boards
   */
  async getAllBoards(): Promise<Board[]> {
    return await prisma.board.findMany({
      orderBy: {
        createdAt: 'asc',
      },
    });
  }

  /**
   * Get board by ID with all associated tasks
   * @param id Board UUID
   * @returns Board with tasks ordered by position
   * @throws AppError with 404 if board not found
   */
  async getBoardById(id: string): Promise<BoardWithTasks> {
    const board = await prisma.board.findUnique({
      where: { id },
      include: {
        tasks: {
          orderBy: {
            position: 'asc',
          },
        },
      },
    });

    if (!board) {
      throw new AppError(404, 'Board not found', 'NOT_FOUND');
    }

    return board;
  }

  /**
   * Create a new board
   * @param name Board name (1-255 characters, trimmed)
   * @returns Created board
   */
  async createBoard(name: string): Promise<Board> {
    return await prisma.board.create({
      data: {
        name,
      },
    });
  }

  /**
   * Update board name
   * @param id Board UUID
   * @param name New board name (1-255 characters, trimmed)
   * @returns Updated board
   * @throws AppError with 404 if board not found
   */
  async updateBoard(id: string, name: string): Promise<Board> {
    try {
      return await prisma.board.update({
        where: { id },
        data: {
          name,
          updatedAt: new Date(),
        },
      });
    } catch (error: any) {
      if (error.code === 'P2025') {
        // Prisma error code for record not found
        throw new AppError(404, 'Board not found', 'NOT_FOUND');
      }
      throw error;
    }
  }

  /**
   * Delete board and cascade delete all associated tasks
   * @param id Board UUID
   * @throws AppError with 404 if board not found
   */
  async deleteBoard(id: string): Promise<void> {
    try {
      await prisma.board.delete({
        where: { id },
      });
    } catch (error: any) {
      if (error.code === 'P2025') {
        // Prisma error code for record not found
        throw new AppError(404, 'Board not found', 'NOT_FOUND');
      }
      throw error;
    }
  }
}

export default new BoardService();
