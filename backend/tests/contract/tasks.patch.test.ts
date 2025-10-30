import request from 'supertest';
import app from '../../src/app';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('PATCH /api/v1/tasks/:id - Contract Test', () => {
  let testBoardId: string;
  let testTaskId: string;

  beforeEach(async () => {
    // Create a test board
    const board = await prisma.board.create({
      data: { name: 'Test Board' },
    });
    testBoardId = board.id;

    // Create a test task
    const task = await prisma.task.create({
      data: {
        boardId: testBoardId,
        title: 'Original Task Title',
        description: 'Original Description',
        status: 'TODO',
        position: 0,
      },
    });
    testTaskId = task.id;
  });

  afterEach(async () => {
    await prisma.task.deleteMany();
    await prisma.board.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should return 200 with updated task when updating title', async () => {
    // Arrange
    const updateData = {
      title: 'Updated Task Title',
    };

    // Act
    const response = await request(app)
      .patch(`/api/v1/tasks/${testTaskId}`)
      .send(updateData)
      .expect(200);

    // Assert: Response structure matches OpenAPI spec
    expect(response.body).toHaveProperty('task');
    expect(response.body.task).toHaveProperty('id', testTaskId);
    expect(response.body.task).toHaveProperty('title', 'Updated Task Title');
    expect(response.body.task).toHaveProperty('description', 'Original Description');
    expect(response.body.task).toHaveProperty('status', 'TODO');
    expect(response.body.task).toHaveProperty('position', 0);

    // Verify task was actually updated in database
    const taskInDb = await prisma.task.findUnique({
      where: { id: testTaskId },
    });
    expect(taskInDb?.title).toBe('Updated Task Title');
  });

  it('should return 200 when updating description', async () => {
    // Arrange
    const updateData = {
      description: 'Updated Description',
    };

    // Act
    const response = await request(app)
      .patch(`/api/v1/tasks/${testTaskId}`)
      .send(updateData)
      .expect(200);

    // Assert
    expect(response.body.task.description).toBe('Updated Description');
    expect(response.body.task.title).toBe('Original Task Title'); // Unchanged
  });

  it('should return 200 when setting description to null', async () => {
    // Arrange
    const updateData = {
      description: null,
    };

    // Act
    const response = await request(app)
      .patch(`/api/v1/tasks/${testTaskId}`)
      .send(updateData)
      .expect(200);

    // Assert: Description should be nullable per OpenAPI spec
    expect(response.body.task.description).toBeNull();

    // Verify in database
    const taskInDb = await prisma.task.findUnique({
      where: { id: testTaskId },
    });
    expect(taskInDb?.description).toBeNull();
  });

  it('should return 200 when updating status from TODO to IN_PROGRESS', async () => {
    // Arrange
    const updateData = {
      status: 'IN_PROGRESS',
    };

    // Act
    const response = await request(app)
      .patch(`/api/v1/tasks/${testTaskId}`)
      .send(updateData)
      .expect(200);

    // Assert
    expect(response.body.task.status).toBe('IN_PROGRESS');
  });

  it('should return 200 when updating status from IN_PROGRESS to DONE', async () => {
    // Arrange: Update task to IN_PROGRESS first
    await prisma.task.update({
      where: { id: testTaskId },
      data: { status: 'IN_PROGRESS' },
    });

    const updateData = {
      status: 'DONE',
    };

    // Act
    const response = await request(app)
      .patch(`/api/v1/tasks/${testTaskId}`)
      .send(updateData)
      .expect(200);

    // Assert
    expect(response.body.task.status).toBe('DONE');
  });

  it('should return 200 when updating status from DONE back to TODO', async () => {
    // Arrange: Update task to DONE first
    await prisma.task.update({
      where: { id: testTaskId },
      data: { status: 'DONE' },
    });

    const updateData = {
      status: 'TODO',
    };

    // Act
    const response = await request(app)
      .patch(`/api/v1/tasks/${testTaskId}`)
      .send(updateData)
      .expect(200);

    // Assert
    expect(response.body.task.status).toBe('TODO');
  });

  it('should return 200 when updating position', async () => {
    // Arrange
    const updateData = {
      position: 5,
    };

    // Act
    const response = await request(app)
      .patch(`/api/v1/tasks/${testTaskId}`)
      .send(updateData)
      .expect(200);

    // Assert
    expect(response.body.task.position).toBe(5);
  });

  it('should return 200 when updating position to 0', async () => {
    // Arrange: Set position to non-zero first
    await prisma.task.update({
      where: { id: testTaskId },
      data: { position: 10 },
    });

    const updateData = {
      position: 0,
    };

    // Act
    const response = await request(app)
      .patch(`/api/v1/tasks/${testTaskId}`)
      .send(updateData)
      .expect(200);

    // Assert: Position 0 should be valid (minimum: 0 per OpenAPI spec)
    expect(response.body.task.position).toBe(0);
  });

  it('should return 200 when updating multiple fields simultaneously', async () => {
    // Arrange
    const updateData = {
      title: 'New Title',
      description: 'New Description',
      status: 'IN_PROGRESS',
      position: 3,
    };

    // Act
    const response = await request(app)
      .patch(`/api/v1/tasks/${testTaskId}`)
      .send(updateData)
      .expect(200);

    // Assert: All fields should be updated
    expect(response.body.task.title).toBe('New Title');
    expect(response.body.task.description).toBe('New Description');
    expect(response.body.task.status).toBe('IN_PROGRESS');
    expect(response.body.task.position).toBe(3);
  });

  it('should return 200 when updating title and status only', async () => {
    // Arrange
    const updateData = {
      title: 'Partially Updated',
      status: 'DONE',
    };

    // Act
    const response = await request(app)
      .patch(`/api/v1/tasks/${testTaskId}`)
      .send(updateData)
      .expect(200);

    // Assert: Updated fields changed, others unchanged
    expect(response.body.task.title).toBe('Partially Updated');
    expect(response.body.task.status).toBe('DONE');
    expect(response.body.task.description).toBe('Original Description');
    expect(response.body.task.position).toBe(0);
  });

  it('should return 400 when no fields provided', async () => {
    // Arrange: Empty update object
    const updateData = {};

    // Act
    const response = await request(app)
      .patch(`/api/v1/tasks/${testTaskId}`)
      .send(updateData)
      .expect(400);

    // Assert: minProperties: 1 per OpenAPI UpdateTaskRequest schema
    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toHaveProperty('code', 'VALIDATION_ERROR');
  });

  it('should return 400 when title is empty string', async () => {
    // Arrange
    const updateData = {
      title: '',
    };

    // Act
    const response = await request(app)
      .patch(`/api/v1/tasks/${testTaskId}`)
      .send(updateData)
      .expect(400);

    // Assert
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    const titleError = response.body.error.details.find((d: any) => d.field === 'title');
    expect(titleError).toBeDefined();
  });

  it('should return 400 when title exceeds 255 characters', async () => {
    // Arrange
    const updateData = {
      title: 'a'.repeat(256),
    };

    // Act
    const response = await request(app)
      .patch(`/api/v1/tasks/${testTaskId}`)
      .send(updateData)
      .expect(400);

    // Assert
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    const titleError = response.body.error.details.find((d: any) => d.field === 'title');
    expect(titleError).toBeDefined();
  });

  it('should accept title with exactly 255 characters', async () => {
    // Arrange
    const updateData = {
      title: 'a'.repeat(255),
    };

    // Act
    const response = await request(app)
      .patch(`/api/v1/tasks/${testTaskId}`)
      .send(updateData)
      .expect(200);

    // Assert
    expect(response.body.task.title).toHaveLength(255);
  });

  it('should return 400 when description exceeds 5000 characters', async () => {
    // Arrange
    const updateData = {
      description: 'a'.repeat(5001),
    };

    // Act
    const response = await request(app)
      .patch(`/api/v1/tasks/${testTaskId}`)
      .send(updateData)
      .expect(400);

    // Assert
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    const descriptionError = response.body.error.details.find(
      (d: any) => d.field === 'description'
    );
    expect(descriptionError).toBeDefined();
  });

  it('should accept description with exactly 5000 characters', async () => {
    // Arrange
    const updateData = {
      description: 'a'.repeat(5000),
    };

    // Act
    const response = await request(app)
      .patch(`/api/v1/tasks/${testTaskId}`)
      .send(updateData)
      .expect(200);

    // Assert
    expect(response.body.task.description).toHaveLength(5000);
  });

  it('should return 400 when status is invalid enum value', async () => {
    // Arrange
    const updateData = {
      status: 'INVALID_STATUS',
    };

    // Act
    const response = await request(app)
      .patch(`/api/v1/tasks/${testTaskId}`)
      .send(updateData)
      .expect(400);

    // Assert
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    const statusError = response.body.error.details.find((d: any) => d.field === 'status');
    expect(statusError).toBeDefined();
  });

  it('should return 400 when position is negative', async () => {
    // Arrange
    const updateData = {
      position: -1,
    };

    // Act
    const response = await request(app)
      .patch(`/api/v1/tasks/${testTaskId}`)
      .send(updateData)
      .expect(400);

    // Assert: minimum: 0 per OpenAPI spec
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    const positionError = response.body.error.details.find((d: any) => d.field === 'position');
    expect(positionError).toBeDefined();
  });

  it('should return 400 when position is not an integer', async () => {
    // Arrange
    const updateData = {
      position: 3.5,
    };

    // Act
    const response = await request(app)
      .patch(`/api/v1/tasks/${testTaskId}`)
      .send(updateData)
      .expect(400);

    // Assert
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('should return 404 when task does not exist', async () => {
    // Arrange: Use non-existent UUID
    const nonExistentId = '880e8400-e29b-41d4-a716-446655440099';
    const updateData = {
      title: 'Updated Title',
    };

    // Act
    const response = await request(app)
      .patch(`/api/v1/tasks/${nonExistentId}`)
      .send(updateData)
      .expect(404);

    // Assert: NotFound error structure per OpenAPI spec
    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toHaveProperty('message');
    expect(response.body.error).toHaveProperty('code', 'NOT_FOUND');
  });

  it('should return 400 when id is not a valid UUID', async () => {
    // Arrange: Use invalid UUID format
    const invalidId = 'not-a-uuid';
    const updateData = {
      title: 'Updated Title',
    };

    // Act
    const response = await request(app)
      .patch(`/api/v1/tasks/${invalidId}`)
      .send(updateData)
      .expect(400);

    // Assert: ValidationError per OpenAPI spec
    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toHaveProperty('code', 'VALIDATION_ERROR');
  });

  it('should update updatedAt timestamp when task is modified', async () => {
    // Arrange: Get original updatedAt
    const originalTask = await prisma.task.findUnique({
      where: { id: testTaskId },
    });

    // Wait a bit to ensure timestamp difference
    await new Promise((resolve) => setTimeout(resolve, 10));

    const updateData = {
      title: 'Updated to check timestamp',
    };

    // Act
    const response = await request(app)
      .patch(`/api/v1/tasks/${testTaskId}`)
      .send(updateData)
      .expect(200);

    // Assert: updatedAt should be more recent
    const updatedAt = new Date(response.body.task.updatedAt);
    const originalUpdatedAt = originalTask?.updatedAt;

    if (originalUpdatedAt) {
      expect(updatedAt.getTime()).toBeGreaterThanOrEqual(originalUpdatedAt.getTime());
    }
  });

  it('should trim whitespace from title when updating', async () => {
    // Arrange
    const updateData = {
      title: '  Updated Title  ',
    };

    // Act
    const response = await request(app)
      .patch(`/api/v1/tasks/${testTaskId}`)
      .send(updateData)
      .expect(200);

    // Assert: Title should be trimmed
    expect(response.body.task.title).toBe('Updated Title');
  });

  it('should not modify boardId when updating other fields', async () => {
    // Arrange
    const updateData = {
      title: 'New Title',
      description: 'New Description',
      status: 'DONE',
      position: 5,
    };

    // Act
    const response = await request(app)
      .patch(`/api/v1/tasks/${testTaskId}`)
      .send(updateData)
      .expect(200);

    // Assert: boardId should remain unchanged
    expect(response.body.task.boardId).toBe(testBoardId);
  });

  it('should handle multiple validation errors in update', async () => {
    // Arrange: Multiple validation failures
    const updateData = {
      title: '', // Empty title
      description: 'a'.repeat(5001), // Too long
      status: 'INVALID', // Invalid enum
      position: -5, // Negative
    };

    // Act
    const response = await request(app)
      .patch(`/api/v1/tasks/${testTaskId}`)
      .send(updateData)
      .expect(400);

    // Assert: Should contain multiple validation errors
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    expect(response.body.error.details.length).toBeGreaterThan(1);
  });

  it('should preserve createdAt timestamp when updating', async () => {
    // Arrange: Get original createdAt
    const originalTask = await prisma.task.findUnique({
      where: { id: testTaskId },
    });

    const updateData = {
      title: 'Updated Title',
    };

    // Act
    const response = await request(app)
      .patch(`/api/v1/tasks/${testTaskId}`)
      .send(updateData)
      .expect(200);

    // Assert: createdAt should not change
    expect(response.body.task.createdAt).toBe(originalTask?.createdAt.toISOString());
  });
});
