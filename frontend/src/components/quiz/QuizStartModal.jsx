import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../../context/ToastContext';
import { startQuiz } from '../../api/quizApi';

const QuizStartModal = ({ quiz, onClose }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { addToast } = useToast();

  const handleStart = async () => {
    setLoading(true);
    setError('');
    try {
      const { questions } = await startQuiz(quiz.quiz_id, password);
      addToast('Starting quiz!', 'success');
      
      // NEW: Clear any previously saved progress for this quiz
      localStorage.removeItem(`quiz_progress_${quiz.quiz_id}`);
      
      navigate(`/quiz/${quiz.quiz_id}`, { 
        state: { 
          questions: questions, 
          title: quiz.title, 
          description: quiz.description,
          timer_minutes: quiz.timer_minutes
        } 
      });
    } catch (err) {
      setError(err.response?.data?.message || 'An error occurred.');
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50">
      <div className="bg-gray-800 p-8 rounded-lg shadow-xl w-full max-w-md">
        <h2 className="text-2xl font-bold mb-4">Start Quiz: {quiz.title}</h2>
        {quiz.is_protected && (
          <div className="mb-4">
            <label htmlFor="quiz-password"  className="block mb-2 text-sm font-medium text-gray-300">This quiz is password protected.</label>
            <input
              id="quiz-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter quiz password"
              className="w-full bg-gray-700 text-white border border-gray-600 rounded-md p-3 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>
        )}
        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
        <div className="flex justify-end gap-4 mt-6">
          <button onClick={onClose} className="px-4 py-2 bg-gray-600 hover:bg-gray-500 rounded-md">Cancel</button>
          <button onClick={handleStart} disabled={loading} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md disabled:bg-gray-500">
            {loading ? 'Verifying...' : 'Confirm & Start'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default QuizStartModal;