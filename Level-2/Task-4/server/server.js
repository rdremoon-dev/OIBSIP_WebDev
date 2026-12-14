import dns from 'node:dns';
dns.setServers(['1.1.1.1', '8.8.8.8']);

import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import cookieParser from 'cookie-parser';

import connectDB from './config/db.js';
import authRouter from './routes/authRoutes.js';
import userRouter from './routes/userRoutes.js';

// creating express app
const app = express();
const port = process.env.PORT || 5000
// stage-2
// API Endpoints
app.get('/', (req, res)=>{
  res.send('API is working fine');
});
app.use(express.json());
app.use(cookieParser());
const allowedOrigins = [
  process.env.CLIENT_URL || 'http://localhost:5173',
  'http://127.0.0.1:5173',
];
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
);
app.use('/api/auth', authRouter);
app.use('/api/user', userRouter);

const startServer = async () => {
  try {
    await connectDB();
    app.listen(port, () => {
      console.log(`Server is running on PORT: ${port}`);
    });
  } catch (error) {
    console.error('Failed to connect to the database:', error.message);
    process.exitCode = 1;
  }
};

startServer();
