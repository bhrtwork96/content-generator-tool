import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/database.js';
import authRoutes from './routes/auth.js';
import generateRoutes from './routes/generate.js';
import templateRoutes from './routes/templates.js';
import historyRoutes from './routes/history.js';
import exportRoutes from './routes/export.js';

dotenv.config();

//conncet database
connectDB();
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes); 

app.use('/api/generate', generateRoutes);

app.use('/api/templates', templateRoutes); // temalates routes
app.use('/api/history', historyRoutes); //history routes
app.use('/api/export', exportRoutes); // export routes


// Basic route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Content Generator API is running!',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'barabar chal raha hai', 
    service: 'Content Generator API',
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
});