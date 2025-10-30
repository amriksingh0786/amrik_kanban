import request from 'supertest';
import app from '../../src/app';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('POST /api/v1/tasks - Contract Test', () => {
  let testBoardId: string;

  beforeEach(async () => {
    // Create a test board for all task operations
    const board = await prisma.board.create({
      data: { name: 'Test Board' },
    });
    testBoardId = board.id;
  });

  afterEach(async () => {
    await prisma.task.deleteMany();
    await prisma.board.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should return 201 with created task when all valid fields provided', async () => {
    // Arrange
    const createTaskData = {
      boardId: testBoardId,
      title: 'Implement authentication',
      description: 'Add JWT-based auth system',
      status: 'TODO',
    };

    // Act
    const response = await request(app).post('/api/v1/tasks').send(createTaskData).expect(201);

    // Assert: Response structure matches OpenAPI spec
    expect(response.body).toHaveProperty('task');
    expect(response.body.task).toHaveProperty('id');
    expect(response.body.task).toHaveProperty('boardId', testBoardId);
    expect(response.body.task).toHaveProperty('title', 'Implement authentication');
    expect(response.body.task).toHaveProperty('description', 'Add JWT-based auth system');
    expect(response.body.task).toHaveProperty('status', 'TODO');
    expect(response.body.task).toHaveProperty('position');
    expect(response.body.task).toHaveProperty('createdAt');
    expect(response.body.task).toHaveProperty('updatedAt');

    // Verify data types
    expect(typeof response.body.task.id).toBe('string');
    expect(typeof response.body.task.boardId).toBe('string');
    expect(typeof response.body.task.title).toBe('string');
    expect(typeof response.body.task.description).toBe('string');
    expect(typeof response.body.task.status).toBe('string');
    expect(typeof response.body.task.position).toBe('number');

    // Verify UUID format
    expect(response.body.task.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    );

    // Verify timestamps are ISO 8601
    expect(() => new Date(response.body.task.createdAt)).not.toThrow();
    expect(() => new Date(response.body.task.updatedAt)).not.toThrow();

    // Verify task was actually created in database
    const taskInDb = await prisma.task.findUnique({
      where: { id: response.body.task.id },
    });
    expect(taskInDb).not.toBeNull();
    expect(taskInDb?.title).toBe('Implement authentication');
  });

  it('should return 201 with only required fields (boardId, title)', async () => {
    // Arrange
    const minimalTaskData = {
      boardId: testBoardId,
      title: 'Minimal Task',
    };

    // Act
    const response = await request(app).post('/api/v1/tasks').send(minimalTaskData).expect(201);

    // Assert
    expect(response.body.task).toHaveProperty('id');
    expect(response.body.task).toHaveProperty('boardId', testBoardId);
    expect(response.body.task).toHaveProperty('title', 'Minimal Task');
    expect(response.body.task).toHaveProperty('description', null);
    expect(response.body.task).toHaveProperty('status', 'TODO'); // Default status
    expect(response.body.task).toHaveProperty('position');
    expect(typeof response.body.task.position).toBe('number');
  });

  it('should default status to TODO when not provided', async () => {
    // Arrange
    const taskData = {
      boardId: testBoardId,
      title: 'Task without status',
      description: 'Testing default status',
    };

    // Act
    const response = await request(app).post('/api/v1/tasks').send(taskData).expect(201);

    // Assert: Default status should be TODO per OpenAPI spec
    expect(response.body.task.status).toBe('TODO');
  });

  it('should auto-generate position field for first task', async () => {
    // Arrange
    const taskData = {
      boardId: testBoardId,
      title: 'First task',
    };

    // Act
    const response = await request(app).post('/api/v1/tasks').send(taskData).expect(201);

    // Assert: Position should be auto-generated (typically 0 for first task)
    expect(response.body.task.position).toBeDefined();
    expect(typeof response.body.task.position).toBe('number');
    expect(response.body.task.position).toBeGreaterThanOrEqual(0);
  });

  it('should increment position for subsequent tasks', async () => {
    // Arrange: Create first task
    const firstTask = await prisma.task.create({
      data: {
        boardId: testBoardId,
        title: 'Existing task',
        status: 'TODO',
        position: 0,
      },
    });

    const newTaskData = {
      boardId: testBoardId,
      title: 'Second task',
    };

    // Act
    const response = await request(app).post('/api/v1/tasks').send(newTaskData).expect(201);

    // Assert: New task position should be higher
    expect(response.body.task.position).toBeGreaterThan(firstTask.position);
  });

  it('should return 400 when boardId is missing', async () => {
    // Arrange
    const invalidData = {
      title: 'Task without board',
    };

    // Act
    const response = await request(app).post('/api/v1/tasks').send(invalidData).expect(400);

    // Assert: ValidationError structure per OpenAPI spec
    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toHaveProperty('message');
    expect(response.body.error).toHaveProperty('code', 'VALIDATION_ERROR');
    expect(response.body.error).toHaveProperty('details');
    expect(Array.isArray(response.body.error.details)).toBe(true);

    // Verify details contain field-level error
    const boardIdError = response.body.error.details.find((d: any) => d.field === 'boardId');
    expect(boardIdError).toBeDefined();
    expect(boardIdError.message).toBeDefined();
  });

  it('should return 400 when title is missing', async () => {
    // Arrange
    const invalidData = {
      boardId: testBoardId,
    };

    // Act
    const response = await request(app).post('/api/v1/tasks').send(invalidData).expect(400);

    // Assert
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    const titleError = response.body.error.details.find((d: any) => d.field === 'title');
    expect(titleError).toBeDefined();
  });

  it('should return 400 when title is empty string', async () => {
    // Arrange
    const invalidData = {
      boardId: testBoardId,
      title: '',
    };

    // Act
    const response = await request(app).post('/api/v1/tasks').send(invalidData).expect(400);

    // Assert
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    const titleError = response.body.error.details.find((d: any) => d.field === 'title');
    expect(titleError).toBeDefined();
  });

  it('should return 400 when title exceeds 255 characters', async () => {
    // Arrange
    const invalidData = {
      boardId: testBoardId,
      title: 'a'.repeat(256),
    };

    // Act
    const response = await request(app).post('/api/v1/tasks').send(invalidData).expect(400);

    // Assert
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    const titleError = response.body.error.details.find((d: any) => d.field === 'title');
    expect(titleError).toBeDefined();
  });

  it('should accept title with exactly 255 characters', async () => {
    // Arrange
    const validData = {
      boardId: testBoardId,
      title: 'a'.repeat(255),
    };

    // Act
    const response = await request(app).post('/api/v1/tasks').send(validData).expect(201);

    // Assert
    expect(response.body.task.title).toHaveLength(255);
  });

  it('should return 400 when description exceeds 5000 characters', async () => {
    // Arrange
    const invalidData = {
      boardId: testBoardId,
      title: 'Valid title',
      description: 'a'.repeat(5001),
    };

    // Act
    const response = await request(app).post('/api/v1/tasks').send(invalidData).expect(400);

    // Assert
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    const descriptionError = response.body.error.details.find(
      (d: any) => d.field === 'description'
    );
    expect(descriptionError).toBeDefined();
  });

  it('should accept description with exactly 5000 characters', async () => {
    // Arrange
    const validData = {
      boardId: testBoardId,
      title: 'Task with long description',
      description: 'a'.repeat(5000),
    };

    // Act
    const response = await request(app).post('/api/v1/tasks').send(validData).expect(201);

    // Assert
    expect(response.body.task.description).toHaveLength(5000);
  });

  it('should accept null description', async () => {
    // Arrange
    const validData = {
      boardId: testBoardId,
      title: 'Task with null description',
      description: null,
    };

    // Act
    const response = await request(app).post('/api/v1/tasks').send(validData).expect(201);

    // Assert
    expect(response.body.task.description).toBeNull();
  });

  it('should return 400 when status is invalid enum value', async () => {
    // Arrange
    const invalidData = {
      boardId: testBoardId,
      title: 'Task with invalid status',
      status: 'INVALID_STATUS',
    };

    // Act
    const response = await request(app).post('/api/v1/tasks').send(invalidData).expect(400);

    // Assert
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    const statusError = response.body.error.details.find((d: any) => d.field === 'status');
    expect(statusError).toBeDefined();
  });

  it('should accept valid status values: TODO, IN_PROGRESS, DONE', async () => {
    // Test TODO
    const todoResponse = await request(app)
      .post('/api/v1/tasks')
      .send({ boardId: testBoardId, title: 'TODO task', status: 'TODO' })
      .expect(201);
    expect(todoResponse.body.task.status).toBe('TODO');

    // Test IN_PROGRESS
    const inProgressResponse = await request(app)
      .post('/api/v1/tasks')
      .send({ boardId: testBoardId, title: 'In progress task', status: 'IN_PROGRESS' })
      .expect(201);
    expect(inProgressResponse.body.task.status).toBe('IN_PROGRESS');

    // Test DONE
    const doneResponse = await request(app)
      .post('/api/v1/tasks')
      .send({ boardId: testBoardId, title: 'Done task', status: 'DONE' })
      .expect(201);
    expect(doneResponse.body.task.status).toBe('DONE');
  });

  it('should return 400 when boardId is not valid UUID format', async () => {
    // Arrange
    const invalidData = {
      boardId: 'not-a-uuid',
      title: 'Task with invalid boardId',
    };

    // Act
    const response = await request(app).post('/api/v1/tasks').send(invalidData).expect(400);

    // Assert
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('should return 404 when board does not exist', async () => {
    // Arrange: Use valid UUID format but non-existent board
    const nonExistentBoardId = '550e8400-e29b-41d4-a716-446655440099';
    const taskData = {
      boardId: nonExistentBoardId,
      title: 'Task for non-existent board',
    };

    // Act
    const response = await request(app).post('/api/v1/tasks').send(taskData).expect(404);

    // Assert: NotFound error per OpenAPI spec
    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toHaveProperty('message', 'Board not found');
    expect(response.body.error).toHaveProperty('code', 'BOARD_NOT_FOUND');
  });

  it('should trim whitespace from title', async () => {
    // Arrange
    const dataWithWhitespace = {
      boardId: testBoardId,
      title: '  Task Title  ',
    };

    // Act
    const response = await request(app).post('/api/v1/tasks').send(dataWithWhitespace).expect(201);

    // Assert: Title should be trimmed
    expect(response.body.task.title).toBe('Task Title');
  });

  it('should handle multiple validation errors', async () => {
    // Arrange: Multiple validation failures
    const invalidData = {
      boardId: 'invalid-uuid',
      title: '', // Empty title
      description: 'a'.repeat(5001), // Too long
      status: 'INVALID_STATUS', // Invalid enum
    };

    // Act
    const response = await request(app).post('/api/v1/tasks').send(invalidData).expect(400);

    // Assert: Should contain multiple validation errors
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    expect(response.body.error.details.length).toBeGreaterThan(1);
  });
});
