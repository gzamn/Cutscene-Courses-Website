import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Courses from './pages/Courses';
import CourseDetail from './pages/CourseDetail';
import Support from './pages/Support';
import Login from './pages/Login';
import Payment from './pages/Payment';
import PaymentStatus from './pages/PaymentStatus';
import PaymentSuccess from './pages/PaymentSuccess';
import PaymentCancel from './pages/PaymentCancel';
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
import { MentorsProvider } from './context/MentorsContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { useEffect } from 'react';
import { runOneTimeMigration } from './firebase';
import ErrorBoundary from './components/ErrorBoundary';
import ContinueWatchingWidget from './components/ContinueWatchingWidget';
import { motion, AnimatePresence } from 'motion/react';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen bg-[var(--bg-canvas)] flex items-center justify-center text-[var(--text-secondary)] text-sm">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, userProfile, loading } = useAuth();
  if (loading) return <div className="min-h-screen bg-[var(--bg-canvas)] flex items-center justify-center text-[var(--text-secondary)] text-sm">Loading...</div>;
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
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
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
          <Route path="/payment/success" element={<PaymentSuccess />} />
          <Route path="/payment/cancel" element={<PaymentCancel />} />
          <Route path="/payment/status" element={<PaymentStatus />} />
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
  useTheme();

  return (
    <Router>
      <ScrollToTop />
      <SEOHead />
      <div className="min-h-screen relative bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors duration-200 flex flex-col">
        <div className="relative z-10 flex flex-col min-h-screen">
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
              <MentorsProvider>
                <AuthProvider>
                  <MainLayout />
                </AuthProvider>
              </MentorsProvider>
            </SettingsProvider>
          </ToastProvider>
        </RegionProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
