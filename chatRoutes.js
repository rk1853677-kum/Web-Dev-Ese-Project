import express from 'express';
import { generateHealthReply } from '../services/healthChatService.js';
import { HttpError } from '../middleware/errorHandler.js';

const router = express.Router();

router.post('/', (req, res, next) => {
  try {
    const message = typeof req.body.message === 'string' ? req.body.message.trim() : '';
    if (!message) {
      throw new HttpError(400, 'Please enter a message.');
    }
    if (message.length > 500) {
      throw new HttpError(400, 'Message is too long (max 500 characters).');
    }
    const result = generateHealthReply(message);
    return res.json(result);
  } catch (err) {
    return next(err);
  }
});

export default router;
