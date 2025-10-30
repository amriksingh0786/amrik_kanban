import { Router, Request, Response, NextFunction } from 'express';
import boardService from '../../services/boardService';
import { validate } from '../middleware/validate';
import {
  createBoardSchema,
  updateBoardSchema,
  getBoardByIdSchema,
  deleteBoardSchema,
} from '../schemas/board.schema';
import logger from '../../utils/logger';

const router = Router();

/**
 * GET /api/v1/boards
 * Get all boards ordered by creation date
 */
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    logger.info('Fetching all boards', { requestId: (req as any).requestId });

    const boards = await boardService.getAllBoards();

    res.status(200).json({ boards });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/v1/boards
 * Create a new board
 */
router.post(
  '/',
  validate(createBoardSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { name } = req.body;

      logger.info('Creating board', {
        requestId: (req as any).requestId,
        name,
      });

      const board = await boardService.createBoard(name);

      logger.info('Board created successfully', {
        requestId: (req as any).requestId,
        boardId: board.id,
      });

      res.status(201).json({ board });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /api/v1/boards/:id
 * Get board by ID with all tasks
 */
router.get(
  '/:id',
  validate(getBoardByIdSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;

      logger.info('Fetching board by ID', {
        requestId: (req as any).requestId,
        boardId: id,
      });

      const board = await boardService.getBoardById(id);

      res.status(200).json({ board });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * PUT /api/v1/boards/:id
 * Update board name
 */
router.put(
  '/:id',
  validate(updateBoardSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const { name } = req.body;

      logger.info('Updating board', {
        requestId: (req as any).requestId,
        boardId: id,
        newName: name,
      });

      const board = await boardService.updateBoard(id, name);

      logger.info('Board updated successfully', {
        requestId: (req as any).requestId,
        boardId: id,
      });

      res.status(200).json({ board });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * DELETE /api/v1/boards/:id
 * Delete board and cascade delete all tasks
 */
router.delete(
  '/:id',
  validate(deleteBoardSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;

      logger.info('Deleting board', {
        requestId: (req as any).requestId,
        boardId: id,
      });

      await boardService.deleteBoard(id);

      logger.info('Board deleted successfully', {
        requestId: (req as any).requestId,
        boardId: id,
      });

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
);

export default router;
