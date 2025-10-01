import express from 'express';
import Template from '../models/Template.js';
import authMiddleware from '../middleware/auth.js';
import { cacheMiddleware } from '../middleware/cache.js';

const router = express.Router();

// Get all public templates
router.get('/', cacheMiddleware(600),async (req, res) => {
  try {
    const templates = await Template.find({ isPublic: true })
      .sort({ usageCount: -1, createdAt: -1 });
    
    res.json({
      success: true,
      templates
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch templates', 
      error: error.message 
    });
  }
});

// Get templates by category
router.get('/category/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const templates = await Template.find({ 
      category,
      isPublic: true 
    }).sort({ usageCount: -1 });
    
    res.json({
      success: true,
      templates
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch templates', 
      error: error.message 
    });
  }
});

// Use a template (increment usage count)
router.post('/:id/use', authMiddleware, async (req, res) => {
  try {
    const template = await Template.findByIdAndUpdate(
      req.params.id,
      { $inc: { usageCount: 1 } },
      { new: true }
    );
    
    if (!template) {
      return res.status(404).json({ 
        success: false,
        message: 'Template not found' 
      });
    }
    
    res.json({
      success: true,
      template: {
        prompt: template.prompt,
        tone: template.tone,
        length: template.length,
        contentType: template.contentType,
        name: template.name
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: 'Failed to use template', 
      error: error.message 
    });
  }
});

// Create a new template (for users)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { name, description, category, prompt, tone, length, contentType, variables } = req.body;
    
    const template = new Template({
      name,
      description,
      category,
      prompt,
      tone: tone || 'professional',
      length: length || 500,
      contentType: contentType || 'blog_post',
      variables: variables || [],
      isPublic: false, // User templates are private by default
      createdBy: req.userId
    });
    
    await template.save();
    
    res.status(201).json({
      success: true,
      message: 'Template created successfully',
      template
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: 'Failed to create template', 
      error: error.message 
    });
  }
});

export default router;