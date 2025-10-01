import express from 'express';
import SharedContent from '../models/SharedContent.js';
import authMiddleware from '../middleware/auth.js';

const router = express.Router();

router.use(authMiddleware);

// Share content with other users
router.post('/', async (req, res) => {
  try {
    const { title, content, sharedWith = [], isPublic = false } = req.body;

    const sharedContent = new SharedContent({
      title,
      content,
      createdBy: req.userId,
      sharedWith,
      isPublic
    });

    await sharedContent.save();
    await sharedContent.populate('sharedWith.user', 'username email');

    res.status(201).json({
      success: true,
      message: 'Content shared successfully',
      sharedContent,
      shareUrl: `${process.env.FRONTEND_URL}/shared/${sharedContent.shareToken}`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to share content',
      error: error.message
    });
  }
});

// Get shared content for current user
router.get('/shared-with-me', async (req, res) => {
  try {
    const sharedContent = await SharedContent.find({
      $or: [
        { 'sharedWith.user': req.userId },
        { isPublic: true },
        { createdBy: req.userId }
      ]
    })
    .populate('createdBy', 'username')
    .populate('sharedWith.user', 'username email')
    .sort({ createdAt: -1 });

    res.json({
      success: true,
      sharedContent
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch shared content',
      error: error.message
    });
  }
});

// Get content by share token (public access)
router.get('/token/:token', async (req, res) => {
  try {
    const sharedContent = await SharedContent.findOne({
      shareToken: req.params.token
    }).populate('createdBy', 'username');

    if (!sharedContent) {
      return res.status(404).json({
        success: false,
        message: 'Shared content not found'
      });
    }

    res.json({
      success: true,
      sharedContent
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch shared content',
      error: error.message
    });
  }
});

export default router;