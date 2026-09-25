import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Courses from './pages/Courses';
import CourseDetail from './pages/CourseDetail';
import Support from './pages/Support';
import Login from './pages/Login';
import Payment from './pages/Payment';
import VideoPlayer from './pages/VideoPlayer';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import AdminPanel from './pages/Admin';
import QuizPlayer from './pages/QuizPlayer';
import ExercisePlayer from './pages/ExercisePlayer';
import StudentWork from './pages/StudentWork';
import Store from './pages/Store';
import Resources from './pages/Resources';
import Community from './pages/Community';
import TermsAndConditions from './pages/TermsAndConditions';
import PrivacyPolicy from './pages/PrivacyPolicy';
import CompleteOrder from './pages/CompleteOrder';
import Plans from './pages/Plans';
import ScrollToTop from './components/ScrollToTop';
import SEOHead from './components/SEOHead';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { RegionProvider } from './context/RegionContext';
import { ToastProvider } from './context/ToastContext';
import { SettingsProvider } from './context/SettingsContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { useEffect } from 'react';
import { runOneTimeMigration } from './firebase';
import ErrorBoundary from './components/ErrorBoundary';
import ContinueWatchingWidget from './components/ContinueWatchingWidget';
import { motion, AnimatePresence } from 'motion/react';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen bg-[#0b0514] flex items-center justify-center text-white">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, userProfile, loading } = useAuth();
  if (loading) return <div className="min-h-screen bg-[#0b0514] flex items-center justify-center text-white">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (!userProfile || userProfile.role !== 'admin') return <Navigate to="/" replace />;
  return <>{children}</>;
}

function AnimatedRoutes() {
  const location = useLocation();
  
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        transition={{ duration: 0.35, ease: [0.21, 1.02, 0.43, 1.01] }}
        className="w-full"
      >
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/community" element={<Community />} />
          <Route path="/plans" element={<Plans />} />
          <Route path="/store" element={<Store />} />
          <Route path="/resources" element={<Resources />} />
          <Route path="/student-work" element={<StudentWork />} />
          <Route path="/courses/:id" element={<CourseDetail />} />
          <Route path="/about" element={<Navigate to="/#about" replace />} />
          <Route path="/contact" element={<Support />} />
          <Route path="/support" element={<Support />} />
          <Route path="/login" element={<Login />} />
          <Route path="/payment" element={<Payment />} />
          <Route path="/courses/:id/video/:chapter/:type" element={<VideoPlayer />} />
          <Route path="/courses/:id/quiz/:sessionId" element={<QuizPlayer />} />
          <Route path="/courses/:id/exercise/:chapterId" element={<ProtectedRoute><ExercisePlayer /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/profile/:userId" element={<Profile />} />
          <Route path="/u/:username" element={<Profile />} />
          <Route path="/admin" element={<AdminRoute><AdminPanel /></AdminRoute>} />
          <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/complete-order" element={<CompleteOrder />} />
          {/* Catch-all route to redirect back to home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

function MainLayout() {
  const { theme } = useTheme();

  return (
    <Router>
      <ScrollToTop />
      <SEOHead />
      <div 
        className={`min-h-screen relative selection:bg-purple-500/30 selection:text-purple-200 transition-colors duration-300 ${
          theme === 'dark' ? 'text-[#fbfaff]' : 'text-[#1a0b2e]'
        }`}
      >
        {/* Global Screen Canvas: Proper Purplish Ambiance */}
        <div 
          className="fixed inset-0 pointer-events-none overflow-hidden z-0 transition-colors duration-500"
          style={{ 
            backgroundColor: theme === 'dark' ? '#0b0514' : '#f7f4fb',
            backgroundImage: theme === 'dark'
              ? 'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(147, 51, 234, 0.15), transparent 70%), radial-gradient(circle at 100% 70%, rgba(120, 30, 200, 0.08), transparent 45%)'
              : 'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(192, 132, 252, 0.14), transparent 70%), radial-gradient(circle at 100% 70%, rgba(168, 85, 247, 0.06), transparent 50%)'
          }}
        />

        <div className="relative z-10">
          <Navbar />
          <main>
            <ErrorBoundary>
              <AnimatedRoutes />
            </ErrorBoundary>
          </main>
          <Footer />
          <ContinueWatchingWidget />
        </div>
      </div>
    </Router>
  );
}

function App() {
  useEffect(() => {
    runOneTimeMigration();
  }, []);

  return (
    <ThemeProvider>
      <LanguageProvider>
        <RegionProvider>
          <ToastProvider>
            <SettingsProvider>
              <AuthProvider>
                <MainLayout />
              </AuthProvider>
            </SettingsProvider>
          </ToastProvider>
        </RegionProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
