import request from 'supertest';
import app from '../../src/app';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('DELETE /api/v1/tasks/:id - Contract Test', () => {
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
        title: 'Task to Delete',
        description: 'This task will be deleted',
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

  it('should return 204 when task is successfully deleted', async () => {
    // Act
    const response = await request(app).delete(`/api/v1/tasks/${testTaskId}`).expect(204);

    // Assert: No content in response per OpenAPI spec
    expect(response.body).toEqual({});

    // Verify task was actually deleted from database
    const taskInDb = await prisma.task.findUnique({
      where: { id: testTaskId },
    });
    expect(taskInDb).toBeNull();
  });

  it('should not affect other tasks when deleting one task', async () => {
    // Arrange: Create additional tasks
    const task2 = await prisma.task.create({
      data: {
        boardId: testBoardId,
        title: 'Task 2',
        status: 'TODO',
        position: 1,
      },
    });

    const task3 = await prisma.task.create({
      data: {
        boardId: testBoardId,
        title: 'Task 3',
        status: 'IN_PROGRESS',
        position: 2,
      },
    });

    // Act: Delete only the first task
    await request(app).delete(`/api/v1/tasks/${testTaskId}`).expect(204);

    // Assert: Other tasks should still exist
    const task2InDb = await prisma.task.findUnique({
      where: { id: task2.id },
    });
    const task3InDb = await prisma.task.findUnique({
      where: { id: task3.id },
    });

    expect(task2InDb).not.toBeNull();
    expect(task3InDb).not.toBeNull();

    // Verify deleted task is gone
    const deletedTaskInDb = await prisma.task.findUnique({
      where: { id: testTaskId },
    });
    expect(deletedTaskInDb).toBeNull();
  });

  it('should not affect the parent board when deleting a task', async () => {
    // Act: Delete task
    await request(app).delete(`/api/v1/tasks/${testTaskId}`).expect(204);

    // Assert: Board should still exist
    const boardInDb = await prisma.board.findUnique({
      where: { id: testBoardId },
    });
    expect(boardInDb).not.toBeNull();
    expect(boardInDb?.name).toBe('Test Board');
  });

  it('should not affect tasks on different boards', async () => {
    // Arrange: Create another board with tasks
    const anotherBoard = await prisma.board.create({
      data: { name: 'Another Board' },
    });

    const taskOnAnotherBoard = await prisma.task.create({
      data: {
        boardId: anotherBoard.id,
        title: 'Task on another board',
        status: 'TODO',
        position: 0,
      },
    });

    // Act: Delete task from first board
    await request(app).delete(`/api/v1/tasks/${testTaskId}`).expect(204);

    // Assert: Task on another board should still exist
    const otherTaskInDb = await prisma.task.findUnique({
      where: { id: taskOnAnotherBoard.id },
    });
    expect(otherTaskInDb).not.toBeNull();
  });

  it('should return 404 when task does not exist', async () => {
    // Arrange: Use non-existent UUID
    const nonExistentId = '880e8400-e29b-41d4-a716-446655440099';

    // Act
    const response = await request(app).delete(`/api/v1/tasks/${nonExistentId}`).expect(404);

    // Assert: NotFound error structure per OpenAPI spec
    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toHaveProperty('message');
    expect(response.body.error).toHaveProperty('code', 'NOT_FOUND');
  });

  it('should return 400 when id is not a valid UUID', async () => {
    // Arrange: Use invalid UUID format
    const invalidId = 'not-a-uuid';

    // Act
    const response = await request(app).delete(`/api/v1/tasks/${invalidId}`).expect(400);

    // Assert: ValidationError per OpenAPI spec
    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toHaveProperty('code', 'VALIDATION_ERROR');
  });

  it('should return 400 when id is partial UUID', async () => {
    // Arrange: Use incomplete UUID
    const partialUuid = '880e8400-e29b';

    // Act
    const response = await request(app).delete(`/api/v1/tasks/${partialUuid}`).expect(400);

    // Assert
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('should be idempotent - deleting same task twice returns 404 on second attempt', async () => {
    // Act: Delete once
    await request(app).delete(`/api/v1/tasks/${testTaskId}`).expect(204);

    // Act: Delete again
    const response = await request(app).delete(`/api/v1/tasks/${testTaskId}`).expect(404);

    // Assert: Second delete returns 404
    expect(response.body.error.code).toBe('NOT_FOUND');
  });

  it('should successfully delete task with null description', async () => {
    // Arrange: Create task with null description
    const taskWithNullDesc = await prisma.task.create({
      data: {
        boardId: testBoardId,
        title: 'Task without description',
        description: null,
        status: 'TODO',
        position: 1,
      },
    });

    // Act
    await request(app).delete(`/api/v1/tasks/${taskWithNullDesc.id}`).expect(204);

    // Assert: Verify deletion
    const taskInDb = await prisma.task.findUnique({
      where: { id: taskWithNullDesc.id },
    });
    expect(taskInDb).toBeNull();
  });

  it('should successfully delete task with different status values', async () => {
    // Test deleting TODO task
    const todoTask = await prisma.task.create({
      data: {
        boardId: testBoardId,
        title: 'TODO task',
        status: 'TODO',
        position: 1,
      },
    });
    await request(app).delete(`/api/v1/tasks/${todoTask.id}`).expect(204);

    // Test deleting IN_PROGRESS task
    const inProgressTask = await prisma.task.create({
      data: {
        boardId: testBoardId,
        title: 'In progress task',
        status: 'IN_PROGRESS',
        position: 2,
      },
    });
    await request(app).delete(`/api/v1/tasks/${inProgressTask.id}`).expect(204);

    // Test deleting DONE task
    const doneTask = await prisma.task.create({
      data: {
        boardId: testBoardId,
        title: 'Done task',
        status: 'DONE',
        position: 3,
      },
    });
    await request(app).delete(`/api/v1/tasks/${doneTask.id}`).expect(204);

    // Verify all are deleted
    const tasks = await prisma.task.findMany({
      where: {
        id: {
          in: [todoTask.id, inProgressTask.id, doneTask.id],
        },
      },
    });
    expect(tasks).toHaveLength(0);
  });

  it('should successfully delete task with long description', async () => {
    // Arrange: Create task with maximum length description
    const taskWithLongDesc = await prisma.task.create({
      data: {
        boardId: testBoardId,
        title: 'Task with long description',
        description: 'a'.repeat(5000),
        status: 'TODO',
        position: 1,
      },
    });

    // Act
    await request(app).delete(`/api/v1/tasks/${taskWithLongDesc.id}`).expect(204);

    // Assert: Verify deletion
    const taskInDb = await prisma.task.findUnique({
      where: { id: taskWithLongDesc.id },
    });
    expect(taskInDb).toBeNull();
  });

  it('should successfully delete task at any position', async () => {
    // Arrange: Create tasks at different positions
    const task1 = await prisma.task.create({
      data: {
        boardId: testBoardId,
        title: 'Position 1',
        status: 'TODO',
        position: 1,
      },
    });

    const task99 = await prisma.task.create({
      data: {
        boardId: testBoardId,
        title: 'Position 99',
        status: 'TODO',
        position: 99,
      },
    });

    // Act: Delete tasks at different positions
    await request(app).delete(`/api/v1/tasks/${task1.id}`).expect(204);
    await request(app).delete(`/api/v1/tasks/${task99.id}`).expect(204);

    // Assert: Verify deletions
    const tasksInDb = await prisma.task.findMany({
      where: {
        id: {
          in: [task1.id, task99.id],
        },
      },
    });
    expect(tasksInDb).toHaveLength(0);
  });

  it('should verify database consistency after deletion', async () => {
    // Arrange: Count tasks before deletion
    const countBefore = await prisma.task.count({
      where: { boardId: testBoardId },
    });

    // Act: Delete task
    await request(app).delete(`/api/v1/tasks/${testTaskId}`).expect(204);

    // Assert: Count should decrease by 1
    const countAfter = await prisma.task.count({
      where: { boardId: testBoardId },
    });
    expect(countAfter).toBe(countBefore - 1);
  });

  it('should handle concurrent deletion attempts gracefully', async () => {
    // Act: Attempt to delete the same task twice concurrently
    const [response1, response2] = await Promise.all([
      request(app).delete(`/api/v1/tasks/${testTaskId}`),
      request(app).delete(`/api/v1/tasks/${testTaskId}`),
    ]);

    // Assert: One should succeed (204), one should fail (404)
    const statusCodes = [response1.status, response2.status].sort();
    expect(statusCodes).toEqual([204, 404]);

    // Verify task is deleted
    const taskInDb = await prisma.task.findUnique({
      where: { id: testTaskId },
    });
    expect(taskInDb).toBeNull();
  });
});
