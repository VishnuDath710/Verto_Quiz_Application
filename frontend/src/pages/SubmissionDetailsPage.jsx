import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getSubmissionDetails } from '../api/quizApi';

const SubmissionDetailsPage = () => {
    const { submission_id } = useParams();
    const [details, setDetails] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                const data = await getSubmissionDetails(submission_id);
                setDetails(data);
            } catch (error) {
                console.error("Failed to fetch submission details", error);
            } finally {
                setLoading(false);
            }
        };
        fetchDetails();
    }, [submission_id]);

    if (loading) return <p className="text-center text-gray-400">Loading results...</p>;
    if (!details) return <p className="text-center text-red-400">Could not load submission details.</p>;
    
    const { submission, quizDetails, questions, userAnswers } = details;
    const percentage = ((submission.score / submission.total_questions) * 100).toFixed(0);

    return (
        <div className="max-w-4xl mx-auto">
            {/* NEW: Header with Back Button */}
            <div className="flex justify-between items-center mb-6">
                <Link to="/dashboard" className="inline-flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-indigo-400 font-semibold transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    Back to Dashboard
                </Link>
            </div>
            
            <h2 className="text-3xl font-bold mb-4 text-center">Results for: {quizDetails.title}</h2>
            
            {/* IMPROVED: Score Card */}
            <div className="bg-gray-700 p-6 sm:p-8 rounded-lg mb-8 flex flex-col sm:flex-row justify-around items-center gap-6">
                <div className="text-center">
                    <p className="text-xl text-gray-300">Your Score</p>
                    <p className="text-6xl font-extrabold text-white my-1">{submission.score} / {submission.total_questions}</p>
                    <p className="text-gray-400 text-sm">Attempted on: {new Date(submission.submitted_at).toLocaleDateString()}</p>
                </div>
                <div className="w-full sm:w-auto text-center">
                    <p className="text-5xl font-bold text-indigo-400">{percentage}%</p>
                    <p className="text-lg text-gray-300">Final Grade</p>
                </div>
            </div>

            {/* IMPROVED: Question Breakdown */}
            <div className="space-y-6">
                {questions.map((question, index) => {
                    const correctOption = question.options.find(opt => opt.is_correct);
                    const userAnswerId = userAnswers[question.question_id];
                    const isCorrect = userAnswerId === correctOption.option_id;

                    return (
                        <div key={question.question_id} className={`p-4 sm:p-5 rounded-lg border-2 ${isCorrect ? 'border-green-500/50 bg-green-900/20' : 'border-red-500/50 bg-red-900/20'}`}>
                            <h3 className="font-semibold text-lg text-gray-200">{index + 1}. {question.question_text}</h3>
                            <div className="mt-4 space-y-3">
                                {question.options.map((option, optionIndex) => {
                                    const isUserAnswer = option.option_id === userAnswerId;
                                    const isCorrectAnswer = option.is_correct;
                                    
                                    let styles = 'border-gray-600 bg-gray-600/30';
                                    if (isCorrectAnswer) styles = 'border-green-500 bg-green-500/30 text-white';
                                    if (isUserAnswer && !isCorrectAnswer) styles = 'border-red-500 bg-red-500/30 text-white';
                                    
                                    return (
                                        <div key={option.option_id} className={`flex items-center justify-between p-3 border rounded-md ${styles}`}>
                                            <div className="flex items-center">
                                                <span className="font-bold mr-3 text-gray-300">{String.fromCharCode(65 + optionIndex)}.</span>
                                                <span className={`${isCorrectAnswer || isUserAnswer ? 'text-white' : 'text-gray-300'}`}>{option.option_text}</span>
                                            </div>
                                            {isUserAnswer && <span className={`font-bold text-xs px-2 py-1 rounded ${isCorrect ? 'bg-green-500/80' : 'bg-red-500/80'} text-white`}>Your Answer {isCorrect ? '✅' : '❌'}</span>}
                                            {isCorrectAnswer && !isUserAnswer && <span className="font-bold text-xs px-2 py-1 rounded bg-green-500/80 text-white">Correct ✅</span>}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default SubmissionDetailsPage;