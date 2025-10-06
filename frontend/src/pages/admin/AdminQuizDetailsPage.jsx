import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getAdminQuizDetails } from '../../api/quizApi';

const AdminQuizDetailsPage = () => {
    const { quiz_id } = useParams();
    const [quiz, setQuiz] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                const data = await getAdminQuizDetails(quiz_id);
                setQuiz(data);
            } catch (err) {
                setError('Failed to fetch quiz details. You may not be the owner.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchDetails();
    }, [quiz_id]);

    if (loading) return <p className="text-center text-gray-400">Loading Quiz Details...</p>;
    if (error) return <p className="text-center text-red-400">{error}</p>;
    if (!quiz) return null;

    return (
        <div className="max-w-4xl mx-auto">
            <Link to="/admin/dashboard" className="text-indigo-400 hover:text-indigo-300 mb-4 inline-block">&larr; Back to Dashboard</Link>
            
            <div className="bg-gray-100 dark:bg-gray-700 p-6 rounded-lg mb-6">
                <h2 className="text-3xl font-bold">{quiz.title}</h2>
                <p className="text-gray-600 dark:text-gray-300 mt-2">{quiz.description}</p>
                <div className="mt-4 flex gap-6 text-sm">
                    <span><strong>Time Limit:</strong> {quiz.timer_minutes > 0 ? `${quiz.timer_minutes} minutes` : 'None'}</span>
                    <span><strong>Password Protected:</strong> {quiz.is_protected ? 'Yes 🔒' : 'No'}</span>
                </div>
            </div>

            <h3 className="text-2xl font-semibold mb-4">Questions & Answers</h3>
            <div className="space-y-6">
                {quiz.questions.map((question, index) => (
                    <div key={question.question_id} className="p-4 rounded-lg bg-gray-100 dark:bg-gray-700">
                        <h4 className="font-semibold text-lg">{index + 1}. {question.question_text}</h4>
                        <div className="mt-3 space-y-2">
                            {question.options.map((option, optionIndex) => (
                                <div 
                                    key={option.option_id}
                                    className={`flex items-center p-3 border-2 rounded-md ${option.is_correct ? 'border-green-500 bg-green-500/20' : 'border-gray-300 dark:border-gray-600'}`}
                                >
                                    <span className="font-bold mr-3">{String.fromCharCode(65 + optionIndex)}.</span>
                                    <span>{option.option_text}</span>
                                    {option.is_correct && <span className="ml-auto font-bold text-xs px-2 py-1 rounded bg-green-500 text-white">Correct ✅</span>}
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AdminQuizDetailsPage;