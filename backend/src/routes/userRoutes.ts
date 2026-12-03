import { Router } from 'express';
import { validateSignup, validateLogin } from '../middleware/userValidation';
import { signUpHandler, loginHandler, getMeHandler } from '../controllers/userController';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.post('/users', validateSignup, signUpHandler);
router.post('/login', validateLogin, loginHandler);
router.get('/users/me', requireAuth, getMeHandler);

export default router;