import axiosInstance from './axiosInstance';

/**
 * MODIFIED: Fetches all quizzes and their submission status for the logged-in user.
 * @returns {Promise<Array>} A list of quizzes with submission details.
 */
export const getAllQuizzesForUser = async () => {
  const response = await axiosInstance.get('/quizzes');
  return response.data;
};

/**
 * Creates a new quiz (Admin only).
 * @param {object} quizData - The full quiz object, including title and questions array.
 * @returns {Promise<object>} The server's confirmation response.
 */
export const createQuiz = async (quizData) => {
  const response = await axiosInstance.post('/quizzes', quizData);
  return response.data;
};

/**
 * Starts a quiz after verifying password and previous attempts.
 * @param {string} quiz_id - The ID of the quiz.
 * @param {string} password - The password for the quiz (can be empty).
 * @returns {Promise<object>} The quiz questions.
 */
export const startQuiz = async (quiz_id, password) => {
  const response = await axiosInstance.post(`/quizzes/${quiz_id}/start`, { password });
  return response.data;
};

/**
 * Submits a user's answers for a quiz.
 * @param {string} id - The ID of the quiz.
 * @param {object} answers - An object mapping question IDs to selected option IDs.
 * @returns {Promise<object>} The quiz result, including the score and detailed results.
 */
export const submitQuiz = async (id, answers) => {
  const response = await axiosInstance.post(`/quizzes/${id}/submit`, { answers });
  return response.data;
};



// NEW: Get details for a past submission
export const getSubmissionDetails = async (submission_id) => {
    const response = await axiosInstance.get(`/quizzes/submissions/${submission_id}`);
    return response.data;
};


// NEW: Get all quizzes for the logged-in admin
export const getAdminQuizzes = async () => {
  const response = await axiosInstance.get('/quizzes/my-quizzes');
  return response.data;
};

// NEW: Get full quiz details for an admin
export const getAdminQuizDetails = async (quiz_id) => {
  const response = await axiosInstance.get(`/quizzes/admin/${quiz_id}`);
  return response.data;
};