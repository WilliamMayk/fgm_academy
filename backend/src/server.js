import express from 'express';
import cors from 'cors';
import { config } from './config/env.js';
import { errorHandler } from './utils/errors.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import applicationRoutes from './routes/applications.js';
import batchRoutes from './routes/batches.js';
import attendanceRoutes from './routes/attendance.js';
import examinationRoutes from './routes/examinations.js';
import examResultRoutes from './routes/exam-results.js';
import announcementRoutes from './routes/announcements.js';
import messageRoutes from './routes/messages.js';
import resourceRoutes from './routes/resources.js';
import settingRoutes from './routes/settings.js';
import uploadRoutes from './routes/upload.js';

const app = express();

// Middleware
app.use(cors({
  origin: config.cors.origin,
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files
app.use('/uploads', express.static('uploads'));

// Health check (public)
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// PUBLIC routes (no authentication required)
app.use('/api/auth', authRoutes);        // login, register, logout
app.use('/api/settings', settingRoutes); // public GET routes only

// PROTECTED routes (authentication required)
app.use('/api/users', userRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/batches', batchRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/examinations', examinationRoutes);
app.use('/api/exam-results', examResultRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/upload', uploadRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      message: 'Route not found',
      code: 'NOT_FOUND',
    },
  });
});

// Error handler (must be last)
app.use(errorHandler);

// Start server
const PORT = config.port;

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📝 Environment: ${config.nodeEnv}`);
  console.log(`🔗 CORS enabled for: ${config.cors.origin}`);
});

export default app;

