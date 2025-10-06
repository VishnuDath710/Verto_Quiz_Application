// src/app.js
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser'; // NEW: Import cookie-parser
import authRouter from './api/routes/auth_router.js';
import quizRouter from './api/routes/quiz_router.js';
import errorHandler from './api/middlewares/error_handler.js';

dotenv.config();
const app = express();

// MODIFIED: Update CORS options
const corsOptions = {
  origin: 'http://localhost:5173', // Your frontend URL
  credentials: true,
};
app.use(cors(corsOptions));

app.use(express.json());
app.use(cookieParser()); // NEW: Use cookie-parser

// ... (rest of the file remains the same)
app.use('/api/auth', authRouter);
app.use('/api/quizzes', quizRouter);
app.use(errorHandler);

export default app;