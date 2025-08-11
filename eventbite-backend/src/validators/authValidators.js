import { body } from 'express-validator';

export const registerValidator = [
  body('name').isString().trim().isLength({ min: 2 }),
  body('email').optional().isEmail().normalizeEmail(),
  body('phone').optional().isString().isLength({ min: 8, max: 16 }),
  body('password').optional().isString().isLength({ min: 6 }),
  body('role').optional().isIn(['customer', 'provider']),
];

export const loginValidator = [
  body('email').isEmail().normalizeEmail(),
  body('password').isString().isLength({ min: 6 }),
];