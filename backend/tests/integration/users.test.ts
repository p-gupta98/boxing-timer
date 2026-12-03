import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import app from '../../src/app';
import pool from '../../src/db/pool';

const newUser = { name: 'Sam', email: 'sam@example.com', password: 'password123' };

beforeAll(() => {
  process.env.JWT_SECRET = 'test-secret';
  process.env.JWT_EXPIRES_IN = '1h';
});

beforeEach(async () => {
  await pool.query('TRUNCATE users CASCADE');
});

afterAll(async () => {
  await pool.end();
});

describe('POST /users', () => {
  it('returns 201 and no password for a valid body', async () => {
    const res = await request(app).post('/users').send(newUser);

    expect(res.status).toBe(201);
    expect(res.body.email).toBe(newUser.email);
    expect(res.body.password).toBeUndefined();
    expect(res.body.password_hash).toBeUndefined();
  });

  it('returns 400 for an invalid body', async () => {
    const res = await request(app)
      .post('/users')
      .send({ ...newUser, password: 'short' });

    expect(res.status).toBe(400);
  });

  it('returns 409 when the email is already registered', async () => {
    await request(app).post('/users').send(newUser);
    const res = await request(app).post('/users').send(newUser);

    expect(res.status).toBe(409);
  });
});

describe('POST /login', () => {
  it('returns 200 and a token for correct credentials', async () => {
    await request(app).post('/users').send(newUser);

    const res = await request(app)
      .post('/login')
      .send({ email: newUser.email, password: newUser.password });

    expect(res.status).toBe(200);
    expect(typeof res.body.token).toBe('string');
  });

  it('returns 401 for a wrong password', async () => {
    await request(app).post('/users').send(newUser);

    const res = await request(app)
      .post('/login')
      .send({ email: newUser.email, password: 'wrong-password' });

    expect(res.status).toBe(401);
  });
});

describe('GET /users/me', () => {
  it('returns 200 and the user info for a valid token', async () => {
    await request(app).post('/users').send(newUser);
    const login = await request(app)
      .post('/login')
      .send({ email: newUser.email, password: newUser.password });

    const res = await request(app)
      .get('/users/me')
      .set('Authorization', `Bearer ${login.body.token}`);

    expect(res.status).toBe(200);
    expect(res.body.email).toBe(newUser.email);
    expect(res.body.password_hash).toBeUndefined();
  });

  it('returns 401 without a token', async () => {
    const res = await request(app).get('/users/me');

    expect(res.status).toBe(401);
  });
});