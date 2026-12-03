import { describe, it, expect, vi, beforeAll, beforeEach } from 'vitest';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { login } from '../../src/services/authService';
import { findUserByEmail } from '../../src/repositories/userRepo';
import { InvalidCredentialsError } from '../../src/types/errors';

vi.mock('../../src/repositories/userRepo');

let passwordHash: string;

beforeAll(async () => {
  process.env.JWT_SECRET = 'test-secret';
  process.env.JWT_EXPIRES_IN = '1h';
  passwordHash = await bcrypt.hash('correct-password', 4);
});

beforeEach(() => {
  vi.mocked(findUserByEmail).mockReset();
});

describe('login', () => {
  it('returns a token when the password is correct', async () => {
    vi.mocked(findUserByEmail).mockResolvedValue({
      id: 'user-1',
      name: 'Sam',
      email: 'sam@example.com',
      password_hash: passwordHash,
    });

    const token = await login('sam@example.com', 'correct-password');
    const payload = jwt.verify(token, 'test-secret') as { userId: string };

    expect(payload.userId).toBe('user-1');
  });

  it('throws InvalidCredentialsError when the password is wrong', async () => {
    vi.mocked(findUserByEmail).mockResolvedValue({
      id: 'user-1',
      name: 'Sam',
      email: 'sam@example.com',
      password_hash: passwordHash,
    });

    await expect(login('sam@example.com', 'wrong-password'))
      .rejects.toBeInstanceOf(InvalidCredentialsError);
  });

  it('throws InvalidCredentialsError when the email is not registered', async () => {
    vi.mocked(findUserByEmail).mockResolvedValue(null);

    await expect(login('nobody@example.com', 'anything'))
      .rejects.toBeInstanceOf(InvalidCredentialsError);
  });
});