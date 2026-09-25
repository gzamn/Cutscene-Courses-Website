import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import { 
  PlayCircle, 
  CheckCircle2, 
  Clock, 
  Trophy, 
  Sparkles, 
  Lock, 
  Share2, 
  Award, 
  BookOpen, 
  ChevronRight, 
  GraduationCap, 
  Flame, 
  Check, 
  ArrowUpRight,
  Filter,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export interface CourseProgressTrackerProps {
  enrollments: any[];
  progress: any[];
  courses: any[];
  chaptersCountMap: { [courseId: string]: number };
  certificates?: any[];
  quizzes?: any[];
  quizAttempts?: any[];
  onShareProgress?: (courseName: string, progressPercent: number) => void;
  onViewCertificate?: (certificate: any) => void;
  streak?: number;
}

// Fallback session curriculum titles for Video Editing Course
const VIDEO_EDITING_SESSION_TITLES: { [key: number]: string } = {
  1: "Workspace Setup & Premiere Pro Essentials",
  2: "Pacing, Rhythm & The Art of the Cut",
  3: "Sound Design, SFX & Audio Balancing",
  4: "Motion Graphics, Keyframes & Kinetic Text",
  5: "Color Correction, Exposure & Lumetri Scopes",
  6: "Cinematic Color Grading & LUT Styling",
  7: "Speed Ramping, Optical Flow & Transitions",
  8: "Multi-Cam Editing & Client Workflow Hacks",
  9: "Master Exporting, Bitrates & Final Delivery"
};

export default function CourseProgressTracker({
  enrollments = [],
  progress = [],
  courses = [],
  chaptersCountMap = {},
  certificates = [],
  quizzes = [],
  quizAttempts = [],
  onShareProgress,
  onViewCertificate,
  streak = 0
}: CourseProgressTrackerProps) {
  const { language, t } = useLanguage();
  const [filter, setFilter] = useState<'all' | 'in_progress' | 'completed'>('all');
  const [hoveredSession, setHoveredSession] = useState<{ courseId: string; sessionNum: number } | null>(null);

  // Filter valid course enrollments (exclude pure software/plan bundles)
  const validEnrollments = useMemo(() => {
    return (enrollments || []).filter(e => 
      e && 
      e.format !== 'plan' && 
      (e.receiptUrl || e.paid || e.status === 'approved' || e.status === 'pending_verification')
    );
  }, [enrollments]);

  // Map each enrollment to a rich course progress entity
  const courseTrackers = useMemo(() => {
    return validEnrollments.map(enrollment => {
      const course = (courses || []).find(c => c && c.id === enrollment.courseId);
      if (!course) return null;

      const courseId = course.id;
      const isVideoEditing = courseId === '1' || 
        (course.title || '').toLowerCase().includes('video editing') ||
        (course.title || '').toLowerCase().includes('مونتاج');

      const isLocked = !enrollment.paid || enrollment.status === 'pending_verification';

      // Total session count
      let totalSessions = 9;
      if (isVideoEditing) {
        totalSessions = 9;
      } else {
        totalSessions = chaptersCountMap[courseId] || (course.chapters?.length) || (courseId === '2' ? 18 : courseId === '3' ? 24 : 10);
      }

      // Course specific progress items
      const courseProgress = (progress || []).filter(p => p && p.courseId === courseId && p.completed);

      // Session completion calculation
      const completedSessionNums = new Set<number>();
      courseProgress.forEach(p => {
        if (isVideoEditing) {
          if (p.type === 'session' && p.chapter) {
            completedSessionNums.add(Number(p.chapter));
          }
        } else {
          if (p.chapter) {
            completedSessionNums.add(Number(p.chapter));
          }
        }
      });

      const completedCount = isLocked ? 0 : completedSessionNums.size;
      const progressPercent = totalSessions > 0 ? Math.min(100, Math.round((completedCount / totalSessions) * 100)) : 0;

      // Determine next session to resume
      let nextSession = 1;
      for (let s = 1; s <= totalSessions; s++) {
        if (!completedSessionNums.has(s)) {
          nextSession = s;
          break;
        }
      }
      if (completedCount === totalSessions) {
        nextSession = totalSessions;
      }

      const continueUrl = isVideoEditing 
        ? `/courses/${courseId}/video/${nextSession}/session`
        : `/courses/${courseId}/video/${nextSession}/session`;

      // Session titles lookup
      const sessionList = Array.from({ length: totalSessions }).map((_, i) => {
        const sessionNum = i + 1;
        const isDone = completedSessionNums.has(sessionNum);
        const isNext = !isDone && sessionNum === nextSession;

        let title = `Session ${sessionNum}`;
        if (isVideoEditing && VIDEO_EDITING_SESSION_TITLES[sessionNum]) {
          title = VIDEO_EDITING_SESSION_TITLES[sessionNum];
        } else if (course.chapters && course.chapters[i]) {
          const ch = course.chapters[i];
          title = ch.session_name_1 || ch.session_name || ch.title || (ch.sessions?.[0]?.name) || `Session ${sessionNum}`;
        }

        return {
          sessionNum,
          title,
          isDone,
          isNext,
          url: `/courses/${courseId}/video/${sessionNum}/session`
        };
      });

      // Quizzes stats for this course
      const courseQuizzes = (quizzes || []).filter(q => {
        if (!q) return false;
        if (courseId === '1') {
          return q.status === 'published' && q.sessionId >= 1 && q.sessionId <= 9;
        }
        return q.courseId === courseId && q.status === 'published';
      });

      const passedQuizzesCount = courseQuizzes.filter(q => 
        (quizAttempts || []).some(attempt => attempt && attempt.quizId === q.id && attempt.passed)
      ).length;

      const allQuizzesPassed = courseQuizzes.length > 0 ? passedQuizzesCount === courseQuizzes.length : true;

      // Certificate eligibility
      const hasCertificate = (certificates || []).some(c => c && c.courseId === courseId);
      const isEligibleForCert = progressPercent === 100 && allQuizzesPassed;

      // Status classification
      let statusKey: 'completed' | 'in_progress' | 'not_started' | 'locked' = 'not_started';
      if (isLocked) {
        statusKey = 'locked';
      } else if (progressPercent === 100) {
        statusKey = 'completed';
      } else if (progressPercent > 0) {
        statusKey = 'in_progress';
      }

      return {
        enrollmentId: enrollment.id,
        courseId,
        course,
        isLocked,
        isVideoEditing,
        totalSessions,
        completedCount,
        progressPercent,
        nextSession,
        continueUrl,
        sessionList,
        courseQuizzesCount: courseQuizzes.length,
        passedQuizzesCount,
        allQuizzesPassed,
        hasCertificate,
        isEligibleForCert,
        statusKey
      };
    }).filter(Boolean);
  }, [validEnrollments, courses, progress, chaptersCountMap, quizzes, quizAttempts, certificates]);

  // Aggregate metrics
  const stats = useMemo(() => {
    const total = courseTrackers.length;
    if (total === 0) {
      return { total: 0, completed: 0, inProgress: 0, averagePercent: 0, totalLessonsCompleted: 0, totalLessonsPossible: 0 };
    }

    const completed = courseTrackers.filter(c => c?.statusKey === 'completed').length;
    const inProgress = courseTrackers.filter(c => c?.statusKey === 'in_progress').length;
    const totalLessonsCompleted = courseTrackers.reduce((acc, c) => acc + (c?.completedCount || 0), 0);
    const totalLessonsPossible = courseTrackers.reduce((acc, c) => acc + (c?.totalSessions || 0), 0);
    const sumPercent = courseTrackers.reduce((acc, c) => acc + (c?.progressPercent || 0), 0);
    const averagePercent = Math.round(sumPercent / total);

    return {
      total,
      completed,
      inProgress,
      averagePercent,
      totalLessonsCompleted,
      totalLessonsPossible
    };
  }, [courseTrackers]);

  // Filtered list
  const filteredTrackers = useMemo(() => {
    if (filter === 'completed') {
      return courseTrackers.filter(c => c?.statusKey === 'completed');
    }
    if (filter === 'in_progress') {
      return courseTrackers.filter(c => c?.statusKey === 'in_progress' || c?.statusKey === 'not_started');
    }
    return courseTrackers;
  }, [courseTrackers, filter]);

  // Empty state if student has no enrollments
  if (courseTrackers.length === 0) {
    return (
      <section className="bg-zinc-950/70 border border-purple-900/20 rounded-3xl p-8 sm:p-12 text-center space-y-5 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/5 rounded-full blur-3xl pointer-events-none" />
        <div className="w-16 h-16 bg-purple-500/10 border border-purple-500/20 rounded-2xl flex items-center justify-center mx-auto text-purple-400">
          <BookOpen className="w-8 h-8" />
        </div>
        <div className="max-w-md mx-auto space-y-2">
          <h2 className="text-2xl font-bold text-white tracking-tight">
            {language === 'ar' ? 'متتبع تقدم الدورات التدريبية' : language === 'fr' ? 'Suivi de Progression des Cours' : 'Enrolled Course Progress Tracker'}
          </h2>
          <p className="text-gray-400 text-xs leading-relaxed">
            {language === 'ar' 
              ? 'لم تقم بالتسجيل في أي دورة تدريبية بعد. ابدأ رحلتك التعليمية وتتبع كل حصة وتطبيق في لوحة التحكم.'
              : language === 'fr'
              ? "Vous n'êtes inscrit à aucun cours pour le moment. Rejoignez l'académie pour débloquer votre suivi de progression en temps réel."
              : 'You have not enrolled in any academy courses yet. Enroll now to unlock your interactive session milestone tracker, study streak, and certificate path.'}
          </p>
        </div>
        <div className="pt-2">
          <Link
            to="/courses"
            className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 shadow-lg shadow-purple-900/30 hover:scale-105"
          >
            <PlayCircle className="w-4 h-4" />
            <span>{language === 'ar' ? 'استكشف الدورات' : language === 'fr' ? 'Découvrir les cours' : 'Explore Academy Courses'}</span>
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      {/* Executive Progress Header & Aggregate Stats Banner */}
      <div className="bg-zinc-950/80 border border-purple-900/25 rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden backdrop-blur-md">
        <div className="absolute top-0 right-0 w-80 h-80 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-purple-900/15">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 bg-purple-500/10 border border-purple-500/20 rounded-xl text-purple-400">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-2xl font-black text-white tracking-tight">
                    {language === 'ar' ? 'متتبع التقدم الأكاديمي' : language === 'fr' ? 'Suivi Visuel de Progression' : 'Visual Course Progress Tracker'}
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-purple-500/15 border border-purple-500/30 text-purple-300">
                    Live Sync
                  </span>
                </div>
                <p className="text-xs text-gray-400 mt-0.5">
                  {language === 'ar' 
                    ? 'مراقبة إكمال الحصص التعليمية، الاختبارات والشهادات لكل دورة تدريبية' 
                    : language === 'fr'
                    ? 'Statut en temps réel de vos leçons, quiz et diplômes par formation'
                    : 'Real-time curriculum milestone tracking across each enrolled academy program'}
                </p>
              </div>
            </div>
          </div>

          {/* Quick Aggregate Stats Grid */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Average Completion Gauge */}
            <div className="flex items-center gap-3.5 bg-black/40 border border-purple-900/20 px-4 py-2.5 rounded-2xl">
              <div className="relative w-12 h-12 flex-shrink-0">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-zinc-800"
                    strokeWidth="3.5"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-purple-500 transition-all duration-1000 ease-out"
                    strokeDasharray={`${stats.averagePercent}, 100`}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-[11px] font-black text-white">{stats.averagePercent}%</span>
                </div>
              </div>
              <div>
                <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                  {language === 'ar' ? 'المعدل الكلي' : language === 'fr' ? 'Moyenne' : 'Overall Mastery'}
                </div>
                <div className="text-xs font-semibold text-purple-300">
                  {stats.totalLessonsCompleted} / {stats.totalLessonsPossible} {language === 'ar' ? 'حصص مكتملة' : 'sessions'}
                </div>
              </div>
            </div>

            {/* Courses count badge */}
            <div className="bg-black/40 border border-purple-900/20 px-4 py-3 rounded-2xl flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400">
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                  {language === 'ar' ? 'الدورات' : 'Courses'}
                </div>
                <div className="text-sm font-black text-white">
                  {stats.total} <span className="text-[11px] font-normal text-gray-500">({stats.completed} {language === 'ar' ? 'مكتمل' : 'done'})</span>
                </div>
              </div>
            </div>

            {/* Streak if available */}
            {streak > 0 && (
              <div className="bg-orange-950/20 border border-orange-500/25 px-4 py-3 rounded-2xl flex items-center gap-2.5">
                <Flame className="w-5 h-5 text-orange-400 animate-pulse" />
                <div>
                  <div className="text-[10px] text-orange-400/80 font-bold uppercase tracking-wider">Streak</div>
                  <div className="text-sm font-black text-orange-300">{streak} {streak === 1 ? 'Day' : 'Days'}</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500 font-bold uppercase tracking-wider flex items-center gap-1.5 mr-1">
              <Filter className="w-3.5 h-3.5" />
              {language === 'ar' ? 'تصفية:' : 'Filter:'}
            </span>
            <button
              onClick={() => setFilter('all')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                filter === 'all'
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-900/30'
                  : 'bg-black/30 text-gray-400 hover:text-white border border-purple-900/15'
              }`}
            >
              {language === 'ar' ? 'الكل' : 'All'} ({courseTrackers.length})
            </button>
            <button
              onClick={() => setFilter('in_progress')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                filter === 'in_progress'
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-900/30'
                  : 'bg-black/30 text-gray-400 hover:text-white border border-purple-900/15'
              }`}
            >
              {language === 'ar' ? 'قيد التعلم' : 'In Progress'} ({stats.inProgress})
            </button>
            <button
              onClick={() => setFilter('completed')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                filter === 'completed'
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-900/30'
                  : 'bg-black/30 text-gray-400 hover:text-white border border-purple-900/15'
              }`}
            >
              {language === 'ar' ? 'مكتمل' : 'Completed'} ({stats.completed})
            </button>
          </div>

          <div className="text-[11px] text-gray-500 font-medium hidden sm:block">
            {language === 'ar' 
              ? 'انقر على أي حصة للانتقال المباشر إلى مشغل الفيديو' 
              : 'Click any session node below to resume directly in the video workspace'}
          </div>
        </div>
      </div>

      {/* Course Progress Cards List */}
      <div className="space-y-6">
        <AnimatePresence mode="popLayout">
          {filteredTrackers.map((tracker) => {
            if (!tracker) return null;
            const {
              courseId,
              course,
              isLocked,
              totalSessions,
              completedCount,
              progressPercent,
              nextSession,
              continueUrl,
              sessionList,
              courseQuizzesCount,
              passedQuizzesCount,
              allQuizzesPassed,
              hasCertificate,
              isEligibleForCert,
              statusKey
            } = tracker;

            const isFullyFinished = progressPercent === 100 && !isLocked;

            return (
              <motion.div
                key={courseId}
                layout
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3 }}
                className={`bg-zinc-950/80 border rounded-3xl p-6 sm:p-7 transition-all duration-300 relative overflow-hidden group shadow-lg ${
                  isLocked 
                    ? 'border-purple-900/10 opacity-75' 
                    : isFullyFinished
                      ? 'border-green-500/30 shadow-green-950/10'
                      : 'border-purple-900/25 hover:border-purple-500/40 hover:shadow-purple-950/20'
                }`}
              >
                {/* Glowing top line accent for completed courses */}
                {isFullyFinished && (
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-green-400 to-purple-500" />
                )}

                {/* Main Course Header Row */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-purple-900/15">
                  <div className="flex items-start sm:items-center gap-4">
                    {/* Course Thumbnail */}
                    <div className="relative w-24 h-16 sm:w-28 sm:h-18 rounded-2xl overflow-hidden shrink-0 border border-purple-900/30 bg-black">
                      <img
                        src={course.image}
                        alt={course.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                      {isLocked ? (
                        <div className="absolute inset-0 bg-black/75 flex items-center justify-center">
                          <Lock className="w-5 h-5 text-yellow-500" />
                        </div>
                      ) : isFullyFinished ? (
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                          <div className="w-7 h-7 rounded-full bg-green-500 flex items-center justify-center text-black shadow-lg">
                            <Check className="w-4 h-4 stroke-[3]" />
                          </div>
                        </div>
                      ) : null}
                    </div>

                    {/* Titles & Metadata */}
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Status Badge */}
                        {isLocked ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 flex items-center gap-1">
                            <Lock className="w-2.5 h-2.5" />
                            {language === 'ar' ? 'قيد التحقق' : 'Payment Verification'}
                          </span>
                        ) : isFullyFinished ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-green-500/10 border border-green-500/25 text-green-400 flex items-center gap-1">
                            <Trophy className="w-2.5 h-2.5" />
                            {language === 'ar' ? 'مكتمل بنجاح' : 'Mastery Achieved'}
                          </span>
                        ) : statusKey === 'in_progress' ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-purple-500/15 border border-purple-500/30 text-purple-300 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-ping" />
                            {language === 'ar' ? 'قيد التقدم' : 'In Progress'}
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-zinc-800 border border-zinc-700 text-gray-400">
                            {language === 'ar' ? 'لم يبدأ بعد' : 'Not Started'}
                          </span>
                        )}

                        {course.level && (
                          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                            • {course.level}
                          </span>
                        )}
                      </div>

                      <h3 className="text-lg sm:text-xl font-bold text-white group-hover:text-purple-300 transition-colors truncate">
                        {course.title}
                      </h3>

                      <p className="text-xs text-gray-400 font-medium">
                        {completedCount} of {totalSessions} {language === 'ar' ? 'حصص مكتملة' : 'sessions completed'}
                        {progressPercent > 0 && !isFullyFinished && (
                          <span className="text-purple-400 font-bold ml-1.5">
                            • {totalSessions - completedCount} {language === 'ar' ? 'متبقية' : 'remaining'}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Right Header Stats & Main CTA */}
                  <div className="flex items-center gap-4 shrink-0 justify-between md:justify-end">
                    {/* Big Progress Badge */}
                    <div className="text-right">
                      <div className="flex items-baseline gap-1 justify-end">
                        <span className={`text-2xl sm:text-3xl font-black ${
                          isFullyFinished ? 'text-green-400' : 'text-purple-400'
                        }`}>
                          {isLocked ? 0 : progressPercent}%
                        </span>
                      </div>
                      <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">
                        {language === 'ar' ? 'نسبة الإنجاز' : 'Completion'}
                      </div>
                    </div>

                    {/* Action Button */}
                    <div className="flex items-center gap-2">
                      {!isLocked ? (
                        <Link
                          to={continueUrl}
                          className="flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-200 shadow-md hover:shadow-purple-900/40 hover:scale-105"
                        >
                          <PlayCircle className="w-4 h-4" />
                          <span>
                            {isFullyFinished 
                              ? (language === 'ar' ? 'مراجعة الدورة' : 'Review Lessons') 
                              : (language === 'ar' ? `متابعة الحصة ${nextSession}` : `Resume Session ${nextSession}`)}
                          </span>
                        </Link>
                      ) : (
                        <span className="px-4 py-2.5 bg-zinc-900 border border-purple-900/20 text-gray-500 rounded-xl text-xs font-bold uppercase tracking-wider cursor-not-allowed">
                          {language === 'ar' ? 'مغلق' : 'Locked'}
                        </span>
                      )}

                      {/* Share progress button */}
                      {!isLocked && onShareProgress && (
                        <button
                          onClick={() => onShareProgress(course.title, progressPercent)}
                          className="p-2.5 bg-black/40 hover:bg-purple-950/40 border border-purple-900/20 hover:border-purple-500/30 text-gray-300 hover:text-white rounded-xl transition-all cursor-pointer"
                          title="Share your milestone card"
                        >
                          <Share2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Progress Bar Track */}
                <div className="mt-5 space-y-2">
                  <div className="h-3 w-full bg-black/60 border border-purple-900/15 rounded-full overflow-hidden p-0.5 relative">
                    <motion.div
                      className={`h-full rounded-full transition-all duration-700 ease-out relative ${
                        isFullyFinished
                          ? 'bg-gradient-to-r from-emerald-500 to-green-400'
                          : 'bg-gradient-to-r from-purple-600 via-purple-500 to-pink-500'
                      }`}
                      style={{ width: `${isLocked ? 0 : Math.max(3, progressPercent)}%` }}
                    >
                      {/* Animated Shimmer Light Bar */}
                      {!isLocked && progressPercent > 0 && progressPercent < 100 && (
                        <div className="absolute inset-0 bg-white/20 animate-pulse rounded-full" />
                      )}
                    </motion.div>
                  </div>
                </div>

                {/* Interactive Milestone Stepper (Session Dots Track) */}
                <div className="mt-6 pt-4 border-t border-purple-900/10">
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-3 h-3 text-purple-400" />
                      {language === 'ar' ? 'مسار الحصص التعليمية' : 'Curriculum Milestones'}
                    </div>

                    <div className="text-[10px] text-gray-500 font-mono">
                      {isLocked 
                        ? 'Locked' 
                        : isFullyFinished
                          ? (language === 'ar' ? 'جميع الحصص مكتملة' : 'All 9 sessions completed!')
                          : (language === 'ar' ? `الحصة القادمة: ${nextSession}` : `Next up: Session ${nextSession}`)}
                    </div>
                  </div>

                  {/* Stepper Track */}
                  <div className="grid grid-cols-3 sm:grid-cols-9 gap-2">
                    {sessionList.map((sess) => {
                      const isHovered = hoveredSession?.courseId === courseId && hoveredSession?.sessionNum === sess.sessionNum;

                      return (
                        <div
                          key={sess.sessionNum}
                          className="relative"
                          onMouseEnter={() => setHoveredSession({ courseId, sessionNum: sess.sessionNum })}
                          onMouseLeave={() => setHoveredSession(null)}
                        >
                          <Link
                            to={isLocked ? '#' : sess.url}
                            className={`w-full py-2.5 px-2 rounded-xl flex flex-col items-center justify-center gap-1 border transition-all duration-200 select-none text-center ${
                              isLocked
                                ? 'bg-black/20 border-zinc-900 text-zinc-700 cursor-not-allowed'
                                : sess.isDone
                                  ? 'bg-purple-950/40 border-purple-500/40 text-purple-200 hover:border-purple-400 hover:bg-purple-900/40'
                                  : sess.isNext
                                    ? 'bg-purple-600/20 border-purple-500 text-purple-300 hover:bg-purple-600/30 ring-2 ring-purple-500/30 animate-pulse'
                                    : 'bg-black/30 border-purple-900/15 text-gray-500 hover:border-purple-500/20 hover:text-gray-300'
                            }`}
                          >
                            <div className="flex items-center justify-center">
                              {sess.isDone ? (
                                <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0" />
                              ) : sess.isNext ? (
                                <PlayCircle className="w-4 h-4 text-purple-300 shrink-0" />
                              ) : (
                                <span className="text-xs font-bold text-gray-600">{sess.sessionNum}</span>
                              )}
                            </div>
                            <span className="text-[10px] font-black truncate max-w-full">
                              S{sess.sessionNum}
                            </span>
                          </Link>

                          {/* Interactive Hover Tooltip */}
                          {isHovered && (
                            <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 z-30 w-48 sm:w-56 p-3 bg-zinc-950 border border-purple-500/30 rounded-2xl shadow-2xl backdrop-blur-md pointer-events-none text-left">
                              <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-wider mb-1">
                                <span className="text-purple-400">Session {sess.sessionNum}</span>
                                {sess.isDone ? (
                                  <span className="text-green-400 font-bold flex items-center gap-0.5">
                                    <Check className="w-3 h-3" /> Completed
                                  </span>
                                ) : sess.isNext ? (
                                  <span className="text-purple-300 font-bold">Up Next</span>
                                ) : (
                                  <span className="text-gray-500">Upcoming</span>
                                )}
                              </div>
                              <p className="text-xs font-bold text-white leading-snug line-clamp-2">
                                {sess.title}
                              </p>
                              {!isLocked && (
                                <p className="text-[9px] text-gray-400 mt-1.5 flex items-center gap-1 font-medium">
                                  <span>Click to open session</span>
                                  <ArrowUpRight className="w-2.5 h-2.5" />
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Footer Badges & Sub-Trackers (Quizzes & Certificate Status) */}
                <div className="mt-5 pt-4 border-t border-purple-900/10 flex flex-wrap items-center justify-between gap-4 text-xs">
                  <div className="flex flex-wrap items-center gap-3">
                    {/* Quizzes progress tag */}
                    {courseQuizzesCount > 0 ? (
                      <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/30 border border-purple-900/15">
                        <Clock className="w-3.5 h-3.5 text-pink-400" />
                        <span className="text-gray-400 font-medium">
                          {language === 'ar' ? 'الاختبارات:' : 'Quizzes:'}
                        </span>
                        <span className={`font-bold ${allQuizzesPassed ? 'text-green-400' : 'text-purple-300'}`}>
                          {passedQuizzesCount} / {courseQuizzesCount} {allQuizzesPassed ? '✓' : ''}
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/30 border border-purple-900/15 text-gray-500 text-[11px]">
                        <span>Practical Video Curriculum</span>
                      </div>
                    )}

                    {/* Certificate Badge or Trigger */}
                    {isEligibleForCert || hasCertificate ? (
                      <button
                        onClick={() => {
                          const cert = (certificates || []).find(c => c && c.courseId === courseId) || {
                            courseId,
                            courseTitle: course.title,
                            userName: 'Student',
                            issuedAt: new Date().toISOString()
                          };
                          if (onViewCertificate) {
                            onViewCertificate(cert);
                          }
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-yellow-500/10 hover:bg-yellow-500 border border-yellow-500/30 hover:border-yellow-400 text-yellow-400 hover:text-black font-bold uppercase tracking-wider text-[10px] transition-all cursor-pointer"
                      >
                        <Trophy className="w-3.5 h-3.5" />
                        <span>{language === 'ar' ? 'عرض الشهادة المعتمدة' : 'Official Certificate Ready'}</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/20 border border-purple-900/10 text-gray-500 text-[11px]">
                        <Award className="w-3.5 h-3.5 text-gray-600" />
                        <span>
                          {language === 'ar' 
                            ? 'أكمل 100% لفتح الشهادة' 
                            : 'Reach 100% to unlock Certificate'}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Direct Link to Course Curriculum Syllabus */}
                  <Link
                    to={`/courses/${courseId}`}
                    className="text-purple-400 hover:text-purple-300 font-bold inline-flex items-center gap-1 text-xs group/link"
                  >
                    <span>{language === 'ar' ? 'تفاصيل المنهاج الكامل' : 'Full Syllabus'}</span>
                    <ChevronRight className="w-3.5 h-3.5 group-hover/link:translate-x-0.5 transition-transform" />
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </section>
  );
}
