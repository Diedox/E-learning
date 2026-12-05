import { createBrowserRouter } from "react-router-dom";
import ProtectedRoute from "../components/auth/ProtectedRoute.jsx";
import PublicOnlyRoute from "../components/auth/PublicOnlyRoute.jsx";
import PublicLayout from "../layouts/PublicLayout.jsx";
import StudentLayout from "../layouts/StudentLayout.jsx";
import TeacherLayout from "../layouts/TeacherLayout.jsx";
import RoutePlaceholder from "../pages/RoutePlaceholder.jsx";
import AuthCallbackPage from "../pages/auth/AuthCallbackPage.jsx";
import LoginPage from "../pages/auth/LoginPage.jsx";
import ResetPasswordPage from "../pages/auth/ResetPasswordPage.jsx";
import LandingPage from "../pages/public/LandingPage.jsx";
import LessonPage from "../pages/student/LessonPage.jsx";
import QuizResultsPage from "../pages/student/QuizResultsPage.jsx";
import StudentDashboardPage from "../pages/student/StudentDashboardPage.jsx";
import LessonEditorPage from "../pages/teacher/LessonEditorPage.jsx";
import QuestionsPage from "../pages/teacher/QuestionsPage.jsx";
import TeacherDashboardPage from "../pages/teacher/TeacherDashboardPage.jsx";
import TeacherProgressPage from "../pages/teacher/TeacherProgressPage.jsx";

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { path: "/", element: <LandingPage /> },
    ],
  },
  {
    element: <PublicOnlyRoute />,
    children: [
      { path: "/login", element: <LoginPage /> },
    ],
  },
  {
    path: "/auth/callback",
    element: <AuthCallbackPage />,
  },
  {
    path: "/reset-password",
    element: <ResetPasswordPage />,
  },
  {
    element: <ProtectedRoute allowedRoles={["student"]} />,
    children: [
      {
        element: <StudentLayout />,
        children: [
          { path: "/student/dashboard", element: <StudentDashboardPage /> },
          { path: "/student/lesson", element: <LessonPage /> },
          { path: "/student/results", element: <QuizResultsPage /> },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute allowedRoles={["teacher"]} />,
    children: [
      {
        element: <TeacherLayout />,
        children: [
          {
            path: "/teacher/dashboard",
            element: <TeacherDashboardPage />,
          },
          {
            path: "/teacher/lessons/new",
            element: <LessonEditorPage />,
          },
          {
            path: "/teacher/questions",
            element: <QuestionsPage />,
          },
          {
            path: "/teacher/progress",
            element: <TeacherProgressPage />,
          },
        ],
      },
    ],
  },
  {
    path: "*",
    element: <RoutePlaceholder title="Página no encontrada" description="La ruta solicitada no existe." />,
  },
]);