import request from 'supertest';
import app from '../../src/app';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('PUT /api/v1/boards/:id - Contract Test', () => {
  afterEach(async () => {
    await prisma.board.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should return 200 with updated board when valid data provided', async () => {
    // Arrange: Create board
    const board = await prisma.board.create({
      data: { name: 'Original Name' },
    });

    const updateData = {
      name: 'Updated Project Name',
    };

    // Act
    const response = await request(app)
      .put(`/api/v1/boards/${board.id}`)
      .send(updateData)
      .expect(200);

    // Assert: Response structure matches OpenAPI spec
    expect(response.body).toHaveProperty('board');
    expect(response.body.board).toHaveProperty('id', board.id);
    expect(response.body.board).toHaveProperty('name', 'Updated Project Name');
    expect(response.body.board).toHaveProperty('createdAt');
    expect(response.body.board).toHaveProperty('updatedAt');

    // Verify updatedAt is later than createdAt
    const createdAt = new Date(response.body.board.createdAt);
    const updatedAt = new Date(response.body.board.updatedAt);
    expect(updatedAt.getTime()).toBeGreaterThanOrEqual(createdAt.getTime());

    // Verify board was actually updated in database
    const boardInDb = await prisma.board.findUnique({
      where: { id: board.id },
    });
    expect(boardInDb?.name).toBe('Updated Project Name');
  });

  it('should return 404 when board does not exist', async () => {
    // Arrange: Use non-existent UUID
    const nonExistentId = '550e8400-e29b-41d4-a716-446655440099';
    const updateData = { name: 'New Name' };

    // Act
    const response = await request(app)
      .put(`/api/v1/boards/${nonExistentId}`)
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
    const updateData = { name: 'New Name' };

    // Act
    const response = await request(app)
      .put(`/api/v1/boards/${invalidId}`)
      .send(updateData)
      .expect(400);

    // Assert: ValidationError per OpenAPI spec
    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toHaveProperty('code', 'VALIDATION_ERROR');
  });

  it('should return 400 when name is missing', async () => {
    // Arrange
    const board = await prisma.board.create({
      data: { name: 'Test Board' },
    });

    const invalidData = {};

    // Act
    const response = await request(app)
      .put(`/api/v1/boards/${board.id}`)
      .send(invalidData)
      .expect(400);

    // Assert: ValidationError structure per OpenAPI spec
    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toHaveProperty('code', 'VALIDATION_ERROR');
    expect(response.body.error).toHaveProperty('details');

    const nameError = response.body.error.details.find((d: any) => d.field === 'name');
    expect(nameError).toBeDefined();
  });

  it('should return 400 when name is empty string', async () => {
    // Arrange
    const board = await prisma.board.create({
      data: { name: 'Test Board' },
    });

    const invalidData = { name: '' };

    // Act
    const response = await request(app)
      .put(`/api/v1/boards/${board.id}`)
      .send(invalidData)
      .expect(400);

    // Assert
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('should return 400 when name exceeds 255 characters', async () => {
    // Arrange
    const board = await prisma.board.create({
      data: { name: 'Test Board' },
    });

    const invalidData = {
      name: 'a'.repeat(256),
    };

    // Act
    const response = await request(app)
      .put(`/api/v1/boards/${board.id}`)
      .send(invalidData)
      .expect(400);

    // Assert
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('should accept name with exactly 255 characters', async () => {
    // Arrange
    const board = await prisma.board.create({
      data: { name: 'Test Board' },
    });

    const validData = {
      name: 'a'.repeat(255),
    };

    // Act
    const response = await request(app)
      .put(`/api/v1/boards/${board.id}`)
      .send(validData)
      .expect(200);

    // Assert
    expect(response.body.board.name).toHaveLength(255);
  });

  it('should trim whitespace from board name', async () => {
    // Arrange
    const board = await prisma.board.create({
      data: { name: 'Test Board' },
    });

    const dataWithWhitespace = {
      name: '  Updated Name  ',
    };

    // Act
    const response = await request(app)
      .put(`/api/v1/boards/${board.id}`)
      .send(dataWithWhitespace)
      .expect(200);

    // Assert: Name should be trimmed
    expect(response.body.board.name).toBe('Updated Name');
  });

  it('should preserve createdAt timestamp when updating', async () => {
    // Arrange
    const board = await prisma.board.create({
      data: { name: 'Original Name' },
    });

    const originalCreatedAt = board.createdAt;

    // Small delay to ensure updatedAt changes
    await new Promise((resolve) => setTimeout(resolve, 10));

    const updateData = { name: 'New Name' };

    // Act
    const response = await request(app)
      .put(`/api/v1/boards/${board.id}`)
      .send(updateData)
      .expect(200);

    // Assert: createdAt should remain unchanged
    expect(new Date(response.body.board.createdAt).getTime()).toBe(originalCreatedAt.getTime());
  });
});
