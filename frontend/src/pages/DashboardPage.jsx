import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAllQuizzesForUser } from '../api/quizApi';
import QuizStartModal from '../components/quiz/QuizStartModal';

const DashboardPage = () => {
  const [availableQuizzes, setAvailableQuizzes] = useState([]);
  const [attemptedQuizzes, setAttemptedQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [activeTab, setActiveTab] = useState('available');

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        const allQuizzes = await getAllQuizzesForUser();
        setAvailableQuizzes(allQuizzes.filter(q => !q.submission_id));
        setAttemptedQuizzes(allQuizzes.filter(q => q.submission_id));
      } catch (error) {
        console.error("Could not fetch quizzes.", error);
      } finally {
        setLoading(false);
      }
    };
    fetchQuizzes();
  }, []);

  // MODIFIED: Tab styling is improved
  const TabButton = ({ tabName, label }) => (
    <button
      onClick={() => setActiveTab(tabName)}
      className={`px-4 py-3 text-lg font-semibold transition-colors border-b-4 ${
        activeTab === tabName
          ? 'border-indigo-500 text-white'
          : 'border-transparent text-gray-400 hover:border-gray-500 hover:text-gray-200'
      }`}
    >
      {label}
    </button>
  );
  
  // MODIFIED: QuizCard now shows score and has better button colors
  const QuizCard = ({ quiz, isAttempted = false }) => (
     <div key={quiz.quiz_id} className={`bg-gray-700 p-6 rounded-lg flex flex-col shadow-lg`}>
        <h3 className="text-xl font-semibold text-white">{quiz.title}</h3>
        {quiz.timer_minutes > 0 && <p className="text-sm text-indigo-400 mt-1">Time Limit: {quiz.timer_minutes} minutes</p>}
        <p className="text-gray-300 mt-2 flex-grow">{quiz.description}</p>
        
        {isAttempted && (
          <div className="mt-4 pt-4 border-t border-gray-600">
            <p className="text-lg font-bold text-white">Score: {quiz.score} / {quiz.total_questions}</p>
            <p className="text-indigo-400">({((quiz.score / quiz.total_questions) * 100).toFixed(0)}%)</p>
          </div>
        )}
        
        {isAttempted ? (
            <Link to={`/attempt/${quiz.submission_id}`} className="mt-4 w-full text-center bg-teal-600 hover:bg-teal-700 text-white font-bold py-2 px-4 rounded-md transition-colors">
                View Results
            </Link>
        ) : (
            <button onClick={() => setSelectedQuiz(quiz)} className="mt-4 w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-md transition-colors">
                {quiz.is_protected && '🔒 '}Start Quiz
            </button>
        )}
    </div>
  );

  if (loading) return <p>Loading dashboard...</p>;

  return (
    <div>
      {selectedQuiz && <QuizStartModal quiz={selectedQuiz} onClose={() => setSelectedQuiz(null)} />}

      {/* MODIFIED: Added spacing to the tab container */}
      <div className="flex border-b border-gray-700 space-x-4">
        <TabButton tabName="available" label="Available Quizzes" />
        <TabButton tabName="attempted" label="Attempted Quizzes" />
      </div>

      <div className="pt-8">
        {activeTab === 'available' && (
          availableQuizzes.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {availableQuizzes.map(quiz => <QuizCard key={quiz.quiz_id} quiz={quiz} />)}
            </div>
          ) : <p className="text-gray-400">No new quizzes available.</p>
        )}

        {activeTab === 'attempted' && (
          attemptedQuizzes.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {attemptedQuizzes.map(quiz => <QuizCard key={quiz.quiz_id} quiz={quiz} isAttempted />)}
            </div>
          ) : <p className="text-gray-400">You haven't attempted any quizzes yet.</p>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;