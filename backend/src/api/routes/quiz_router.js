import { Router } from 'express';
import { protect, adminOnly } from '../middlewares/auth_middleware.js';
import { createQuiz, getAllQuizzesForUser, startQuiz, submitQuiz,getSubmissionDetails,getQuizzesByAdmin,getQuizDetailsForAdmin } from '../controllers/quiz_controller.js';

const router = Router();

// Admin: Create a new quiz
router.post('/', protect, adminOnly, createQuiz);

// Student: Get list of all quizzes and their attempt status
router.get('/', protect, getAllQuizzesForUser);

// Student: Start a quiz (checks password and previous attempts)
router.post('/:quiz_id/start', protect, startQuiz);

// Student: Submit answers for a quiz
router.post('/:id/submit', protect, submitQuiz);

// NEW: Student: Get details of a specific past submission
router.get('/submissions/:submission_id', protect, getSubmissionDetails);
router.get('/my-quizzes', protect, adminOnly, getQuizzesByAdmin);
router.get('/admin/:quiz_id', protect, adminOnly, getQuizDetailsForAdmin);

export default router;