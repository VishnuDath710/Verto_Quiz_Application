import pool from '../../config/database.js';
import bcrypt from 'bcryptjs';

// ADMIN: Create a full quiz
export const createQuiz = async (req, res, next) => {
    const { title, description, timer_minutes, password, questions } = req.body;
    const created_by = req.user.id;

    let password_hash = null;
    if (password) {
        const salt = await bcrypt.genSalt(10);
        password_hash = await bcrypt.hash(password, salt);
    }

    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        const quizResult = await client.query(
            'INSERT INTO quizzes (title, description, timer_minutes, password_hash, created_by) VALUES ($1, $2, $3, $4, $5) RETURNING quiz_id',
            [title, description, timer_minutes, password_hash, created_by]
        );
        const quiz_id = quizResult.rows[0].quiz_id;

        for (const q of questions) {
            const questionResult = await client.query(
                'INSERT INTO questions (quiz_id, question_text) VALUES ($1, $2) RETURNING question_id',
                [quiz_id, q.question_text]
            );
            const question_id = questionResult.rows[0].question_id;

            for (const o of q.options) {
                await client.query(
                    'INSERT INTO options (question_id, option_text, is_correct) VALUES ($1, $2, $3)',
                    [question_id, o.option_text, o.is_correct]
                );
            }
        }

        await client.query('COMMIT');
        res.status(201).json({ message: 'Quiz created successfully', quiz_id });

    } catch (error) {
        await client.query('ROLLBACK');
        next(error);
    } finally {
        client.release();
    }
};

// MODIFIED: Get all quizzes with submission status for the current user
export const getAllQuizzesForUser = async (req, res, next) => {
    const user_id = req.user.id;
    try {
        const query = `
            SELECT 
                q.quiz_id, q.title, q.description, q.timer_minutes, 
                (q.password_hash IS NOT NULL) as is_protected,
                s.submission_id, s.score, s.total_questions
            FROM quizzes q
            LEFT JOIN quiz_submissions s ON q.quiz_id = s.quiz_id AND s.user_id = $1
            ORDER BY q.created_at DESC
        `;
        const result = await pool.query(query, [user_id]);
        res.status(200).json(result.rows);
    } catch (error) {
        next(error);
    }
};

// NEW: Start a quiz (verify password, check for previous attempts)
export const startQuiz = async (req, res, next) => {
    const { quiz_id } = req.params;
    const { password } = req.body;
    const user_id = req.user.id;

    try {
        // 1. Check if the user has already submitted this quiz
        const submissionCheck = await pool.query(
            'SELECT submission_id FROM quiz_submissions WHERE user_id = $1 AND quiz_id = $2',
            [user_id, quiz_id]
        );
        if (submissionCheck.rows.length > 0) {
            return res.status(403).json({ message: 'You have already attempted this quiz.' });
        }

        // 2. Fetch quiz to check for password
        const quizRes = await pool.query('SELECT password_hash FROM quizzes WHERE quiz_id = $1', [quiz_id]);
        if (quizRes.rows.length === 0) {
            return res.status(404).json({ message: 'Quiz not found.' });
        }
        const quiz = quizRes.rows[0];

        // 3. Verify password if quiz is protected
        if (quiz.password_hash) {
            if (!password) {
                return res.status(401).json({ message: 'Password is required for this quiz.' });
            }
            const isMatch = await bcrypt.compare(password, quiz.password_hash);
            if (!isMatch) {
                return res.status(401).json({ message: 'Incorrect password.' });
            }
        }

        // 4. If all checks pass, send the quiz questions to the user
        const questionsRes = await pool.query(
            'SELECT question_id, question_text FROM questions WHERE quiz_id = $1', [quiz_id]
        );
        const questions = [];
        for (const q of questionsRes.rows) {
            const optionsRes = await pool.query(
                'SELECT option_id, option_text FROM options WHERE question_id = $1',
                [q.question_id]
            );
            questions.push({ ...q, options: optionsRes.rows });
        }

        res.status(200).json({ questions });

    } catch (error) {
        next(error);
    }
};

// NEW: Get the detailed results of a specific submission
export const getSubmissionDetails = async (req, res, next) => {
    const { submission_id } = req.params;
    const user_id = req.user.id;

    try {
        // 1. Fetch the submission and verify the user owns it
        const submissionRes = await pool.query(
            'SELECT * FROM quiz_submissions WHERE submission_id = $1 AND user_id = $2',
            [submission_id, user_id]
        );
        if (submissionRes.rows.length === 0) {
            return res.status(404).json({ message: 'Submission not found or you do not have access.' });
        }
        const submission = submissionRes.rows[0];

        // 2. Fetch the quiz details (title, etc.)
        const quizRes = await pool.query('SELECT title, description FROM quizzes WHERE quiz_id = $1', [submission.quiz_id]);
        const quizDetails = quizRes.rows[0];

        // 3. Fetch all questions and options for this quiz, including the correct answer
        const questionsRes = await pool.query(
            `SELECT q.question_id, q.question_text, 
                    json_agg(json_build_object('option_id', o.option_id, 'option_text', o.option_text, 'is_correct', o.is_correct)) as options
            FROM questions q
            JOIN options o ON q.question_id = o.question_id
            WHERE q.quiz_id = $1
            GROUP BY q.question_id`,
            [submission.quiz_id]
        );
        const questions = questionsRes.rows;

        // 4. Fetch the user's answers for this submission
        const userAnswersRes = await pool.query(
            'SELECT question_id, selected_option_id FROM user_answers WHERE submission_id = $1',
            [submission_id]
        );
        const userAnswersMap = new Map(userAnswersRes.rows.map(row => [row.question_id, row.selected_option_id]));

        // 5. Combine everything and send it back
        res.status(200).json({
            submission,
            quizDetails,
            questions,
            userAnswers: Object.fromEntries(userAnswersMap)
        });

    } catch (error) {
        next(error);
    }
};


