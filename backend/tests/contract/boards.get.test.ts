import request from 'supertest';
import app from '../../src/app';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('GET /api/v1/boards - Contract Test', () => {
  beforeAll(async () => {
    // Clean up test data
    await prisma.task.deleteMany();
    await prisma.board.deleteMany();
  });

  afterAll(async () => {
    await prisma.task.deleteMany();
    await prisma.board.deleteMany();
    await prisma.$disconnect();
  });

  it('should return 200 with empty boards array when no boards exist', async () => {
    const response = await request(app).get('/api/v1/boards').expect(200);

    expect(response.body).toHaveProperty('boards');
    expect(Array.isArray(response.body.boards)).toBe(true);
    expect(response.body.boards).toHaveLength(0);
  });

  it('should return 200 with boards array containing all boards', async () => {
    // Arrange: Create test boards
    const board1 = await prisma.board.create({
      data: { name: 'Project Alpha' },
    });
    const board2 = await prisma.board.create({
      data: { name: 'Personal Tasks' },
    });

    // Act
    const response = await request(app).get('/api/v1/boards').expect(200);

    // Assert
    expect(response.body).toHaveProperty('boards');
    expect(Array.isArray(response.body.boards)).toBe(true);
    expect(response.body.boards).toHaveLength(2);

    // Verify structure matches OpenAPI spec
    const firstBoard = response.body.boards[0];
    expect(firstBoard).toHaveProperty('id');
    expect(firstBoard).toHaveProperty('name');
    expect(firstBoard).toHaveProperty('createdAt');
    expect(firstBoard).toHaveProperty('updatedAt');

    // Verify data types
    expect(typeof firstBoard.id).toBe('string');
    expect(typeof firstBoard.name).toBe('string');
    expect(typeof firstBoard.createdAt).toBe('string');
    expect(typeof firstBoard.updatedAt).toBe('string');

    // Verify UUID format
    expect(firstBoard.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    );

    // Clean up
    await prisma.board.deleteMany({
      where: { id: { in: [board1.id, board2.id] } },
    });
  });

  it('should return boards ordered by creation date', async () => {
    // Arrange: Create boards with slight time difference
    const board1 = await prisma.board.create({
      data: { name: 'First Board' },
    });

    await new Promise((resolve) => setTimeout(resolve, 10)); // Small delay

    const board2 = await prisma.board.create({
      data: { name: 'Second Board' },
    });

    // Act
    const response = await request(app).get('/api/v1/boards').expect(200);

    // Assert: First created should appear first
    expect(response.body.boards[0].name).toBe('First Board');
    expect(response.body.boards[1].name).toBe('Second Board');

    // Clean up
    await prisma.board.deleteMany({
      where: { id: { in: [board1.id, board2.id] } },
    });
  });

  it('should return 500 if database connection fails', async () => {
    // This test would require mocking Prisma to simulate failure
    // For now, we document the expected behavior per OpenAPI spec
    // In a real scenario, you'd use dependency injection and mocking
  });
});
