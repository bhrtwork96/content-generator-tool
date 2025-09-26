import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 30
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  subscription: {
    type: String,
    enum: ['free', 'pro', 'business'],
    default: 'free'
  },
  wordsUsed: {
    type: Number,
    default: 0
  },
  wordsLimit: {
    type: Number,
    default: 5000 // Free tier limit
  },
  apiKey: {
    type: String,
    unique: true,
    sparse: true
  }
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Check if user has word quota
userSchema.methods.hasWordQuota = function(wordsNeeded = 0) {
  return (this.wordsUsed + wordsNeeded) <= this.wordsLimit;
};

export default mongoose.model('User', userSchema);
