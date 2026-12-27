import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';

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

const customerToken = jwt.sign(
  { sub: 1, email: 'cust@example.com', role: 'customer' },
  process.env.JWT_SECRET,
  { expiresIn: '15m' }
);

const adminToken = jwt.sign(
  { sub: 2, email: 'admin@example.com', role: 'admin' },
  process.env.JWT_SECRET,
  { expiresIn: '15m' }
);

describe('Products & Role Authorization API', () => {
  beforeEach(() => {
    mockQuery.mockReset();
  });

  it('lists products with pagination', async () => {
    mockQuery
      .mockResolvedValueOnce({ rows: [{ total: 1 }] })
      .mockResolvedValueOnce({
        rows: [
          {
            id: 10,
            name: 'Mechanical Keyboard',
            price: '99.99',
            stock_quantity: 15,
            is_active: true,
          },
        ],
      });

    const res = await request(app).get('/api/products?page=1&limit=10&search=Keyboard');

    expect(res.status).toBe(200);
    expect(res.body.data.items).toHaveLength(1);
    expect(res.body.data.pagination.total).toBe(1);
  });

  it('forbids customer from creating a product', async () => {
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        name: 'Test Product',
        price: 25,
        stockQuantity: 10,
      });

    expect(res.status).toBe(403);
  });

  it('allows admin to create a product', async () => {
    mockQuery.mockResolvedValueOnce({
      rows: [
        {
          id: 11,
          name: 'USB-C Hub',
          price: '49.99',
          stock_quantity: 20,
          is_active: true,
        },
      ],
    });

    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'USB-C Hub',
        price: 49.99,
        stockQuantity: 20,
      });

    expect(res.status).toBe(201);
    expect(res.body.data.product.name).toBe('USB-C Hub');
  });
});
