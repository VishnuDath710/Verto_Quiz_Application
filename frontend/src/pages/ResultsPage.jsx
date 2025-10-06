import { useLocation, Link, Navigate } from 'react-router-dom';

const ResultsPage = () => {
  const location = useLocation();
  const { result, quiz } = location.state || {};

  if (!result || !quiz) {
    return <Navigate to="/dashboard" replace />;
  }

  const { score, total_questions, results: detailedResults } = result;

  return (
    <div>
      <h2 className="text-3xl font-bold mb-4 text-center">Quiz Results for: {quiz.title}</h2>
      <div className="text-center bg-gray-700 p-8 rounded-lg mb-8">
        <p className="text-xl text-gray-300">You scored</p>
        <p className="text-6xl font-extrabold text-white my-2">{score} / {total_questions}</p>
      </div>

      <div className="space-y-6">
        {quiz.questions.map((question, index) => {
          const resultInfo = detailedResults[question.question_id];
          
          return (
            <div key={question.question_id} className={`p-4 rounded-lg ${resultInfo.is_correct ? 'bg-green-900 bg-opacity-30' : 'bg-red-900 bg-opacity-30'}`}>
              <h3 className="font-semibold text-lg">{index + 1}. {question.question_text}</h3>
              <div className="mt-3 space-y-2">
                {/* MODIFIED: Added 'index' to the map function below */}
                {question.options.map((option, optionIndex) => {
                  const isUserAnswer = option.option_id === resultInfo.user_answer;
                  const isCorrectAnswer = option.option_id === resultInfo.correct_answer;
                  
                  let styles = 'border-gray-600';
                  if (isCorrectAnswer) styles = 'border-green-500 bg-green-500 bg-opacity-20';
                  if (isUserAnswer && !isCorrectAnswer) styles = 'border-red-500 bg-red-500 bg-opacity-20';
                  
                  return (
                    // MODIFIED: Added flex and the letter label span
                    <div key={option.option_id} className={`flex items-center p-3 border rounded-md ${styles}`}>
                      <span className="font-bold mr-3 text-lg">{String.fromCharCode(65 + optionIndex)}.</span>
                      <div>
                        {isUserAnswer && <span className="font-semibold">Your Answer: </span>}
                        {isCorrectAnswer && !isUserAnswer && <span className="font-semibold">Correct Answer: </span>}
                        {option.option_text}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <div className="text-center mt-8">
          <Link to="/dashboard">
              <button className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-md">Back to Dashboard</button>
          </Link>
      </div>
    </div>
  );
};

export default ResultsPage;