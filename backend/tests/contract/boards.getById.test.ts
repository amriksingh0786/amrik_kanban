import request from 'supertest';
import app from '../../src/app';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('GET /api/v1/boards/:id - Contract Test', () => {
  afterEach(async () => {
    await prisma.task.deleteMany();
    await prisma.board.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should return 200 with board and empty tasks array when board has no tasks', async () => {
    // Arrange: Create board without tasks
    const board = await prisma.board.create({
      data: { name: 'Empty Board' },
    });

    // Act
    const response = await request(app).get(`/api/v1/boards/${board.id}`).expect(200);

    // Assert: Response structure matches OpenAPI BoardWithTasks schema
    expect(response.body).toHaveProperty('board');
    expect(response.body.board).toHaveProperty('id', board.id);
    expect(response.body.board).toHaveProperty('name', 'Empty Board');
    expect(response.body.board).toHaveProperty('createdAt');
    expect(response.body.board).toHaveProperty('updatedAt');
    expect(response.body.board).toHaveProperty('tasks');
    expect(Array.isArray(response.body.board.tasks)).toBe(true);
    expect(response.body.board.tasks).toHaveLength(0);
  });

  it('should return 200 with board and all associated tasks', async () => {
    // Arrange: Create board with tasks
    const board = await prisma.board.create({
      data: {
        name: 'Project Alpha',
        tasks: {
          create: [
            {
              title: 'Task 1',
              description: 'Description 1',
              status: 'TODO',
              position: 0,
            },
            {
              title: 'Task 2',
              description: 'Description 2',
              status: 'IN_PROGRESS',
              position: 1,
            },
          ],
        },
      },
      include: { tasks: true },
    });

    // Act
    const response = await request(app).get(`/api/v1/boards/${board.id}`).expect(200);

    // Assert: Board with tasks
    expect(response.body.board.tasks).toHaveLength(2);

    // Verify task structure matches OpenAPI Task schema
    const firstTask = response.body.board.tasks[0];
    expect(firstTask).toHaveProperty('id');
    expect(firstTask).toHaveProperty('boardId', board.id);
    expect(firstTask).toHaveProperty('title');
    expect(firstTask).toHaveProperty('description');
    expect(firstTask).toHaveProperty('status');
    expect(firstTask).toHaveProperty('position');
    expect(firstTask).toHaveProperty('createdAt');
    expect(firstTask).toHaveProperty('updatedAt');

    // Verify data types
    expect(typeof firstTask.id).toBe('string');
    expect(typeof firstTask.title).toBe('string');
    expect(['TODO', 'IN_PROGRESS', 'DONE']).toContain(firstTask.status);
    expect(typeof firstTask.position).toBe('number');

    // Verify UUID format
    expect(firstTask.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
  });

  it('should return 404 when board does not exist', async () => {
    // Arrange: Use non-existent UUID
    const nonExistentId = '550e8400-e29b-41d4-a716-446655440099';

    // Act
    const response = await request(app).get(`/api/v1/boards/${nonExistentId}`).expect(404);

    // Assert: NotFound error structure per OpenAPI spec
    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toHaveProperty('message');
    expect(response.body.error).toHaveProperty('code', 'NOT_FOUND');
  });

  it('should return 400 when id is not a valid UUID', async () => {
    // Arrange: Use invalid UUID format
    const invalidId = 'not-a-uuid';

    // Act
    const response = await request(app).get(`/api/v1/boards/${invalidId}`).expect(400);

    // Assert: ValidationError per OpenAPI spec
    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toHaveProperty('code', 'VALIDATION_ERROR');
  });

  it('should return tasks ordered by position', async () => {
    // Arrange: Create board with multiple tasks in specific order
    const board = await prisma.board.create({
      data: {
        name: 'Ordered Board',
        tasks: {
          create: [
            { title: 'Third', status: 'TODO', position: 2 },
            { title: 'First', status: 'TODO', position: 0 },
            { title: 'Second', status: 'TODO', position: 1 },
          ],
        },
      },
    });

    // Act
    const response = await request(app).get(`/api/v1/boards/${board.id}`).expect(200);

    // Assert: Tasks should be ordered by position
    const tasks = response.body.board.tasks;
    expect(tasks[0].title).toBe('First');
    expect(tasks[0].position).toBe(0);
    expect(tasks[1].title).toBe('Second');
    expect(tasks[1].position).toBe(1);
    expect(tasks[2].title).toBe('Third');
    expect(tasks[2].position).toBe(2);
  });
});
