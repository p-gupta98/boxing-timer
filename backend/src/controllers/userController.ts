import { Request, Response, NextFunction } from 'express';
import { signUp, login, getCurrentUser } from '../services/authService';
import { DuplicateEmailError, InvalidCredentialsError, UserNotFoundError } from '../types/errors';

export async function signUpHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { name, email, password } = req.body;
    const user = await signUp(name, email, password);

    // send only the safe fields
    return res.status(201).json({ id: user.id, name: user.name, email: user.email });
  } catch (err) {
    if (err instanceof DuplicateEmailError) {
      return res.status(409).json({ message: err.message });
    }
    next(err);
  }
}

export async function loginHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = req.body;
    const token = await login(email, password);
    return res.status(200).json({ token: token });
  } catch (err) {
    if (err instanceof InvalidCredentialsError) {
      return res.status(401).json({ message: err.message });
    }
    next(err);
  }
}

export async function getMeHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await getCurrentUser(req.userId!);
    return res.status(200).json({ id: user.id, name: user.name, email: user.email });
  } catch (err) {
    if (err instanceof UserNotFoundError) {
      return res.status(401).json({ message: err.message });
    }
    next(err);
  }
}