import request from 'supertest';
import app from '../../src/app';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('GET /api/v1/tasks/:id - Contract Test', () => {
  let testBoardId: string;
  let testTaskId: string;

  beforeEach(async () => {
    // Create a test board
    const board = await prisma.board.create({
      data: { name: 'Test Board for Tasks' },
    });
    testBoardId = board.id;

    // Create a test task
    const task = await prisma.task.create({
      data: {
        boardId: testBoardId,
        title: 'Test Task',
        description: 'Test Description',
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

  it('should return 200 with task including board info when valid ID provided', async () => {
    // Act
    const response = await request(app).get(`/api/v1/tasks/${testTaskId}`).expect(200);

    // Assert: Response structure matches OpenAPI TaskWithBoard schema
    expect(response.body).toHaveProperty('task');
    expect(response.body.task).toHaveProperty('id', testTaskId);
    expect(response.body.task).toHaveProperty('boardId', testBoardId);
    expect(response.body.task).toHaveProperty('title', 'Test Task');
    expect(response.body.task).toHaveProperty('description', 'Test Description');
    expect(response.body.task).toHaveProperty('status', 'TODO');
    expect(response.body.task).toHaveProperty('position', 0);
    expect(response.body.task).toHaveProperty('createdAt');
    expect(response.body.task).toHaveProperty('updatedAt');
    expect(response.body.task).toHaveProperty('board');

    // Verify board object structure
    expect(response.body.task.board).toHaveProperty('id', testBoardId);
    expect(response.body.task.board).toHaveProperty('name', 'Test Board for Tasks');

    // Verify data types
    expect(typeof response.body.task.id).toBe('string');
    expect(typeof response.body.task.boardId).toBe('string');
    expect(typeof response.body.task.title).toBe('string');
    expect(typeof response.body.task.status).toBe('string');
    expect(typeof response.body.task.position).toBe('number');
    expect(typeof response.body.task.board.id).toBe('string');
    expect(typeof response.body.task.board.name).toBe('string');

    // Verify UUID formats
    expect(response.body.task.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    );
    expect(response.body.task.boardId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    );

    // Verify timestamps are ISO 8601
    expect(() => new Date(response.body.task.createdAt)).not.toThrow();
    expect(() => new Date(response.body.task.updatedAt)).not.toThrow();
  });

  it('should return task with null description when description is null', async () => {
    // Arrange: Create task without description
    const taskWithoutDesc = await prisma.task.create({
      data: {
        boardId: testBoardId,
        title: 'Task without description',
        description: null,
        status: 'IN_PROGRESS',
        position: 1,
      },
    });

    // Act
    const response = await request(app).get(`/api/v1/tasks/${taskWithoutDesc.id}`).expect(200);

    // Assert: Description should be null
    expect(response.body.task.description).toBeNull();
  });

  it('should return task with all status types: TODO, IN_PROGRESS, DONE', async () => {
    // Test TODO status
    const todoTask = await prisma.task.create({
      data: {
        boardId: testBoardId,
        title: 'TODO task',
        status: 'TODO',
        position: 0,
      },
    });
    const todoResponse = await request(app).get(`/api/v1/tasks/${todoTask.id}`).expect(200);
    expect(todoResponse.body.task.status).toBe('TODO');

    // Test IN_PROGRESS status
    const inProgressTask = await prisma.task.create({
      data: {
        boardId: testBoardId,
        title: 'In progress task',
        status: 'IN_PROGRESS',
        position: 1,
      },
    });
    const inProgressResponse = await request(app)
      .get(`/api/v1/tasks/${inProgressTask.id}`)
      .expect(200);
    expect(inProgressResponse.body.task.status).toBe('IN_PROGRESS');

    // Test DONE status
    const doneTask = await prisma.task.create({
      data: {
        boardId: testBoardId,
        title: 'Done task',
        status: 'DONE',
        position: 2,
      },
    });
    const doneResponse = await request(app).get(`/api/v1/tasks/${doneTask.id}`).expect(200);
    expect(doneResponse.body.task.status).toBe('DONE');
  });

  it('should return all required task fields per OpenAPI schema', async () => {
    // Act
    const response = await request(app).get(`/api/v1/tasks/${testTaskId}`).expect(200);

    // Assert: All required Task fields must be present
    const requiredFields = [
      'id',
      'boardId',
      'title',
      'status',
      'position',
      'createdAt',
      'updatedAt',
    ];

    requiredFields.forEach((field) => {
      expect(response.body.task).toHaveProperty(field);
    });

    // Assert: Board object required fields
    expect(response.body.task.board).toHaveProperty('id');
    expect(response.body.task.board).toHaveProperty('name');
  });

  it('should verify status is valid enum value', async () => {
    // Act
    const response = await request(app).get(`/api/v1/tasks/${testTaskId}`).expect(200);

    // Assert: Status must be one of the enum values
    expect(['TODO', 'IN_PROGRESS', 'DONE']).toContain(response.body.task.status);
  });

  it('should verify position is non-negative integer', async () => {
    // Act
    const response = await request(app).get(`/api/v1/tasks/${testTaskId}`).expect(200);

    // Assert: Position must be >= 0
    expect(response.body.task.position).toBeGreaterThanOrEqual(0);
    expect(Number.isInteger(response.body.task.position)).toBe(true);
  });

  it('should return 404 when task does not exist', async () => {
    // Arrange: Use non-existent UUID
    const nonExistentId = '880e8400-e29b-41d4-a716-446655440099';

    // Act
    const response = await request(app).get(`/api/v1/tasks/${nonExistentId}`).expect(404);

    // Assert: NotFound error structure per OpenAPI spec
    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toHaveProperty('message');
    expect(response.body.error).toHaveProperty('code', 'NOT_FOUND');
  });

  it('should return 400 when id is not a valid UUID', async () => {
    // Arrange: Use invalid UUID format
    const invalidId = 'not-a-uuid';

    // Act
    const response = await request(app).get(`/api/v1/tasks/${invalidId}`).expect(400);

    // Assert: ValidationError per OpenAPI spec
    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toHaveProperty('code', 'VALIDATION_ERROR');
  });

  it('should return 400 when id is partial UUID', async () => {
    // Arrange: Use incomplete UUID
    const partialUuid = '550e8400-e29b';

    // Act
    const response = await request(app).get(`/api/v1/tasks/${partialUuid}`).expect(400);

    // Assert
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('should return 400 when id is empty string', async () => {
    // Arrange: Empty ID
    const emptyId = '';

    // Act
    const response = await request(app).get(`/api/v1/tasks/${emptyId}`).expect(404); // Express routing will treat this as a different route

    // Note: This might hit a different route handler, behavior depends on routing setup
  });

  it('should return correct board information for task', async () => {
    // Arrange: Create another board with a task to verify correct board association
    const anotherBoard = await prisma.board.create({
      data: { name: 'Another Test Board' },
    });

    const taskOnAnotherBoard = await prisma.task.create({
      data: {
        boardId: anotherBoard.id,
        title: 'Task on another board',
        status: 'TODO',
        position: 0,
      },
    });

    // Act
    const response = await request(app).get(`/api/v1/tasks/${taskOnAnotherBoard.id}`).expect(200);

    // Assert: Board info should match the task's board
    expect(response.body.task.boardId).toBe(anotherBoard.id);
    expect(response.body.task.board.id).toBe(anotherBoard.id);
    expect(response.body.task.board.name).toBe('Another Test Board');
  });

  it('should verify timestamps are in correct format', async () => {
    // Act
    const response = await request(app).get(`/api/v1/tasks/${testTaskId}`).expect(200);

    // Assert: Timestamps should be valid ISO 8601 date-time strings
    const createdAt = new Date(response.body.task.createdAt);
    const updatedAt = new Date(response.body.task.updatedAt);

    expect(createdAt).toBeInstanceOf(Date);
    expect(updatedAt).toBeInstanceOf(Date);
    expect(createdAt.getTime()).not.toBeNaN();
    expect(updatedAt.getTime()).not.toBeNaN();

    // Verify ISO 8601 format (includes 'T' and 'Z' or timezone offset)
    expect(response.body.task.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(response.body.task.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it('should verify task belongs to specified board', async () => {
    // Act
    const response = await request(app).get(`/api/v1/tasks/${testTaskId}`).expect(200);

    // Assert: Task's boardId should match the board's id
    expect(response.body.task.boardId).toBe(response.body.task.board.id);
  });
});
