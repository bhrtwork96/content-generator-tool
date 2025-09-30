import express from 'express';
import ContentHistory from '../models/ContentHistory.js';
import authMiddleware from '../middleware/auth.js';

const router = express.Router();

router.use(authMiddleware);

// Get user's content history
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    
    const history = await ContentHistory.find({ user: req.userId })
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('templateUsed', 'name');
    
    const total = await ContentHistory.countDocuments({ user: req.userId });
    
    res.json({
      success: true,
      history,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch history', 
      error: error.message 
    });
  }
});

// Save content to history
router.post('/', async (req, res) => {
  try {
    const { prompt, generatedContent, settings, wordCount, templateUsed } = req.body;
    
    const historyItem = new ContentHistory({
      user: req.userId,
      prompt,
      generatedContent,
      settings,
      wordCount,
      templateUsed
    });
    
    await historyItem.save();
    
    res.status(201).json({
      success: true,
      message: 'Content saved to history',
      historyItem
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: 'Failed to save history', 
      error: error.message 
    });
  }
});

// Delete history item
router.delete('/:id', async (req, res) => {
  try {
    const historyItem = await ContentHistory.findOneAndDelete({
      _id: req.params.id,
      user: req.userId
    });
    
    if (!historyItem) {
      return res.status(404).json({ 
        success: false,
        message: 'History item not found' 
      });
    }
    
    res.json({
      success: true,
      message: 'History item deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: 'Failed to delete history item', 
      error: error.message 
    });
  }
});

export default router;