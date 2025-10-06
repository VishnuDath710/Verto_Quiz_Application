import { Routes, Route } from 'react-router-dom';
import HomePage from '../pages/HomePage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import DashboardPage from '../pages/DashboardPage';
import QuizPage from '../pages/QuizPage';
import ResultsPage from '../pages/ResultsPage';
import AdminDashboard from '../pages/admin/AdminDashboard';
import CreateQuizPage from '../pages/admin/CreateQuizPage';
import ProtectedRoute from './ProtectedRoute';
import SubmissionDetailsPage from '../pages/SubmissionDetailsPage';
import AdminQuizDetailsPage from '../pages/admin/AdminQuizDetailsPage';

const AppRouter = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Student Routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/quiz/:id" element={<QuizPage />} />
        <Route path="/results" element={<ResultsPage />} />
        <Route path="/attempt/:submission_id" element={<SubmissionDetailsPage />} />
      </Route>

      {/* Admin Routes */}
      <Route element={<ProtectedRoute role="admin" />}>
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/quiz/details/:quiz_id" element={<AdminQuizDetailsPage />} />
      </Route>
      
    </Routes>
  );
};

export default AppRouter;