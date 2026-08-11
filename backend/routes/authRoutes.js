import express from 'express';
import asyncHandler from 'express-async-handler';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import User from '../models/User.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

const isGmailAddress = (value) => {
  const v = String(value || '').trim();
  return /^[^\s@]+@gmail\.com$/i.test(v);
};

const getPasswordStrength = (pwd) => {
  const p = String(pwd || '');
  const hasLower = /[a-z]/.test(p);
  const hasUpper = /[A-Z]/.test(p);
  const hasDigit = /\d/.test(p);
  const hasSpecial = /[^A-Za-z0-9]/.test(p);
  const isLongEnough = p.length >= 8;
  const score = [isLongEnough, hasLower, hasUpper, hasDigit, hasSpecial].filter(Boolean).length;
  return score;
};

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400);
    const firstMsg = errors.array().map((e) => e.msg)[0];
    throw new Error(firstMsg || 'Invalid input.');
  }
  next();
};

router.post(
  '/signup',
  [
    body('name')
      .isString()
      .trim()
      .notEmpty()
      .withMessage('Please enter your full name.')
      .isLength({ min: 2, max: 80 })
      .withMessage('Full name must be between 2 and 80 characters.')
      .matches(/^[\p{L}\p{M}\s'’.-]+$/u)
      .withMessage('Full name contains invalid characters.'),
    body('email')
      .isString()
      .trim()
      .notEmpty()
      .withMessage('Please enter your Gmail address.')
      .isEmail()
      .withMessage('Please use a valid Gmail address (example@gmail.com).')
      .normalizeEmail()
      .custom((value) => isGmailAddress(value))
      .withMessage('Please use a valid Gmail address (example@gmail.com).'),
    body('password')
      .isString()
      .notEmpty()
      .withMessage('Please enter your password.')
      .isLength({ max: 200 })
      .withMessage('Password is too long.')
      .custom((value) => getPasswordStrength(value) >= 5)
      .withMessage(
        'Use a strong password: 8+ chars with uppercase, lowercase, number, and special character.'
      ),
  ],
  handleValidationErrors,
  asyncHandler(async (req, res) => {
    const { name, email, password } = req.body;

    const normalizedEmail = String(email || '').trim().toLowerCase();
    const normalizedName = String(name || '').trim();

    const userExists = await User.findOne({ email: normalizedEmail });
    if (userExists) {
      res.status(400);
      throw new Error('Account already exists. Please sign in.');
    }

    const user = await User.create({
      name: normalizedName,
      email: normalizedEmail,
      password,
      isAdmin: false,
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin,
        token: generateToken(user._id),
      });
    } else {
      res.status(400);
      throw new Error('Invalid user data');
    }
  })
);

router.post(
  '/login',
  [
    body('email')
      .isString()
      .trim()
      .notEmpty()
      .withMessage('Please enter your Gmail address.')
      .isEmail()
      .withMessage('Please use a valid Gmail address.')
      .normalizeEmail(),
    body('password')
      .isString()
      .notEmpty()
      .withMessage('Please enter your password.')
      .isLength({ max: 200 })
      .withMessage('Password is too long.'),
  ],
  handleValidationErrors,
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const normalizedEmail = String(email || '').trim().toLowerCase();

    if (normalizedEmail === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
      let user = await User.findOne({ email: normalizedEmail });
      if (!user) {
        user = await User.create({
          name: 'Admin',
          email: normalizedEmail,
          password,
          isAdmin: true,
        });
      } else {
        user.isAdmin = true;
        await user.save();
      }

      return res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: true,
        token: generateToken(user._id),
      });
    }

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      res.status(400);
      throw new Error('No account found. Please create an account first.');
    }

    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin,
        token: generateToken(user._id),
      });
    } else {
      res.status(400);
      throw new Error('Incorrect password.');
    }
  })
);

router.get(
  '/profile',
  protect,
  asyncHandler(async (req, res) => {
    res.json({
      _id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      isAdmin: req.user.isAdmin,
    });
  })
);

export default router;
