import mongoose from 'mongoose';
import Template from '../models/Template.js';
import dotenv from 'dotenv';

dotenv.config();

const defaultTemplates = [
  {
    name: "Blog Post Outline",
    description: "Create a comprehensive blog post with introduction, main points, and conclusion",
    category: "blog",
    prompt: "Write a detailed blog post about [TOPIC]. Include an engaging introduction, 3-5 main points with supporting evidence, and a compelling conclusion that encourages reader engagement.",
    tone: "professional",
    length: 1000,
    contentType: "blog_post",
    variables: [
      { name: "TOPIC", placeholder: "Enter your topic", required: true }
    ]
  },
  {
    name: "Product Description",
    description: "Create compelling e-commerce product descriptions",
    category: "product",
    prompt: "Write an engaging product description for [PRODUCT_NAME]. Highlight its key features: [FEATURES]. Explain the benefits and why customers should buy it. Include a call to action.",
    tone: "enthusiastic",
    length: 300,
    contentType: "product_description",
    variables: [
      { name: "PRODUCT_NAME", placeholder: "Product name", required: true },
      { name: "FEATURES", placeholder: "Key features (comma separated)", required: true }
    ]
  },
  {
    name: "Social Media Post",
    description: "Create engaging social media content for multiple platforms",
    category: "social",
    prompt: "Create a social media post about [TOPIC] for [PLATFORM]. Make it engaging and include relevant hashtags. The tone should be [TONE].",
    tone: "casual",
    length: 150,
    contentType: "social_media",
    variables: [
      { name: "TOPIC", placeholder: "Post topic", required: true },
      { name: "PLATFORM", placeholder: "Platform (Twitter, Instagram, etc.)", required: true },
      { name: "TONE", placeholder: "Casual, professional, funny", required: false }
    ]
  },
  {
    name: "Email Newsletter",
    description: "Create professional email newsletters",
    category: "email",
    prompt: "Write an email newsletter about [TOPIC]. Include a compelling subject line, engaging introduction, valuable content, and a clear call to action.",
    tone: "friendly",
    length: 400,
    contentType: "email",
    variables: [
      { name: "TOPIC", placeholder: "Newsletter topic", required: true }
    ]
  },
  {
    name: "YouTube Video Script",
    description: "Create engaging YouTube video scripts",
    category: "script",
    prompt: "Write a YouTube video script about [TOPIC]. Include an attention-grabbing intro, main content with timestamps, and a strong conclusion with call to action.",
    tone: "enthusiastic",
    length: 800,
    contentType: "blog_post", // Using blog_post as it's similar structure
    variables: [
      { name: "TOPIC", placeholder: "Video topic", required: true }
    ]
  },
  {
    name: "LinkedIn Article",
    description: "Create professional LinkedIn articles",
    category: "blog",
    prompt: "Write a professional LinkedIn article about [TOPIC]. Focus on industry insights, professional development, or business strategies. Include relevant hashtags.",
    tone: "authoritative",
    length: 600,
    contentType: "blog_post",
    variables: [
      { name: "TOPIC", placeholder: "Article topic", required: true }
    ]
  }
];

const seedTemplates = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');
    
    // Clear existing templates
    await Template.deleteMany({ isPublic: true });
    console.log('Cleared existing templates');
    
    // Insert new templates
    await Template.insertMany(defaultTemplates);
    console.log('Added default templates');
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding templates:', error);
    process.exit(1);
  }
};

seedTemplates();