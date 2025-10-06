import { useTheme } from '../../context/ThemeContext';

// REMOVED: No longer need to import from heroicons

const ThemeSwitcher = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      // MODIFIED: Adjusted padding and hover colors for light/dark modes
      className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
    >
      {/* NEW: Replaced icons with styled emoji spans */}
      {theme === 'light' ? (
        <span className="text-xl" role="img" aria-label="moon">🌙</span>
      ) : (
        <span className="text-xl" role="img" aria-label="sun">☀️</span>
      )}
    </button>
  );
};

export default ThemeSwitcher;
