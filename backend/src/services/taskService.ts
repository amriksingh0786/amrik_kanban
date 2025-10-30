import { PrismaClient, Task } from '@prisma/client';
import { AppError } from '../api/middleware/errorHandler';

const prisma = new PrismaClient();

// Task with board information
export interface TaskWithBoard extends Task {
  board: {
    id: string;
    name: string;
    createdAt: Date;
    updatedAt: Date;
  };
}

// Task update input type
export interface TaskUpdateInput {
  title?: string;
  description?: string | null;
  status?: string;
  position?: number;
}

/**
 * Task Service
 * CRUD operations for tasks following OpenAPI specification
 */
export class TaskService {
  /**
   * Get maximum position for tasks in a specific status column
   * Used for auto-positioning new tasks
   * @param boardId Board UUID
   * @param status Task status (TODO, IN_PROGRESS, DONE)
   * @returns Maximum position number or 0 if no tasks exist
   */
  private async getMaxPosition(boardId: string, status: string): Promise<number> {
    const result = await prisma.task.aggregate({
      where: {
        boardId,
        status,
      },
      _max: {
        position: true,
      },
    });

    return result._max.position ?? -1;
  }

  /**
   * Create a new task
   * @param boardId Board UUID
   * @param title Task title (1-255 characters, trimmed)
   * @param description Optional task description (max 5000 characters, trimmed)
   * @param status Task status (default: TODO)
   * @returns Created task
   * @throws AppError with 404 if board not found
   */
  async createTask(
    boardId: string,
    title: string,
    description?: string,
    status: string = 'TODO'
  ): Promise<Task> {
    // Verify board exists
    const board = await prisma.board.findUnique({
      where: { id: boardId },
    });

    if (!board) {
      throw new AppError(404, 'Board not found', 'NOT_FOUND');
    }

    // Auto-calculate position (max + 1 for the status column)
    const maxPosition = await this.getMaxPosition(boardId, status);
    const position = maxPosition + 1;

    return await prisma.task.create({
      data: {
        boardId,
        title,
        description,
        status,
        position,
      },
    });
  }

  /**
   * Get task by ID with board information
   * @param id Task UUID
   * @returns Task with board details
   * @throws AppError with 404 if task not found
   */
  async getTaskById(id: string): Promise<TaskWithBoard> {
    const task = await prisma.task.findUnique({
      where: { id },
      include: {
        board: true,
      },
    });

    if (!task) {
      throw new AppError(404, 'Task not found', 'NOT_FOUND');
    }

    return task;
  }

  /**
   * Update task with partial data
   * @param id Task UUID
   * @param updates Partial task update data
   * @returns Updated task
   * @throws AppError with 404 if task not found
   */
  async updateTask(id: string, updates: TaskUpdateInput): Promise<Task> {
    try {
      return await prisma.task.update({
        where: { id },
        data: {
          ...updates,
          updatedAt: new Date(),
        },
      });
    } catch (error: any) {
      if (error.code === 'P2025') {
        // Prisma error code for record not found
        throw new AppError(404, 'Task not found', 'NOT_FOUND');
      }
      throw error;
    }
  }

  /**
   * Delete task
   * @param id Task UUID
   * @throws AppError with 404 if task not found
   */
  async deleteTask(id: string): Promise<void> {
    try {
      await prisma.task.delete({
        where: { id },
      });
    } catch (error: any) {
      if (error.code === 'P2025') {
        // Prisma error code for record not found
        throw new AppError(404, 'Task not found', 'NOT_FOUND');
      }
      throw error;
    }
  }
}

export default new TaskService();
