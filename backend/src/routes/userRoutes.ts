import { Router } from 'express';
import { validateSignup, validateLogin } from '../middleware/userValidation';
import { signUpHandler, loginHandler } from '../controllers/userController';

const router = Router();

router.post('/users', validateSignup, signUpHandler);
router.post('/login', validateLogin, loginHandler);

export default router;