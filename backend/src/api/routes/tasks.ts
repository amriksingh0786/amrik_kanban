import { Router, Request, Response, NextFunction } from 'express';
import taskService from '../../services/taskService';
import { validate } from '../middleware/validate';
import {
  createTaskSchema,
  updateTaskSchema,
  getTaskByIdSchema,
  deleteTaskSchema,
} from '../schemas/task.schema';
import logger from '../../utils/logger';

const router = Router();

/**
 * POST /api/v1/tasks
 * Create a new task
 */
router.post(
  '/',
  validate(createTaskSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { boardId, title, description, status } = req.body;

      logger.info('Creating task', {
        requestId: (req as any).id,
        boardId,
        title,
        status,
      });

      const task = await taskService.createTask(boardId, title, description, status);

      logger.info('Task created successfully', {
        requestId: (req as any).id,
        taskId: task.id,
        boardId: task.boardId,
      });

      res.status(201).json({ task });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /api/v1/tasks/:id
 * Get task by ID with board information
 */
router.get(
  '/:id',
  validate(getTaskByIdSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;

      logger.info('Fetching task by ID', {
        requestId: (req as any).id,
        taskId: id,
      });

      const task = await taskService.getTaskById(id);

      res.status(200).json({ task });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * PATCH /api/v1/tasks/:id
 * Update task (partial update)
 */
router.patch(
  '/:id',
  validate(updateTaskSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const updates = req.body;

      logger.info('Updating task', {
        requestId: (req as any).id,
        taskId: id,
        updates: Object.keys(updates),
      });

      const task = await taskService.updateTask(id, updates);

      logger.info('Task updated successfully', {
        requestId: (req as any).id,
        taskId: id,
      });

      res.status(200).json({ task });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * DELETE /api/v1/tasks/:id
 * Delete task
 */
router.delete(
  '/:id',
  validate(deleteTaskSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;

      logger.info('Deleting task', {
        requestId: (req as any).id,
        taskId: id,
      });

      await taskService.deleteTask(id);

      logger.info('Task deleted successfully', {
        requestId: (req as any).id,
        taskId: id,
      });

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
);

export default router;
