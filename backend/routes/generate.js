import express from 'express';
import axios from 'axios';
import authMiddleware from '../middleware/auth.js';
import User from '../models/User.js';
import ContentHistory from '../models/ContentHistory.js';

const router = express.Router();

// Apply auth middleware to all generate routes
router.use(authMiddleware);

// Content generation endpoint
router.post('/content', async (req, res) => {
  try {
    const { prompt, tone, length, contentType } = req.body;
    const userId = req.userId;

    // Validate input
    if (!prompt || prompt.trim().length === 0) {
      return res.status(400).json({ message: 'Prompt is required' });
    }

    // Get user and check word quota
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const wordsNeeded = parseInt(length) || 500;


    if ((user.wordsUsed + wordsNeeded) > user.wordsLimit) {

      return res.status(400).json({
        message: 'Word limit exceeded. Please upgrade your plan.',
        wordsUsed: user.wordsUsed,
        wordsLimit: user.wordsLimit
      });
    }

    // Call AI service
    const aiResponse = await axios.post('http://localhost:8000/generate', {
      prompt: prompt.trim(),
      tone: tone || 'professional',
      length: wordsNeeded,
      content_type: contentType || 'blog_post'
    });

    const { content, word_count } = aiResponse.data;

    // Update user's word usage
    user.wordsUsed += word_count;
    await user.save();

    // content generation history save

    const historyItem = new ContentHistory({
      user: userId,
      prompt: prompt.trim(),
      generatedContent: content,
      settings: {
        tone: tone || 'professional',
        length: wordsNeeded,
        contentType: contentType || 'blog_post'
      },
      wordCount: word_count,
      templateUsed: null // You can track template usage here
    });

    await historyItem.save();

    res.json({
      success: true,
      content,
      wordCount: word_count,
      wordsUsed: user.wordsUsed,
      wordsRemaining: user.wordsLimit - user.wordsUsed,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Generation error:', error.response?.data || error.message);

    if (error.response?.status === 500) {
      return res.status(500).json({
        message: 'AI service error. Please try again.',
        error: error.response.data.detail
      });
    }

    res.status(500).json({
      message: 'Content generation failed',
      error: error.message
    });
  }
});

// Get user usage stats
router.get('/usage', async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    res.json({
      wordsUsed: user.wordsUsed,
      wordsLimit: user.wordsLimit,
      wordsRemaining: user.wordsLimit - user.wordsUsed,
      subscription: user.subscription
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to get usage stats', error: error.message });
  }
});

export default router;