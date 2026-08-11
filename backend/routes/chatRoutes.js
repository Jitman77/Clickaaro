import express from 'express';
import asyncHandler from 'express-async-handler';
import ChatHistory from '../models/ChatHistory.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get(
  '/sessions',
  protect,
  admin,
  asyncHandler(async (req, res) => {
    const sessions = await ChatHistory.find({}).sort({ updatedAt: -1 });
    res.json(sessions);
  })
);

router.get(
  '/:sessionId',
  asyncHandler(async (req, res) => {
    const chat = await ChatHistory.findOne({ sessionId: req.params.sessionId });
    if (chat) {
      res.json(chat);
    } else {
      res.json({ sessionId: req.params.sessionId, messages: [] });
    }
  })
);

router.post(
  '/:sessionId',
  asyncHandler(async (req, res) => {
    const { messages } = req.body;
    const { sessionId } = req.params;

    const chat = await ChatHistory.findOne({ sessionId });

    if (chat) {
      chat.messages = messages || [];
      chat.lastUpdated = new Date().toLocaleString();
      chat.lastUpdatedAt = Date.now();
      const updated = await chat.save();
      res.json(updated);
    } else {
      const newChat = await ChatHistory.create({
        sessionId,
        messages: messages || [],
        lastUpdated: new Date().toLocaleString(),
        lastUpdatedAt: Date.now(),
      });
      res.status(201).json(newChat);
    }
  })
);

router.delete(
  '/sessions/:id',
  protect,
  admin,
  asyncHandler(async (req, res) => {
    const chat = await ChatHistory.findById(req.params.id);
    if (chat) {
      await chat.deleteOne();
      res.json({ message: 'Chat session removed' });
    } else {
      res.status(404);
      throw new Error('Chat session not found');
    }
  })
);

export default router;
