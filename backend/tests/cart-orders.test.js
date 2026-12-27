import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-for-vitest';

const mockQuery = vi.fn();
const mockClientQuery = vi.fn();
const mockRelease = vi.fn();

vi.mock('../src/config/db.js', () => ({
  query: (...args) => mockQuery(...args),
  getClient: vi.fn(async () => ({
    query: (...args) => mockClientQuery(...args),
    release: mockRelease,
  })),
  closePool: vi.fn(),
  default: { query: (...args) => mockQuery(...args) },
}));

const { default: app } = await import('../src/app.js');

const customerToken = jwt.sign(
  { sub: 1, email: 'cust@example.com', role: 'customer' },
  process.env.JWT_SECRET,
  { expiresIn: '15m' }
);

describe('Cart & Order Transactions API', () => {
  beforeEach(() => {
    mockQuery.mockReset();
    mockClientQuery.mockReset();
    mockRelease.mockReset();
  });

  it('prevents adding unavailable product to cart', async () => {
    mockQuery.mockResolvedValueOnce({ rows: [] }); // findProductById -> null

    const res = await request(app)
      .post('/api/cart/items')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ productId: 999, quantity: 1 });

    expect(res.status).toBe(404);
  });

  it('creates an order in a transaction and clears cart', async () => {
    mockClientQuery
      .mockResolvedValueOnce({}) // BEGIN
      .mockResolvedValueOnce({ rowCount: 1, rows: [{ id: 5 }] }) // cart
      .mockResolvedValueOnce({
        rowCount: 1,
        rows: [{ product_id: 10, quantity: 2 }],
      }) // cart_items
      .mockResolvedValueOnce({
        rowCount: 1,
        rows: [
          {
            id: 10,
            name: 'Keyboard',
            price: '50.00',
            discount_percentage: '0',
            stock_quantity: 5,
            is_active: true,
          },
        ],
      }) // product FOR UPDATE
      .mockResolvedValueOnce({}) // UPDATE stock
      .mockResolvedValueOnce({ rows: [{ id: 100 }] }) // INSERT orders
      .mockResolvedValueOnce({}) // INSERT order_items
      .mockResolvedValueOnce({}) // INSERT payments
      .mockResolvedValueOnce({}) // DELETE cart_items
      .mockResolvedValueOnce({}); // COMMIT

    // findOrderById after commit
    mockQuery
      .mockResolvedValueOnce({
        rows: [{ id: 100, user_id: 1, total_amount: '100.00', order_status: 'confirmed' }],
      })
      .mockResolvedValueOnce({ rows: [{ id: 1, product_id: 10, quantity: 2 }] })
      .mockResolvedValueOnce({ rows: [{ id: 1, payment_status: 'paid' }] });

    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        shippingAddress: '123 Cloud Street, Seattle, WA',
        paymentMethod: 'simulated_card',
      });

    expect(res.status).toBe(201);
    expect(res.body.data.order.id).toBe(100);
    expect(mockClientQuery).toHaveBeenCalledWith('COMMIT');
    expect(mockRelease).toHaveBeenCalled();
  });

  it('rolls back transaction when stock is insufficient', async () => {
    mockClientQuery
      .mockResolvedValueOnce({}) // BEGIN
      .mockResolvedValueOnce({ rowCount: 1, rows: [{ id: 5 }] }) // cart
      .mockResolvedValueOnce({
        rowCount: 1,
        rows: [{ product_id: 10, quantity: 10 }],
      }) // cart_items
      .mockResolvedValueOnce({
        rowCount: 1,
        rows: [
          {
            id: 10,
            name: 'Keyboard',
            price: '50.00',
            discount_percentage: '0',
            stock_quantity: 2,
            is_active: true,
          },
        ],
      }) // product FOR UPDATE
      .mockResolvedValueOnce({}); // ROLLBACK

    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        shippingAddress: '123 Cloud Street, Seattle, WA',
      });

    expect(res.status).toBe(400);
    expect(mockClientQuery).toHaveBeenCalledWith('ROLLBACK');
    expect(mockRelease).toHaveBeenCalled();
  });
});
