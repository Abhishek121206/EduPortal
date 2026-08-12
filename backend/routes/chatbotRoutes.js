import express from 'express';
import { handleChatQuery } from '../controllers/chatbotController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Protected endpoint for chatbot queries (passes authenticated student/user context)
router.post('/query', protect, handleChatQuery);

export default router;
