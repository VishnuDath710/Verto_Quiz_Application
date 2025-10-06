// src/App.jsx

import AppRouter from './routes/AppRouter';
import Navbar from './components/layout/Navbar';

function App() {
  return (
    // MODIFIED: These classes handle the page's base colors for light and dark modes
    <div className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white min-h-screen transition-colors duration-300">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* MODIFIED: This container's colors also change with the theme */}
        <div className="bg-gray-100 dark:bg-gray-800 p-6 sm:p-8 rounded-xl shadow-lg dark:shadow-2xl transition-colors duration-300">
          <AppRouter />
        </div>
      </main>
    </div>
  );
}

export default App;