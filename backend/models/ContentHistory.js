import mongoose from 'mongoose';

const contentHistorySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  prompt: {
    type: String,
    required: true
  },
  generatedContent: {
    type: String,
    required: true
  },
  settings: {
    tone: String,
    length: Number,
    contentType: String
  },
  wordCount: {
    type: Number,
    required: true
  },
  templateUsed: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Template'
  }
}, {
  timestamps: true
});

export default mongoose.model('ContentHistory', contentHistorySchema);