import { Link } from 'react-router-dom';

const HomePage = () => {
  return (
    <div className="text-center">
      <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl md:text-6xl">Welcome to the Ultimate Quiz Platform!</h1>
      <p className="mt-3 max-w-md mx-auto text-base text-gray-400 sm:text-lg md:mt-5 md:text-xl md:max-w-3xl">
        Test your knowledge, challenge yourself, and see where you stand.
      </p>
      <div className="mt-5 max-w-md mx-auto sm:flex sm:justify-center md:mt-8 space-x-4">
        <Link to="/login">
          <button className="w-full sm:w-auto px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700">
            Login
          </button>
        </Link>
        <Link to="/register">
          <button className="mt-3 sm:mt-0 w-full sm:w-auto px-8 py-3 border border-transparent text-base font-medium rounded-md text-indigo-600 bg-indigo-100 hover:bg-indigo-200">
            Register
          </button>
        </Link>
      </div>
    </div>
  );
};

export default HomePage;