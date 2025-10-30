import { z } from 'zod';

/**
 * Board validation schemas per OpenAPI specification
 * - Name: 1-255 characters, required
 * - Trimmed whitespace
 */

export const createBoardSchema = z.object({
  body: z.object({
    name: z
      .string({
        required_error: 'Board name is required',
        invalid_type_error: 'Board name must be a string',
      })
      .min(1, 'Board name cannot be empty')
      .max(255, 'Board name cannot exceed 255 characters')
      .transform((val) => val.trim()),
  }),
});

export const updateBoardSchema = z.object({
  params: z.object({
    id: z.string().uuid('Board ID must be a valid UUID'),
  }),
  body: z.object({
    name: z
      .string({
        required_error: 'Board name is required',
        invalid_type_error: 'Board name must be a string',
      })
      .min(1, 'Board name cannot be empty')
      .max(255, 'Board name cannot exceed 255 characters')
      .transform((val) => val.trim()),
  }),
});

export const getBoardByIdSchema = z.object({
  params: z.object({
    id: z.string().uuid('Board ID must be a valid UUID'),
  }),
});

export const deleteBoardSchema = z.object({
  params: z.object({
    id: z.string().uuid('Board ID must be a valid UUID'),
  }),
});

// Type exports for TypeScript
export type CreateBoardInput = z.infer<typeof createBoardSchema>['body'];
export type UpdateBoardInput = z.infer<typeof updateBoardSchema>['body'];
export type BoardIdParam = z.infer<typeof getBoardByIdSchema>['params'];
