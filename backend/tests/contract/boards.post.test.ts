import request from 'supertest';
import app from '../../src/app';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('POST /api/v1/boards - Contract Test', () => {
  afterEach(async () => {
    await prisma.board.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should return 201 with created board when valid data provided', async () => {
    // Arrange
    const createBoardData = {
      name: 'New Project',
    };

    // Act
    const response = await request(app).post('/api/v1/boards').send(createBoardData).expect(201);

    // Assert: Response structure matches OpenAPI spec
    expect(response.body).toHaveProperty('board');
    expect(response.body.board).toHaveProperty('id');
    expect(response.body.board).toHaveProperty('name', 'New Project');
    expect(response.body.board).toHaveProperty('createdAt');
    expect(response.body.board).toHaveProperty('updatedAt');

    // Verify data types
    expect(typeof response.body.board.id).toBe('string');
    expect(typeof response.body.board.name).toBe('string');

    // Verify UUID format
    expect(response.body.board.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    );

    // Verify timestamps are ISO 8601
    expect(() => new Date(response.body.board.createdAt)).not.toThrow();
    expect(() => new Date(response.body.board.updatedAt)).not.toThrow();

    // Verify board was actually created in database
    const boardInDb = await prisma.board.findUnique({
      where: { id: response.body.board.id },
    });
    expect(boardInDb).not.toBeNull();
    expect(boardInDb?.name).toBe('New Project');
  });

  it('should return 400 when name is missing', async () => {
    // Arrange
    const invalidData = {};

    // Act
    const response = await request(app).post('/api/v1/boards').send(invalidData).expect(400);

    // Assert: ValidationError structure per OpenAPI spec
    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toHaveProperty('message');
    expect(response.body.error).toHaveProperty('code', 'VALIDATION_ERROR');
    expect(response.body.error).toHaveProperty('details');
    expect(Array.isArray(response.body.error.details)).toBe(true);

    // Verify details contain field-level error
    const nameError = response.body.error.details.find((d: any) => d.field === 'name');
    expect(nameError).toBeDefined();
    expect(nameError.message).toBeDefined();
  });

  it('should return 400 when name is empty string', async () => {
    // Arrange
    const invalidData = {
      name: '',
    };

    // Act
    const response = await request(app).post('/api/v1/boards').send(invalidData).expect(400);

    // Assert
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    const nameError = response.body.error.details.find((d: any) => d.field === 'name');
    expect(nameError).toBeDefined();
  });

  it('should return 400 when name exceeds 255 characters', async () => {
    // Arrange
    const invalidData = {
      name: 'a'.repeat(256), // 256 characters
    };

    // Act
    const response = await request(app).post('/api/v1/boards').send(invalidData).expect(400);

    // Assert
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    const nameError = response.body.error.details.find((d: any) => d.field === 'name');
    expect(nameError).toBeDefined();
  });

  it('should accept name with exactly 255 characters', async () => {
    // Arrange
    const validData = {
      name: 'a'.repeat(255), // Exactly 255 characters
    };

    // Act
    const response = await request(app).post('/api/v1/boards').send(validData).expect(201);

    // Assert
    expect(response.body.board.name).toHaveLength(255);
  });

  it('should trim whitespace from board name', async () => {
    // Arrange
    const dataWithWhitespace = {
      name: '  Project Name  ',
    };

    // Act
    const response = await request(app).post('/api/v1/boards').send(dataWithWhitespace).expect(201);

    // Assert: Name should be trimmed
    expect(response.body.board.name).toBe('Project Name');
  });
});
