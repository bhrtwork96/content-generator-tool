import mongoose from 'mongoose';

const sharedContentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  content: {
    type: String,
    required: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sharedWith: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    permission: {
      type: String,
      enum: ['view', 'edit'],
      default: 'view'
    }
  }],
  isPublic: {
    type: Boolean,
    default: false
  },
  shareToken: {
    type: String,
    unique: true
  }
}, {
  timestamps: true
});

// Generate share token before saving
sharedContentSchema.pre('save', function(next) {
  if (!this.shareToken) {
    this.shareToken = Math.random().toString(36).substring(2, 15);
  }
  next();
});

export default mongoose.model('SharedContent', sharedContentSchema);