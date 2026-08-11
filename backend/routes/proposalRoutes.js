import express from 'express';
import asyncHandler from 'express-async-handler';
import { body, param, validationResult } from 'express-validator';
import Proposal from '../models/Proposal.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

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
  '/',
  protect,
  [
    body('name')
      .isString()
      .trim()
      .notEmpty()
      .withMessage('Full name is required.')
      .isLength({ min: 2, max: 100 })
      .withMessage('Full name must be between 2 and 100 characters.')
      .matches(/^[\p{L}\p{M}\s'’.-]+$/u)
      .withMessage('Full name contains invalid characters.'),
    body('phone')
      .isString()
      .trim()
      .notEmpty()
      .withMessage('Phone number is required.')
      .isLength({ min: 8, max: 20 })
      .withMessage('Phone number must be between 8 and 20 characters.')
      .matches(/^[+]?[\d\s()-]+$/)
      .withMessage('Phone number contains invalid characters.'),
    body('goal')
      .isString()
      .optional()
      .trim()
      .isLength({ max: 2000 })
      .withMessage('Business goal must be 2000 characters or fewer.')
      .escape(),
  ],
  handleValidationErrors,
  asyncHandler(async (req, res) => {
    const { name, phone, goal } = req.body;

    const proposal = await Proposal.create({
      user: req.user._id,
      name,
      phone,
      goal: goal || '',
    });

    const created = await Proposal.findById(proposal._id).populate('user', 'name email');
    res.status(201).json(created);
  })
);

router.get(
  '/',
  protect,
  admin,
  asyncHandler(async (req, res) => {
    const proposals = await Proposal.find({})
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    res.json(proposals);
  })
);

router.get(
  '/mine',
  protect,
  asyncHandler(async (req, res) => {
    const proposals = await Proposal.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(proposals);
  })
);

router.delete(
  '/:id',
  protect,
  admin,
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid proposal ID.'),
  ],
  handleValidationErrors,
  asyncHandler(async (req, res) => {
    const proposal = await Proposal.findById(req.params.id);
    if (proposal) {
      await proposal.deleteOne();
      res.json({ message: 'Proposal removed' });
    } else {
      res.status(404);
      throw new Error('Proposal not found');
    }
  })
);

export default router;
