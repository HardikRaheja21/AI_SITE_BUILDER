import express from 'express';
import request from 'supertest';
import usersRouter from '../routes/usersRoutes.js';
import prisma from '../lib/prisma.js';

jest.mock('../lib/prisma.js', () => ({
  __esModule: true,
  default: {
    user: {
      create: jest.fn(),
    },
  },
}));

const app = express();
app.use(express.json());
app.use('/api', usersRouter);

describe('POST /api/users', () => {
  it('should create user', async () => {
    const mockedCreate = prisma.user.create as jest.Mock;
    mockedCreate.mockResolvedValue({
      id: 'user-1',
      name: 'Alice',
      email: 'alice@example.com',
    });

    const response = await request(app)
      .post('/api/users')
      .send({ name: 'Alice', email: 'alice@example.com' });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      id: 'user-1',
      name: 'Alice',
      email: 'alice@example.com',
    });
    expect(mockedCreate).toHaveBeenCalledTimes(1);
  });

  it('should reject invalid email', async () => {
    const mockedCreate = prisma.user.create as jest.Mock;

    const response = await request(app)
      .post('/api/users')
      .send({ name: 'Alice', email: 'not-an-email' });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      message: 'Please provide a valid email address',
    });
    expect(mockedCreate).not.toHaveBeenCalled();
  });
});
