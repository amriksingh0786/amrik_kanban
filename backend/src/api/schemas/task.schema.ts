import { z } from 'zod';

/**
 * Task validation schemas per OpenAPI specification
 * - Title: 1-255 characters, required
 * - Description: Optional, max 5000 characters, nullable
 * - Status: Enum (TODO, IN_PROGRESS, DONE)
 * - Position: Integer, min 0
 * - Trimmed whitespace
 */

// Task status enum
export const TaskStatus = z.enum(['TODO', 'IN_PROGRESS', 'DONE']);

export const createTaskSchema = z.object({
  body: z.object({
    boardId: z
      .string({
        required_error: 'Board ID is required',
        invalid_type_error: 'Board ID must be a string',
      })
      .uuid('Board ID must be a valid UUID'),
    title: z
      .string({
        required_error: 'Task title is required',
        invalid_type_error: 'Task title must be a string',
      })
      .min(1, 'Task title cannot be empty')
      .max(255, 'Task title cannot exceed 255 characters')
      .transform((val) => val.trim()),
    description: z
      .string()
      .max(5000, 'Task description cannot exceed 5000 characters')
      .transform((val) => val.trim())
      .optional(),
    status: TaskStatus.default('TODO').optional(),
  }),
});

export const updateTaskSchema = z.object({
  params: z.object({
    id: z.string().uuid('Task ID must be a valid UUID'),
  }),
  body: z
    .object({
      title: z
        .string({
          invalid_type_error: 'Task title must be a string',
        })
        .min(1, 'Task title cannot be empty')
        .max(255, 'Task title cannot exceed 255 characters')
        .transform((val) => val.trim())
        .optional(),
      description: z
        .string()
        .max(5000, 'Task description cannot exceed 5000 characters')
        .transform((val) => val.trim())
        .nullable()
        .optional(),
      status: TaskStatus.optional(),
      position: z
        .number({
          invalid_type_error: 'Position must be a number',
        })
        .int('Position must be an integer')
        .min(0, 'Position must be 0 or greater')
        .optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided for update',
    }),
});

export const getTaskByIdSchema = z.object({
  params: z.object({
    id: z.string().uuid('Task ID must be a valid UUID'),
  }),
});

export const deleteTaskSchema = z.object({
  params: z.object({
    id: z.string().uuid('Task ID must be a valid UUID'),
  }),
});

// Type exports for TypeScript
export type CreateTaskInput = z.infer<typeof createTaskSchema>['body'];
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>['body'];
export type TaskIdParam = z.infer<typeof getTaskByIdSchema>['params'];
export type TaskStatusType = z.infer<typeof TaskStatus>;