// MODIFIED: Submit quiz and save detailed answers
export const submitQuiz = async (req, res, next) => {
    const quiz_id = req.params.id;
    const user_id = req.user.id;
    const { answers } = req.body; // { question_id: option_id, ... }

    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        // Prevent re-submission (double check)
        const submissionCheck = await client.query('SELECT submission_id FROM quiz_submissions WHERE user_id = $1 AND quiz_id = $2', [user_id, quiz_id]);
        if (submissionCheck.rows.length > 0) {
            return res.status(403).json({ message: 'You have already submitted this quiz.' });
        }

        const correctAnswersResult = await client.query(
            `SELECT q.question_id, o.option_id FROM questions q JOIN options o ON q.question_id = o.question_id WHERE q.quiz_id = $1 AND o.is_correct = TRUE`, [quiz_id]
        );
        const correctAnswersMap = new Map(correctAnswersResult.rows.map(row => [row.question_id, row.option_id]));

        let score = 0;
        for (const questionId in answers) {
            if (answers[questionId] === correctAnswersMap.get(questionId)) {
                score++;
            }
        }
        const total_questions = correctAnswersMap.size;

        // 1. Insert the main submission record
        const submissionResult = await client.query(
            'INSERT INTO quiz_submissions (quiz_id, user_id, score, total_questions) VALUES ($1, $2, $3, $4) RETURNING submission_id',
            [quiz_id, user_id, score, total_questions]
        );
        const submission_id = submissionResult.rows[0].submission_id;

        // 2. Insert each individual answer into user_answers
        for (const questionId in answers) {
            await client.query(
                'INSERT INTO user_answers (submission_id, question_id, selected_option_id) VALUES ($1, $2, $3)',
                [submission_id, questionId, answers[questionId]]
            );
        }

        await client.query('COMMIT');

        // 3. Prepare detailed results for the response
        const detailedResults = {};
        for (const [questionId, correctOptionId] of correctAnswersMap.entries()) {
            detailedResults[questionId] = {
                user_answer: answers[questionId],
                correct_answer: correctOptionId,
                is_correct: answers[questionId] === correctOptionId
            };
        }

        res.status(200).json({
            message: 'Quiz submitted successfully!',
            score,
            total_questions,
            results: detailedResults
        });

    } catch (error) {
        await client.query('ROLLBACK');
        next(error);
    } finally {
        client.release();
    }
};

// ... (keep all existing functions)

// NEW: Get all quizzes created by the logged-in admin
export const getQuizzesByAdmin = async (req, res, next) => {
    const admin_id = req.user.id;
    try {
        // MODIFIED: This query now counts the questions for each quiz
        const query = `
            SELECT 
                q.quiz_id, 
                q.title, 
                q.created_at,
                COUNT(ques.question_id) AS question_count
            FROM quizzes q
            LEFT JOIN questions ques ON q.quiz_id = ques.quiz_id
            WHERE q.created_by = $1
            GROUP BY q.quiz_id
            ORDER BY q.created_at DESC
        `;
        const result = await pool.query(query, [admin_id]);
        res.status(200).json(result.rows);
    } catch (error) {
        next(error);
    }
};


export const getQuizDetailsForAdmin = async (req, res, next) => {
    const { quiz_id } = req.params;
    const admin_id = req.user.id;

    try {
        const quizRes = await pool.query(
            'SELECT title, description, timer_minutes, (password_hash IS NOT NULL) as is_protected FROM quizzes WHERE quiz_id = $1 AND created_by = $2',
            [quiz_id, admin_id]
        );

        if (quizRes.rows.length === 0) {
            return res.status(404).json({ message: 'Quiz not found or you are not the owner.' });
        }
        const quizDetails = quizRes.rows[0];

        const questionsRes = await pool.query(
            `SELECT q.question_id, q.question_text, 
                    json_agg(json_build_object('option_id', o.option_id, 'option_text', o.option_text, 'is_correct', o.is_correct) ORDER BY o.option_id) as options
            FROM questions q
            JOIN options o ON q.question_id = o.question_id
            WHERE q.quiz_id = $1
            GROUP BY q.question_id
            ORDER BY q.question_id`, // MODIFIED: Changed q.created_at to q.question_id
            [quiz_id]
        );
        const questions = questionsRes.rows;

        res.status(200).json({ ...quizDetails, questions });

    } catch (error) {
        next(error);
    }
};