import request from 'supertest';
import app from '../../src/app';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('DELETE /api/v1/boards/:id - Contract Test', () => {
  afterEach(async () => {
    await prisma.task.deleteMany();
    await prisma.board.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should return 204 when board is successfully deleted', async () => {
    // Arrange: Create board
    const board = await prisma.board.create({
      data: { name: 'Board to Delete' },
    });

    // Act
    const response = await request(app).delete(`/api/v1/boards/${board.id}`).expect(204);

    // Assert: No content in response per OpenAPI spec
    expect(response.body).toEqual({});

    // Verify board was actually deleted from database
    const boardInDb = await prisma.board.findUnique({
      where: { id: board.id },
    });
    expect(boardInDb).toBeNull();
  });

  it('should cascade delete all associated tasks when board is deleted', async () => {
    // Arrange: Create board with tasks
    const board = await prisma.board.create({
      data: {
        name: 'Board with Tasks',
        tasks: {
          create: [
            { title: 'Task 1', status: 'TODO', position: 0 },
            { title: 'Task 2', status: 'IN_PROGRESS', position: 1 },
            { title: 'Task 3', status: 'DONE', position: 2 },
          ],
        },
      },
      include: { tasks: true },
    });

    const taskIds = board.tasks.map((t) => t.id);

    // Act: Delete board
    await request(app).delete(`/api/v1/boards/${board.id}`).expect(204);

    // Assert: All tasks should be deleted (CASCADE behavior)
    const remainingTasks = await prisma.task.findMany({
      where: { id: { in: taskIds } },
    });
    expect(remainingTasks).toHaveLength(0);
  });

  it('should return 404 when board does not exist', async () => {
    // Arrange: Use non-existent UUID
    const nonExistentId = '550e8400-e29b-41d4-a716-446655440099';

    // Act
    const response = await request(app).delete(`/api/v1/boards/${nonExistentId}`).expect(404);

    // Assert: NotFound error structure per OpenAPI spec
    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toHaveProperty('message');
    expect(response.body.error).toHaveProperty('code', 'NOT_FOUND');
  });

  it('should return 400 when id is not a valid UUID', async () => {
    // Arrange: Use invalid UUID format
    const invalidId = 'not-a-uuid';

    // Act
    const response = await request(app).delete(`/api/v1/boards/${invalidId}`).expect(400);

    // Assert: ValidationError per OpenAPI spec
    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toHaveProperty('code', 'VALIDATION_ERROR');
  });

  it('should be idempotent - deleting same board twice returns 404 on second attempt', async () => {
    // Arrange: Create board
    const board = await prisma.board.create({
      data: { name: 'Test Board' },
    });

    // Act: Delete once
    await request(app).delete(`/api/v1/boards/${board.id}`).expect(204);

    // Act: Delete again
    const response = await request(app).delete(`/api/v1/boards/${board.id}`).expect(404);

    // Assert: Second delete returns 404
    expect(response.body.error.code).toBe('NOT_FOUND');
  });

  it('should not affect other boards when deleting one board', async () => {
    // Arrange: Create multiple boards
    const board1 = await prisma.board.create({
      data: { name: 'Board 1' },
    });
    const board2 = await prisma.board.create({
      data: { name: 'Board 2' },
    });
    const board3 = await prisma.board.create({
      data: { name: 'Board 3' },
    });

    // Act: Delete only board2
    await request(app).delete(`/api/v1/boards/${board2.id}`).expect(204);

    // Assert: Other boards still exist
    const board1InDb = await prisma.board.findUnique({
      where: { id: board1.id },
    });
    const board3InDb = await prisma.board.findUnique({
      where: { id: board3.id },
    });

    expect(board1InDb).not.toBeNull();
    expect(board3InDb).not.toBeNull();

    // Verify board2 is deleted
    const board2InDb = await prisma.board.findUnique({
      where: { id: board2.id },
    });
    expect(board2InDb).toBeNull();
  });
});
