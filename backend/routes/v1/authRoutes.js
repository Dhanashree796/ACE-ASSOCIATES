import { Router } from 'express';
import { body } from 'express-validator';
import { login, logout, me, refresh } from '../../controllers/authController.js';
import { authenticate, authorize } from '../../middleware/auth.js';
import { csrfOriginCheck, loginLimiter } from '../../middleware/security.js';
import validateRequest from '../../middleware/validateRequest.js';

const router = Router();

const loginValidation = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('password')
    .isString()
    .withMessage('Password must be a string')
    .notEmpty()
    .withMessage('Password is required'),
];

router.post(
  '/login',
  csrfOriginCheck,
  loginLimiter,
  loginValidation,
  validateRequest,
  login
);

router.post('/logout', csrfOriginCheck, logout);

router.post('/refresh', csrfOriginCheck, refresh);

router.get('/me', authenticate, authorize('admin'), me);

export default router;
