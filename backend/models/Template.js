import mongoose from 'mongoose';

const templateSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['blog', 'social', 'email', 'ad', 'product', 'script']
  },
  prompt: {
    type: String,
    required: true
  },
  tone: {
    type: String,
    default: 'professional',
    enum: ['professional', 'casual', 'enthusiastic', 'authoritative', 'friendly']
  },
  length: {
    type: Number,
    default: 500
  },
  contentType: {
    type: String,
    default: 'blog_post'
  },
  variables: [{
    name: String,
    placeholder: String,
    required: Boolean
  }],
  isPublic: {
    type: Boolean,
    default: true
  },
  usageCount: {
    type: Number,
    default: 0
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

export default mongoose.model('Template', templateSchema);