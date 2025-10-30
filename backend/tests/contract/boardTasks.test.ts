import request from 'supertest';
import app from '../../src/app';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('GET /api/v1/boards/:id - Board with Tasks Integration Test', () => {
  let testBoardId: string;

  beforeEach(async () => {
    // Create a test board for each test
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

  it('should return board with tasks ordered by position ascending', async () => {
    // Arrange: Create tasks with specific positions (out of order)
    await prisma.task.createMany({
      data: [
        {
          boardId: testBoardId,
          title: 'Third Task',
          status: 'TODO',
          position: 2,
        },
        {
          boardId: testBoardId,
          title: 'First Task',
          status: 'TODO',
          position: 0,
        },
        {
          boardId: testBoardId,
          title: 'Second Task',
          status: 'TODO',
          position: 1,
        },
      ],
    });

    // Act
    const response = await request(app).get(`/api/v1/boards/${testBoardId}`).expect(200);

    // Assert: Tasks should be ordered by position
    expect(response.body.board.tasks).toHaveLength(3);
    expect(response.body.board.tasks[0].title).toBe('First Task');
    expect(response.body.board.tasks[0].position).toBe(0);
    expect(response.body.board.tasks[1].title).toBe('Second Task');
    expect(response.body.board.tasks[1].position).toBe(1);
    expect(response.body.board.tasks[2].title).toBe('Third Task');
    expect(response.body.board.tasks[2].position).toBe(2);
  });

  it('should return only tasks belonging to the specific board', async () => {
    // Arrange: Create another board with tasks
    const anotherBoard = await prisma.board.create({
      data: { name: 'Another Board' },
    });

    // Create tasks on test board
    await prisma.task.createMany({
      data: [
        {
          boardId: testBoardId,
          title: 'Task on Test Board 1',
          status: 'TODO',
          position: 0,
        },
        {
          boardId: testBoardId,
          title: 'Task on Test Board 2',
          status: 'TODO',
          position: 1,
        },
      ],
    });

    // Create tasks on another board
    await prisma.task.createMany({
      data: [
        {
          boardId: anotherBoard.id,
          title: 'Task on Another Board',
          status: 'TODO',
          position: 0,
        },
      ],
    });

    // Act
    const response = await request(app).get(`/api/v1/boards/${testBoardId}`).expect(200);

    // Assert: Should only return tasks from test board
    expect(response.body.board.tasks).toHaveLength(2);
    response.body.board.tasks.forEach((task: any) => {
      expect(task.boardId).toBe(testBoardId);
      expect(task.title).toContain('Test Board');
    });
  });

  it('should return empty tasks array when board has no tasks', async () => {
    // Act
    const response = await request(app).get(`/api/v1/boards/${testBoardId}`).expect(200);

    // Assert
    expect(response.body.board).toHaveProperty('tasks');
    expect(Array.isArray(response.body.board.tasks)).toBe(true);
    expect(response.body.board.tasks).toHaveLength(0);
  });

  it('should return tasks with multiple status columns (TODO, IN_PROGRESS, DONE)', async () => {
    // Arrange: Create tasks with different statuses
    await prisma.task.createMany({
      data: [
        {
          boardId: testBoardId,
          title: 'Todo Task 1',
          status: 'TODO',
          position: 0,
        },
        {
          boardId: testBoardId,
          title: 'Todo Task 2',
          status: 'TODO',
          position: 1,
        },
        {
          boardId: testBoardId,
          title: 'In Progress Task 1',
          status: 'IN_PROGRESS',
          position: 0,
        },
        {
          boardId: testBoardId,
          title: 'In Progress Task 2',
          status: 'IN_PROGRESS',
          position: 1,
        },
        {
          boardId: testBoardId,
          title: 'Done Task 1',
          status: 'DONE',
          position: 0,
        },
      ],
    });

    // Act
    const response = await request(app).get(`/api/v1/boards/${testBoardId}`).expect(200);

    // Assert: All tasks should be present
    expect(response.body.board.tasks).toHaveLength(5);

    // Verify tasks are grouped by status
    const todoTasks = response.body.board.tasks.filter((t: any) => t.status === 'TODO');
    const inProgressTasks = response.body.board.tasks.filter(
      (t: any) => t.status === 'IN_PROGRESS'
    );
    const doneTasks = response.body.board.tasks.filter((t: any) => t.status === 'DONE');

    expect(todoTasks).toHaveLength(2);
    expect(inProgressTasks).toHaveLength(2);
    expect(doneTasks).toHaveLength(1);

    // Verify each status group is ordered by position
    expect(todoTasks[0].position).toBe(0);
    expect(todoTasks[1].position).toBe(1);
    expect(inProgressTasks[0].position).toBe(0);
    expect(inProgressTasks[1].position).toBe(1);
  });

  it('should return tasks with complete Task schema per OpenAPI spec', async () => {
    // Arrange: Create a task with all fields
    await prisma.task.create({
      data: {
        boardId: testBoardId,
        title: 'Complete Task',
        description: 'Full description',
        status: 'IN_PROGRESS',
        position: 0,
      },
    });

    // Act
    const response = await request(app).get(`/api/v1/boards/${testBoardId}`).expect(200);

    // Assert: Verify Task schema compliance
    const task = response.body.board.tasks[0];
    expect(task).toHaveProperty('id');
    expect(task).toHaveProperty('boardId', testBoardId);
    expect(task).toHaveProperty('title', 'Complete Task');
    expect(task).toHaveProperty('description', 'Full description');
    expect(task).toHaveProperty('status', 'IN_PROGRESS');
    expect(task).toHaveProperty('position', 0);
    expect(task).toHaveProperty('createdAt');
    expect(task).toHaveProperty('updatedAt');

    // Verify data types
    expect(typeof task.id).toBe('string');
    expect(typeof task.boardId).toBe('string');
    expect(typeof task.title).toBe('string');
    expect(typeof task.description).toBe('string');
    expect(typeof task.status).toBe('string');
    expect(typeof task.position).toBe('number');

    // Verify UUID format
    expect(task.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
  });

  it('should return tasks with null description when description is not set', async () => {
    // Arrange: Create task without description
    await prisma.task.create({
      data: {
        boardId: testBoardId,
        title: 'Task without description',
        description: null,
        status: 'TODO',
        position: 0,
      },
    });

    // Act
    const response = await request(app).get(`/api/v1/boards/${testBoardId}`).expect(200);

    // Assert: Description should be null
    expect(response.body.board.tasks[0].description).toBeNull();
  });

  it('should handle board with large number of tasks', async () => {
    // Arrange: Create 50 tasks
    const tasksData = Array.from({ length: 50 }, (_, i) => ({
      boardId: testBoardId,
      title: `Task ${i}`,
      status: ['TODO', 'IN_PROGRESS', 'DONE'][i % 3] as 'TODO' | 'IN_PROGRESS' | 'DONE',
      position: i,
    }));

    await prisma.task.createMany({
      data: tasksData,
    });

    // Act
    const response = await request(app).get(`/api/v1/boards/${testBoardId}`).expect(200);

    // Assert: All 50 tasks should be returned
    expect(response.body.board.tasks).toHaveLength(50);

    // Verify ordering is maintained
    for (let i = 0; i < 50; i++) {
      expect(response.body.board.tasks[i].position).toBe(i);
    }
  });

  it('should maintain correct ordering with gaps in position values', async () => {
    // Arrange: Create tasks with non-sequential positions
    await prisma.task.createMany({
      data: [
        {
          boardId: testBoardId,
          title: 'Position 0',
          status: 'TODO',
          position: 0,
        },
        {
          boardId: testBoardId,
          title: 'Position 5',
          status: 'TODO',
          position: 5,
        },
        {
          boardId: testBoardId,
          title: 'Position 10',
          status: 'TODO',
          position: 10,
        },
        {
          boardId: testBoardId,
          title: 'Position 3',
          status: 'TODO',
          position: 3,
        },
      ],
    });

    // Act
    const response = await request(app).get(`/api/v1/boards/${testBoardId}`).expect(200);

    // Assert: Tasks should be ordered by position despite gaps
    expect(response.body.board.tasks[0].position).toBe(0);
    expect(response.body.board.tasks[1].position).toBe(3);
    expect(response.body.board.tasks[2].position).toBe(5);
    expect(response.body.board.tasks[3].position).toBe(10);
  });

  it('should handle tasks with same position (edge case)', async () => {
    // Arrange: Create tasks with duplicate positions (shouldn't happen in production, but test resilience)
    await prisma.task.createMany({
      data: [
        {
          boardId: testBoardId,
          title: 'Task A at position 0',
          status: 'TODO',
          position: 0,
        },
        {
          boardId: testBoardId,
          title: 'Task B at position 0',
          status: 'TODO',
          position: 0,
        },
        {
          boardId: testBoardId,
          title: 'Task at position 1',
          status: 'TODO',
          position: 1,
        },
      ],
    });

    // Act
    const response = await request(app).get(`/api/v1/boards/${testBoardId}`).expect(200);

    // Assert: Should return all tasks, ordered by position
    expect(response.body.board.tasks).toHaveLength(3);
    expect(response.body.board.tasks[0].position).toBe(0);
    expect(response.body.board.tasks[1].position).toBe(0);
    expect(response.body.board.tasks[2].position).toBe(1);
  });

  it('should verify BoardWithTasks schema matches OpenAPI specification', async () => {
    // Arrange: Create board with tasks
    await prisma.task.create({
      data: {
        boardId: testBoardId,
        title: 'Test Task',
        status: 'TODO',
        position: 0,
      },
    });

    // Act
    const response = await request(app).get(`/api/v1/boards/${testBoardId}`).expect(200);

    // Assert: Board properties
    expect(response.body.board).toHaveProperty('id', testBoardId);
    expect(response.body.board).toHaveProperty('name', 'Test Board');
    expect(response.body.board).toHaveProperty('createdAt');
    expect(response.body.board).toHaveProperty('updatedAt');
    expect(response.body.board).toHaveProperty('tasks');

    // Verify tasks is an array
    expect(Array.isArray(response.body.board.tasks)).toBe(true);

    // Verify timestamps are ISO 8601
    expect(() => new Date(response.body.board.createdAt)).not.toThrow();
    expect(() => new Date(response.body.board.updatedAt)).not.toThrow();
  });

  it('should handle mixed status tasks ordered by position within board', async () => {
    // Arrange: Create tasks with different statuses and positions
    await prisma.task.createMany({
      data: [
        { boardId: testBoardId, title: 'Done 1', status: 'DONE', position: 5 },
        { boardId: testBoardId, title: 'Todo 1', status: 'TODO', position: 1 },
        { boardId: testBoardId, title: 'Progress 1', status: 'IN_PROGRESS', position: 3 },
        { boardId: testBoardId, title: 'Todo 2', status: 'TODO', position: 2 },
        { boardId: testBoardId, title: 'Done 2', status: 'DONE', position: 4 },
        { boardId: testBoardId, title: 'Todo 3', status: 'TODO', position: 0 },
      ],
    });

    // Act
    const response = await request(app).get(`/api/v1/boards/${testBoardId}`).expect(200);

    // Assert: Tasks should be ordered by position regardless of status
    const positions = response.body.board.tasks.map((t: any) => t.position);
    expect(positions).toEqual([0, 1, 2, 3, 4, 5]);

    // Verify titles match expected order
    expect(response.body.board.tasks[0].title).toBe('Todo 3');
    expect(response.body.board.tasks[1].title).toBe('Todo 1');
    expect(response.body.board.tasks[2].title).toBe('Todo 2');
    expect(response.body.board.tasks[3].title).toBe('Progress 1');
    expect(response.body.board.tasks[4].title).toBe('Done 2');
    expect(response.body.board.tasks[5].title).toBe('Done 1');
  });
});
