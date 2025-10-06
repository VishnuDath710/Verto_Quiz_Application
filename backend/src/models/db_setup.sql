-- Create a custom type for the user role
CREATE TYPE user_role AS ENUM ('student', 'admin');

-- Create the users table (no changes here)
CREATE TABLE users (
    user_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role user_role NOT NULL DEFAULT 'student',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create the quizzes table
CREATE TABLE quizzes (
    quiz_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    timer_minutes INT,
    -- NEW: Optional password for the quiz
    password_hash VARCHAR(255), 
    created_by UUID NOT NULL REFERENCES users(user_id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create the questions table (no changes here)
CREATE TABLE questions (
    question_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    quiz_id UUID NOT NULL REFERENCES quizzes(quiz_id) ON DELETE CASCADE,
    question_text TEXT NOT NULL
);

-- Create the options table (no changes here)
CREATE TABLE options (
    option_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_id UUID NOT NULL REFERENCES questions(question_id) ON DELETE CASCADE,
    option_text TEXT NOT NULL,
    is_correct BOOLEAN NOT NULL DEFAULT FALSE
);

-- Create a table to track overall quiz attempts
CREATE TABLE quiz_submissions (
    submission_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    quiz_id UUID NOT NULL REFERENCES quizzes(quiz_id),
    user_id UUID NOT NULL REFERENCES users(user_id),
    score INT NOT NULL,
    total_questions INT NOT NULL,
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    -- Ensure a user can only submit a quiz once
    UNIQUE(user_id, quiz_id) 
);

-- NEW: A table to store the specific answer for each question in a submission
CREATE TABLE user_answers (
    answer_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    submission_id UUID NOT NULL REFERENCES quiz_submissions(submission_id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES questions(question_id),
    selected_option_id UUID NOT NULL REFERENCES options(option_id)
);