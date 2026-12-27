import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-for-vitest';

const mockQuery = vi.fn();
vi.mock('../src/config/db.js', () => ({
  query: (...args) => mockQuery(...args),
  getClient: vi.fn(),
  closePool: vi.fn(),
  default: { query: (...args) => mockQuery(...args) },
}));

const { default: app } = await import('../src/app.js');

describe('Auth API', () => {
  beforeEach(() => {
    mockQuery.mockReset();
  });

  it('registers a new customer and never exposes password_hash', async () => {
    mockQuery
      .mockResolvedValueOnce({ rowCount: 0, rows: [] }) // findUserByEmail
      .mockResolvedValueOnce({
        rowCount: 1,
        rows: [
          {
            id: 1,
            full_name: 'Alice Dev',
            email: 'alice@example.com',
            phone: '+15551234567',
            role: 'customer',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        ],
      });

    const res = await request(app).post('/api/auth/register').send({
      fullName: 'Alice Dev',
      email: 'alice@example.com',
      password: 'Password123!',
      phone: '+15551234567',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user.role).toBe('customer');
    expect(res.body.data.user.password_hash).toBeUndefined();
  });

  it('rejects invalid registration payload', async () => {
    const res = await request(app).post('/api/auth/register').send({
      fullName: 'A',
      email: 'not-an-email',
      password: '123',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors).toBeDefined();
  });

  it('logs in with valid credentials', async () => {
    const passwordHash = await bcrypt.hash('Password123!', 10);
    mockQuery.mockResolvedValueOnce({
      rowCount: 1,
      rows: [
        {
          id: 1,
          full_name: 'Alice Dev',
          email: 'alice@example.com',
          password_hash: passwordHash,
          phone: null,
          role: 'customer',
        },
      ],
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'alice@example.com',
      password: 'Password123!',
    });

    expect(res.status).toBe(200);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user.password_hash).toBeUndefined();
  });

  it('rejects invalid credentials', async () => {
    const passwordHash = await bcrypt.hash('Password123!', 10);
    mockQuery.mockResolvedValueOnce({
      rowCount: 1,
      rows: [
        {
          id: 1,
          email: 'alice@example.com',
          password_hash: passwordHash,
          role: 'customer',
        },
      ],
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'alice@example.com',
      password: 'WrongPassword!',
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('blocks protected route without token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});
