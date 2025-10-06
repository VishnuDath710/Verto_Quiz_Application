import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAdminQuizzes } from '../../api/quizApi';
import CreateQuizPage from './CreateQuizPage'; 

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('myQuizzes');
  const [myQuizzes, setMyQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchQuizzes = async () => {
    setLoading(true);
    try {
      const data = await getAdminQuizzes();
      setMyQuizzes(data);
    } catch (error) {
      console.error("Failed to fetch admin quizzes", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'myQuizzes') {
      fetchQuizzes();
    }
  }, [activeTab]);

  const handleQuizCreated = () => {
    setActiveTab('myQuizzes');
  };

  const TabButton = ({ tabName, label }) => (
    <button
      onClick={() => setActiveTab(tabName)}
      className={`px-4 py-3 text-lg font-semibold transition-colors border-b-4 ${
        activeTab === tabName
          ? 'border-indigo-500 text-gray-900 dark:text-white'
          : 'border-transparent text-gray-500 dark:text-gray-400 hover:border-gray-500 hover:text-gray-700 dark:hover:text-gray-200'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div>
      <h2 className="text-3xl font-bold text-center mb-6">Admin Dashboard</h2>

      <div className="flex border-b border-gray-300 dark:border-gray-700 space-x-4">
        <TabButton tabName="myQuizzes" label="My Quizzes" />
        <TabButton tabName="create" label="Create New" />
      </div>

      <div className="pt-8">
        {activeTab === 'myQuizzes' && (
          loading ? <p className="text-center text-gray-500">Loading quizzes...</p> :
          myQuizzes.length > 0 ? (
            <div className="space-y-4">
              {myQuizzes.map(quiz => (
                // MODIFIED: `target` and `rel` attributes are removed
                <Link 
                  to={`/admin/quiz/details/${quiz.quiz_id}`} 
                  key={quiz.quiz_id}
                  className="block bg-gray-100 dark:bg-gray-700 p-4 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-xl font-semibold">{quiz.title}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Created on: {new Date(quiz.created_at).toLocaleDateString()}</p>
                    </div>
                    {/* NEW: Display the number of questions */}
                    <div className="text-right">
                        <p className="font-semibold text-lg">{quiz.question_count}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Questions</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-500 dark:text-gray-400">
              You haven't created any quizzes yet. Click the "Create New" tab to get started.
            </p>
          )
        )}
        
        {activeTab === 'create' && <CreateQuizPage onQuizCreated={handleQuizCreated} />}
      </div>
    </div>
  );
};

export default AdminDashboard;