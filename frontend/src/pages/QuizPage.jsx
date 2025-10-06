import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import Countdown from 'react-countdown';
import { submitQuiz } from '../api/quizApi';
import { useToast } from '../context/ToastContext';

const CountdownRenderer = ({ minutes, seconds, completed }) => {
  if (completed) {
    return <span className="text-red-500">Time's up!</span>;
  } else {
    return (
      <span className={minutes < 1 ? 'text-red-400' : 'text-green-400'}>
        Time Left: {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
      </span>
    );
  }
};

const QuizPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { addToast } = useToast();

  const quizData = location.state;

  const [quiz, setQuiz] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [quizEndTime, setQuizEndTime] = useState(null);
  
  const countdownApi = useRef(null);

  // SIMPLIFIED: This useEffect now only sets up a new quiz.
  useEffect(() => {
    if (!quizData || !quizData.questions) {
      addToast('Please start the quiz from the dashboard.', 'error');
      navigate('/dashboard');
      return;
    }
    
    setQuiz({
        title: quizData.title,
        description: quizData.description,
        questions: quizData.questions
    });

    // Always start a fresh session: reset answers and index.
    setAnswers({});
    setCurrentQuestionIndex(0);

    // Always start a new timer if one is required.
    if (quizData.timer_minutes) {
      const endTime = Date.now() + quizData.timer_minutes * 60 * 1000;
      setQuizEndTime(endTime);
    }
  }, [id, navigate, addToast, quizData]);

  // This useEffect still saves progress during the current attempt (for refreshes)
  useEffect(() => {
    if (quiz) {
      const progress = { 
        savedAnswers: answers, 
        savedIndex: currentQuestionIndex,
        endTime: quizEndTime,
      };
      localStorage.setItem(`quiz_progress_${id}`, JSON.stringify(progress));
    }
  }, [answers, currentQuestionIndex, id, quiz, quizEndTime]);

  const handleOptionSelect = (questionId, optionId) => setAnswers({ ...answers, [questionId]: optionId });
  const handleNext = () => currentQuestionIndex < quiz.questions.length - 1 && setCurrentQuestionIndex(currentQuestionIndex + 1);
  const handlePrevious = () => currentQuestionIndex > 0 && setCurrentQuestionIndex(currentQuestionIndex - 1);
  
  const handleSubmit = async () => {
      try {
          countdownApi.current?.pause();
          const result = await submitQuiz(id, answers);
          localStorage.removeItem(`quiz_progress_${id}`);
          addToast('Quiz submitted successfully!', 'success');
          navigate('/results', { state: { result, quiz } });
      } catch (error) {
          addToast('Failed to submit quiz.', 'error');
          countdownApi.current?.start();
      }
  };

  if (!quiz) return <p className="text-center">Loading quiz...</p>;

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const selectedOption = answers[currentQuestion.question_id];

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-3xl font-bold">{quiz.title}</h2>
        {quizEndTime && (
          <div className="text-xl font-semibold bg-gray-700 px-4 py-2 rounded-lg">
            <Countdown ref={countdownApi} date={quizEndTime} onComplete={handleSubmit} renderer={CountdownRenderer} />
          </div>
        )}
      </div>
      <p className="text-gray-400 mt-2 mb-6">{quiz.description}</p>
      
      <div className="bg-gray-700 p-6 rounded-lg">
        <h3 className="text-xl font-semibold">Question {currentQuestionIndex + 1}/{quiz.questions.length}</h3>
        <p className="mt-4 text-lg text-gray-200">{currentQuestion.question_text}</p>
        <div className="mt-6 space-y-4">
          {currentQuestion.options.map((option, index) => {
            const isSelected = selectedOption === option.option_id;
            return (
              <div
                key={option.option_id}
                onClick={() => handleOptionSelect(currentQuestion.question_id, option.option_id)}
                className={`flex items-center w-full text-left p-4 rounded-lg transition-all border-2 cursor-pointer
                  ${isSelected ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-gray-600 border-gray-500 hover:bg-gray-500'}`}
              >
                <span className="font-bold mr-4 text-lg">{String.fromCharCode(65 + index)}.</span>
                <span>{option.option_text}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex justify-between mt-8">
        <button onClick={handlePrevious} disabled={currentQuestionIndex === 0} className="px-6 py-2 bg-gray-600 hover:bg-gray-500 rounded-md disabled:opacity-50 disabled:cursor-not-allowed">
          Previous
        </button>
        {currentQuestionIndex === quiz.questions.length - 1 ? (
          <button onClick={handleSubmit} className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md">
            Submit
          </button>
        ) : (
          <button onClick={handleNext} className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md">
            Next
          </button>
        )}
      </div>
    </div>
  );
};

export default QuizPage;