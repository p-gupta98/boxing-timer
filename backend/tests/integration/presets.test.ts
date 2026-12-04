import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import app from '../../src/app';
import pool from '../../src/db/pool';

const validPreset = { name: 'Sparring', fight_duration: 180, rest_duration: 60, total_rounds: 5 };
const updatedPreset = { name: 'Bag work', fight_duration: 120, rest_duration: 30, total_rounds: 8 };
const missingId = '00000000-0000-0000-0000-000000000000'; // valid UUID format, but no row

let tokenA: string;
let tokenB: string;

/** Signs up a user and logs in, returning their token. */
async function signUpAndLogin(name: string, email: string): Promise<string> {
  const password = 'password123';
  await request(app).post('/users').send({ name, email, password });
  const res = await request(app).post('/login').send({ email, password });
  return res.body.token;
}

/** Creates a preset through the API and returns the created preset. */
async function createPresetFor(token: string, body = validPreset) {
  const res = await request(app)
    .post('/presets')
    .set('Authorization', `Bearer ${token}`)
    .send(body);
  return res.body;
}

// Same JWT settings as the auth tests, so login can sign tokens
beforeAll(() => {
  process.env.JWT_SECRET = 'test-secret';
  process.env.JWT_EXPIRES_IN = '1h';
});

// Start each test with an empty database and two fresh users
beforeEach(async () => {
  await pool.query('TRUNCATE users CASCADE'); // also clears presets and sessions
  tokenA = await signUpAndLogin('User A', 'a@example.com');
  tokenB = await signUpAndLogin('User B', 'b@example.com');
});

afterAll(async () => {
  await pool.end();
});

describe('GET /presets', () => {
  it("returns 200 with only the user's own presets", async () => {
    await createPresetFor(tokenA, { ...validPreset, name: 'A preset' });
    await createPresetFor(tokenB, { ...validPreset, name: 'B preset' });

    const res = await request(app).get('/presets').set('Authorization', `Bearer ${tokenA}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].name).toBe('A preset');
  });

  it('returns 401 without a token', async () => {
    const res = await request(app).get('/presets');
    expect(res.status).toBe(401);
  });
});

describe('POST /presets', () => {
  it('returns 201 and the created preset', async () => {
    const res = await request(app)
      .post('/presets')
      .set('Authorization', `Bearer ${tokenA}`)
      .send(validPreset);

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject(validPreset);
    expect(typeof res.body.id).toBe('string');
    expect(res.body).not.toHaveProperty('user_id');
  });

  it('returns 400 for an invalid body (0 rounds)', async () => {
    const res = await request(app)
      .post('/presets')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ ...validPreset, total_rounds: 0 });

    expect(res.status).toBe(400);
  });

  it('returns 401 without a token', async () => {
    const res = await request(app).post('/presets').send(validPreset);
    expect(res.status).toBe(401);
  });
});

describe('PUT /presets/:id', () => {
  it('returns 200 and the updated preset for an own preset', async () => {
    const preset = await createPresetFor(tokenA);

    const res = await request(app)
      .put(`/presets/${preset.id}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send(updatedPreset);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: preset.id, ...updatedPreset });
  });

  it("returns 404 for another user's preset", async () => {
    const presetOfB = await createPresetFor(tokenB);

    const res = await request(app)
      .put(`/presets/${presetOfB.id}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send(updatedPreset);

    expect(res.status).toBe(404);
  });

  it("returns 404 for a preset that doesn't exist", async () => {
    const res = await request(app)
      .put(`/presets/${missingId}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send(updatedPreset);

    expect(res.status).toBe(404);
  });

  it('returns 400 for an invalid body', async () => {
    const preset = await createPresetFor(tokenA);

    const res = await request(app)
      .put(`/presets/${preset.id}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ ...updatedPreset, fight_duration: 0 });

    expect(res.status).toBe(400);
  });

  it('returns 401 without a token', async () => {
    const res = await request(app).put(`/presets/${missingId}`).send(updatedPreset);
    expect(res.status).toBe(401);
  });
});

describe('DELETE /presets/:id', () => {
  it('returns 204 and removes an own preset', async () => {
    const preset = await createPresetFor(tokenA);

    const res = await request(app)
      .delete(`/presets/${preset.id}`)
      .set('Authorization', `Bearer ${tokenA}`);

    expect(res.status).toBe(204);

    const list = await request(app).get('/presets').set('Authorization', `Bearer ${tokenA}`);
    expect(list.body).toHaveLength(0);
  });

  it("returns 404 for another user's preset", async () => {
    const presetOfB = await createPresetFor(tokenB);

    const res = await request(app)
      .delete(`/presets/${presetOfB.id}`)
      .set('Authorization', `Bearer ${tokenA}`);

    expect(res.status).toBe(404);
  });

  it('returns 401 without a token', async () => {
    const res = await request(app).delete(`/presets/${missingId}`);
    expect(res.status).toBe(401);
  });
});