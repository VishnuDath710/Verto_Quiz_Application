import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../../context/ToastContext';
import { createQuiz } from '../../api/quizApi';

// SVG Icon for the password toggle - THIS IS WHERE THE FIX IS
const EyeIcon = ({ closed }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
        {closed ? (
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.243 4.243L6.228 6.228" />
        ) : (
            // WRAP THE TWO PATHS BELOW IN A FRAGMENT
            <>
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.432 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </>
        )}
    </svg>
);


const CreateQuizPage = ({ onQuizCreated }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [timer, setTimer] = useState(0);
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [questions, setQuestions] = useState([
        { question_text: '', numOptions: 4, options: Array(4).fill(null).map((_, i) => ({ option_text: '', is_correct: i === 0 })) },
    ]);
    const { addToast } = useToast();
    const navigate = useNavigate();

    const handleNumOptionsChange = (qIndex, num) => {
        const newQuestions = [...questions];
        const currentQuestion = newQuestions[qIndex];
        const oldOptions = currentQuestion.options;
        const newOptions = [];
        for (let i = 0; i < num; i++) {
            newOptions.push(oldOptions[i] || { option_text: '', is_correct: false });
        }
        if (!newOptions.some(opt => opt.is_correct)) { newOptions[0].is_correct = true; }
        currentQuestion.numOptions = num;
        currentQuestion.options = newOptions;
        setQuestions(newQuestions);
    };
    const handleQuestionChange = (qIndex, value) => {
        const newQuestions = [...questions];
        newQuestions[qIndex].question_text = value;
        setQuestions(newQuestions);
    };
    const handleOptionChange = (qIndex, oIndex, value) => {
        const newQuestions = [...questions];
        newQuestions[qIndex].options[oIndex].option_text = value;
        setQuestions(newQuestions);
    };
    const handleCorrectOptionChange = (qIndex, oIndex) => {
        const newQuestions = [...questions];
        newQuestions[qIndex].options.forEach((opt, idx) => opt.is_correct = idx === oIndex);
        setQuestions(newQuestions);
    };
    const addQuestion = () => setQuestions([...questions, { question_text: '', numOptions: 4, options: Array(4).fill(null).map((_, i) => ({ option_text: '', is_correct: i === 0 })) }]);
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await createQuiz({ title, description, timer_minutes: timer, password, questions });
            addToast('Quiz created successfully!', 'success');
            if (onQuizCreated) {
                onQuizCreated();
            } else {
                navigate('/admin/dashboard');
            }
        } catch (error) {
            addToast('Failed to create quiz.', 'error');
        }
    };

    const baseInputClass = "w-full bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-300 dark:border-gray-600 rounded-md p-3 focus:ring-2 focus:outline-none";
    const defaultRing = "focus:ring-indigo-500";
    const correctRing = "focus:ring-green-500 border-green-500";

    return (
        <div className="max-w-4xl mx-auto text-left">
            <h2 className="text-3xl font-bold text-center mb-6">Create New Quiz</h2>
            <form onSubmit={handleSubmit} className="space-y-8">
                <div className="bg-gray-100 dark:bg-gray-700 p-6 rounded-lg space-y-4">
                    <h3 className="text-xl font-semibold border-b border-gray-300 dark:border-gray-600 pb-2">Quiz Details</h3>
                    <div>
                        <label className="block mb-1 font-semibold">Quiz Title</label>
                        <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required className={`${baseInputClass} ${defaultRing}`} />
                    </div>
                    <div>
                        <label className="block mb-1 font-semibold">Quiz Description</label>
                        <textarea value={description} onChange={(e) => setDescription(e.target.value)} className={`${baseInputClass} ${defaultRing}`} />
                    </div>
                    <div>
                        <label className="block mb-1 font-semibold">Time Limit (minutes)</label>
                        <input type="number" value={timer} onChange={(e) => setTimer(parseInt(e.target.value, 10))} placeholder="0 for no timer" className={`${baseInputClass} ${defaultRing}`} />
                    </div>
                    <div>
                        <label className="block mb-1 font-semibold">Quiz Password (optional)</label>
                        <div className="relative">
                            <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} className={`${baseInputClass} ${defaultRing}`} />
                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-300">
                                <EyeIcon closed={!showPassword} />
                            </button>
                        </div>
                    </div>
                </div>

                {questions.map((q, qIndex) => (
                    <div key={qIndex} className="bg-gray-100 dark:bg-gray-700 p-6 rounded-lg space-y-4">
                        <div className="flex justify-between items-center border-b border-gray-300 dark:border-gray-600 pb-2">
                            <h3 className="text-xl font-semibold">Question {qIndex + 1}</h3>
                            <div className="flex items-center gap-2">
                                <label className="text-sm">Options:</label>
                                <select value={q.numOptions} onChange={(e) => handleNumOptionsChange(qIndex, parseInt(e.target.value))} className="bg-gray-200 dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded-md p-1">
                                    <option value={3}>3</option>
                                    <option value={4}>4</option>
                                    <option value={5}>5</option>
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="block mb-1 font-semibold">Question Text</label>
                            <input type="text" value={q.question_text} onChange={(e) => handleQuestionChange(qIndex, e.target.value)} required className={`${baseInputClass} ${defaultRing}`} />
                        </div>
                        <div className="space-y-3 pt-2">
                            {q.options.map((o, oIndex) => (
                                <div key={oIndex} className="flex items-center gap-3">
                                    <input type="radio" name={`correct_option_${qIndex}`} checked={o.is_correct} onChange={() => handleCorrectOptionChange(qIndex, oIndex)} className="w-6 h-6 text-indigo-600 bg-gray-700 border-gray-600 focus:ring-indigo-500" />
                                    <input type="text" placeholder={`Option ${oIndex + 1}`} value={o.option_text} onChange={(e) => handleOptionChange(qIndex, oIndex, e.target.value)} required className={`flex-grow ${baseInputClass} ${o.is_correct ? correctRing : defaultRing}`} />
                                </div>
                            ))}
                        </div>
                    </div>
                ))}

                <div className="flex justify-between">
                    <button type="button" onClick={addQuestion} className="px-6 py-3 bg-gray-300 dark:bg-gray-600 text-gray-900 dark:text-white hover:bg-gray-400 dark:hover:bg-gray-500 rounded-md font-semibold">Add Question</button>
                    <button type="submit" className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md font-semibold">Create Quiz</button>
                </div>
            </form>
        </div>
    );
};

export default CreateQuizPage;