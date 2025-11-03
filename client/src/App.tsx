import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/Landing";
import Login from "@/pages/Login";
import StudentDashboard from "@/pages/StudentDashboard";
import TeacherDashboard from "@/pages/TeacherDashboard";
import CommunityForum from "@/pages/CommunityForum";
import Quizzes from "@/pages/Quizzes";
import QuizDetail from "@/pages/QuizDetail";
import QuizAttempt from "@/pages/QuizAttempt";
import QuizReview from "@/pages/QuizReview";
import Profile from "@/pages/Profile";
import Settings from "@/pages/Settings";
import AdminDashboard from "@/pages/AdminDashboard";
import Analytics from "@/pages/Analytics";
import Resources from "@/pages/Resources";
import Notifications from "@/pages/Notifications";
import Subscription from "@/pages/Subscription";
import SubscriptionSuccess from "@/pages/SubscriptionSuccess";
import SubscriptionCancel from "@/pages/SubscriptionCancel";
import Grades from "@/pages/Grades";
import AITools from "@/pages/AITools";
import AIQuizGenerator from "@/pages/AIQuizGenerator";
import AISummarizer from "@/pages/AISummarizer";
import AIStudyPlanner from "@/pages/AIStudyPlanner";
import AIChatbot from "@/pages/AIChatbot";
import AIResearchAssistant from "@/pages/AIResearchAssistant";
import Assessments from "@/pages/Assessments";
import Messages from "@/pages/Messages";
import QuizCreate from "@/pages/QuizCreate";
import QuizSubmissions from "@/pages/QuizSubmissions";
import GradeBook from "@/pages/GradeBook";
import ClassManagement from "@/pages/ClassManagement";
import ClassDetail from "@/pages/ClassDetail";
import Announcements from "@/pages/Announcements";
import ResourceUpload from "@/pages/ResourceUpload";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Login} />
      <Route path="/dashboard/student">
        <ProtectedRoute allowedRoles={['student']}>
          <StudentDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard/teacher">
        <ProtectedRoute allowedRoles={['teacher', 'admin']}>
          <TeacherDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/quizzes">
        <ProtectedRoute>
          <Quizzes />
        </ProtectedRoute>
      </Route>
      <Route path="/quizzes/create">
        <ProtectedRoute allowedRoles={['teacher', 'admin']}>
          <QuizCreate />
        </ProtectedRoute>
      </Route>
      <Route path="/quizzes/:id/submissions">
        <ProtectedRoute allowedRoles={['teacher', 'admin']}>
          <QuizSubmissions />
        </ProtectedRoute>
      </Route>
      <Route path="/quizzes/:id/attempt">
        <ProtectedRoute>
          <QuizAttempt />
        </ProtectedRoute>
      </Route>
      <Route path="/quizzes/:id/review">
        <ProtectedRoute>
          <QuizReview />
        </ProtectedRoute>
      </Route>
      <Route path="/quizzes/:id">
        <ProtectedRoute>
          <QuizDetail />
        </ProtectedRoute>
      </Route>
      <Route path="/community">
        <ProtectedRoute>
          <CommunityForum />
        </ProtectedRoute>
      </Route>
      <Route path="/profile">
        <ProtectedRoute>
          <Profile />
        </ProtectedRoute>
      </Route>
      <Route path="/settings">
        <ProtectedRoute>
          <Settings />
        </ProtectedRoute>
      </Route>
      <Route path="/dashboard/admin">
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/analytics">
        <ProtectedRoute>
          <Analytics />
        </ProtectedRoute>
      </Route>
      <Route path="/resources">
        <ProtectedRoute>
          <Resources />
        </ProtectedRoute>
      </Route>
      <Route path="/notifications">
        <ProtectedRoute>
          <Notifications />
        </ProtectedRoute>
      </Route>
      <Route path="/subscription">
        <ProtectedRoute>
          <Subscription />
        </ProtectedRoute>
      </Route>
      <Route path="/subscription/success">
        <ProtectedRoute>
          <SubscriptionSuccess />
        </ProtectedRoute>
      </Route>
      <Route path="/subscription/cancel">
        <ProtectedRoute>
          <SubscriptionCancel />
        </ProtectedRoute>
      </Route>
      <Route path="/grades">
        <ProtectedRoute>
          <Grades />
        </ProtectedRoute>
      </Route>
      <Route path="/ai-tools">
        <ProtectedRoute>
          <AITools />
        </ProtectedRoute>
      </Route>
      <Route path="/ai-tools/quiz-generator">
        <ProtectedRoute>
          <AIQuizGenerator />
        </ProtectedRoute>
      </Route>
      <Route path="/ai-tools/summarizer">
        <ProtectedRoute>
          <AISummarizer />
        </ProtectedRoute>
      </Route>
      <Route path="/ai-tools/study-planner">
        <ProtectedRoute>
          <AIStudyPlanner />
        </ProtectedRoute>
      </Route>
      <Route path="/ai-tools/chatbot">
        <ProtectedRoute>
          <AIChatbot />
        </ProtectedRoute>
      </Route>
      <Route path="/ai-tools/research-assistant">
        <ProtectedRoute>
          <AIResearchAssistant />
        </ProtectedRoute>
      </Route>
      <Route path="/assessments">
        <ProtectedRoute>
          <Assessments />
        </ProtectedRoute>
      </Route>
      <Route path="/messages">
        <ProtectedRoute>
          <Messages />
        </ProtectedRoute>
      </Route>
      <Route path="/gradebook">
        <ProtectedRoute allowedRoles={['teacher', 'admin']}>
          <GradeBook />
        </ProtectedRoute>
      </Route>
      <Route path="/classes">
        <ProtectedRoute allowedRoles={['teacher', 'admin']}>
          <ClassManagement />
        </ProtectedRoute>
      </Route>
      <Route path="/classes/:id">
        <ProtectedRoute allowedRoles={['teacher', 'admin']}>
          <ClassDetail />
        </ProtectedRoute>
      </Route>
      <Route path="/announcements">
        <ProtectedRoute allowedRoles={['teacher', 'admin']}>
          <Announcements />
        </ProtectedRoute>
      </Route>
      <Route path="/resources/upload">
        <ProtectedRoute allowedRoles={['teacher', 'admin']}>
          <ResourceUpload />
        </ProtectedRoute>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <TooltipProvider>
              <Toaster />
              <Router />
            </TooltipProvider>
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
