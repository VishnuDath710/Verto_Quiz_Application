import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import ThemeSwitcher from '../common/ThemeSwitcher'; // NEW: Import the switcher

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();

  // MODIFIED: Classes updated for light and dark modes
  const baseLinkClass = "px-3 py-2 rounded-md text-sm font-medium transition-colors text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700";
  const activeLinkClass = "bg-gray-200 dark:bg-gray-900 text-gray-900 dark:text-white";

  return (
    // MODIFIED: Navbar colors are now theme-aware
    <nav className="bg-white dark:bg-gray-800 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex-shrink-0">
            <NavLink to={isAuthenticated ? (user.role === 'admin' ? '/admin/dashboard' : '/dashboard') : '/'} className="text-gray-900 dark:text-white text-xl font-bold">
              QuizApp
            </NavLink>
          </div>
          <div className="flex items-center space-x-4">
            {!isAuthenticated ? (
              <>
                <NavLink to="/login" className={({isActive}) => isActive ? `${baseLinkClass} ${activeLinkClass}` : baseLinkClass}>Login</NavLink>
                <NavLink to="/register" className={({isActive}) => isActive ? `${baseLinkClass} ${activeLinkClass}` : baseLinkClass}>Register</NavLink>
              </>
            ) : (
              <>
                <span className="text-gray-600 dark:text-gray-300 hidden sm:block">Welcome, {user.username}!</span>
              
                <button 
                  onClick={logout} 
                  className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-md text-sm font-medium transition-colors">
                  Logout
                </button>
              </>
            )}
            {/* NEW: Placed the theme switcher here */}
            <ThemeSwitcher />
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;