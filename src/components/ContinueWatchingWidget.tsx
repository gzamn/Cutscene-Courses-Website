import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { X, Play, Clock, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { db, DEFAULT_COURSES } from '../firebase';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';

interface WatchItem {
  courseId: string;
  courseTitle: string;
  chapter: number | string;
  type: string;
  currentTime?: number;
  duration?: number;
  thumbnail?: string;
  lessonTitle?: string;
  updatedAt?: string;
}

export function ContinueWatchingWidget() {
  const { user, userProfile, loading: authLoading } = useAuth();
  const { language } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const [isVisible, setIsVisible] = useState(false);
  const [watchItem, setWatchItem] = useState<WatchItem | null>(null);

  const isAdmin =
    userProfile?.role === 'admin' ||
    (user?.email && user.email.toLowerCase() === 'aminerouabhia14@gmail.com');

  const isSuppressedRoute =
    location.pathname.includes('/video/') ||
    location.pathname.includes('/quiz/') ||
    location.pathname.includes('/exercise/') ||
    location.pathname.startsWith('/admin') ||
    location.pathname === '/login';

  useEffect(() => {
    if (authLoading || !user || isAdmin || isSuppressedRoute) {
      setIsVisible(false);
      return;
    }

    const isDismissed = sessionStorage.getItem('continue_watching_dismissed') === 'true';
    if (isDismissed) {
      setIsVisible(false);
      return;
    }

    let isMounted = true;

    async function resolveWatchItem() {
      try {
        let candidateItem: WatchItem | null = null;

        const localSaved = localStorage.getItem('continue_watching');
        if (localSaved) {
          try {
            const parsed = JSON.parse(localSaved);
            if (parsed && parsed.courseId) {
              const hasValidTime = typeof parsed.currentTime === 'number' && parsed.currentTime > 0;
              const hasValidDur = typeof parsed.duration === 'number' && parsed.duration > 0;
              candidateItem = {
                courseId: parsed.courseId,
                courseTitle: parsed.courseTitle || 'Academy Course',
                chapter: parsed.chapter || 1,
                type: parsed.type || 'session',
                currentTime: hasValidTime ? parsed.currentTime : undefined,
                duration: hasValidDur ? parsed.duration : undefined,
                thumbnail:
                  parsed.thumbnail ||
                  'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?q=80&w=400',
                lessonTitle: parsed.lessonTitle || `Session ${parsed.chapter || 1}`,
                updatedAt: parsed.updatedAt,
              };
            }
          } catch (e) {
            console.warn('Failed to parse continue_watching from localStorage:', e);
          }
        }

        if (user && user.uid) {
          try {
            const progressRef = collection(db, 'progress');
            const q = query(progressRef, where('uid', '==', user.uid), limit(20));
            const snap = await getDocs(q);
            if (!snap.empty) {
              const items = snap.docs.map((doc) => doc.data() as any);
              items.sort(
                (a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime()
              );
              const latest = items[0];

              if (latest && latest.courseId) {
                const fsTime = new Date(latest.updatedAt || 0).getTime();
                const localTime = candidateItem?.updatedAt
                  ? new Date(candidateItem.updatedAt).getTime()
                  : 0;

                if (fsTime >= localTime || !candidateItem) {
                  const matchingCourse = DEFAULT_COURSES.find((c) => c.id === latest.courseId);
                  const hasValidTime = typeof latest.currentTime === 'number' && latest.currentTime > 0;
                  const hasValidDur = typeof latest.duration === 'number' && latest.duration > 0;

                  candidateItem = {
                    courseId: latest.courseId,
                    courseTitle: matchingCourse?.title || candidateItem?.courseTitle || 'Academy Course',
                    chapter: latest.chapter || 1,
                    type: latest.type || 'session',
                    currentTime: hasValidTime ? latest.currentTime : candidateItem?.currentTime,
                    duration: hasValidDur ? latest.duration : candidateItem?.duration,
                    thumbnail:
                      matchingCourse?.image ||
                      candidateItem?.thumbnail ||
                      'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?q=80&w=400',
                    lessonTitle: latest.lessonTitle || `Session ${latest.chapter || 1}`,
                    updatedAt: latest.updatedAt,
                  };
                }
              }
            }
          } catch (fsErr) {
            console.warn('Could not query firestore progress:', fsErr);
          }
        }

        if (!candidateItem) {
          const defaultCourse = DEFAULT_COURSES[0];
          candidateItem = {
            courseId: defaultCourse.id,
            courseTitle: defaultCourse.title,
            chapter: 1,
            type: 'session',
            currentTime: undefined,
            duration: undefined,
            thumbnail: defaultCourse.image,
            lessonTitle:
              language === 'ar'
                ? 'الجلسة 1: أساسيات المونتاج'
                : language === 'fr'
                ? 'Session 1: Les bases du montage'
                : 'Session 1: Premiere Pro Essentials',
          };
        }

        if (isMounted && candidateItem) {
          setWatchItem(candidateItem);
          const timer = setTimeout(() => {
            if (isMounted) setIsVisible(true);
          }, 800);
          return () => clearTimeout(timer);
        }
      } catch (err) {
        console.error('Error resolving watch item:', err);
      }
    }

    resolveWatchItem();

    return () => {
      isMounted = false;
    };
  }, [user, userProfile, isAdmin, authLoading, location.pathname, isSuppressedRoute, language]);

  const handleDismiss = () => {
    sessionStorage.setItem('continue_watching_dismissed', 'true');
    setIsVisible(false);
  };

  const handleContinue = () => {
    sessionStorage.setItem('continue_watching_dismissed', 'true');
    setIsVisible(false);
    if (watchItem) {
      const targetPath = `/courses/${watchItem.courseId}/video/${watchItem.chapter}/${watchItem.type || 'session'}`;
      navigate(targetPath);
    }
  };

  if (authLoading || !user || isAdmin || isSuppressedRoute || !watchItem) {
    return null;
  }

  const hasRealProgress = Boolean(
    typeof watchItem.currentTime === 'number' &&
      watchItem.currentTime > 0 &&
      typeof watchItem.duration === 'number' &&
      watchItem.duration > 0
  );

  const percent = hasRealProgress
    ? Math.min(100, Math.max(1, Math.round((watchItem.currentTime! / watchItem.duration!) * 100)))
    : 0;

  const formatSecs = (secs?: number) => {
    if (!secs) return '00:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const isRtl = language === 'ar';

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          id="continue-watching-widget"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          dir={isRtl ? 'rtl' : 'ltr'}
          className="fixed bottom-6 start-6 z-50 w-[calc(100vw-3rem)] sm:w-80 bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-2xl p-4 text-[var(--text-primary)] shadow-2xl overflow-hidden"
        >
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-subtle)]">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-text)]">
              {language === 'ar'
                ? 'متابعة التعلم'
                : language === 'fr'
                ? 'Reprendre la lecture'
                : 'Continue Watching'}
            </span>

            <button
              type="button"
              id="continue-watching-close-btn"
              onClick={handleDismiss}
              aria-label="Close continue watching prompt"
              className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-3 flex gap-3 items-center">
            <div
              onClick={handleContinue}
              className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0 border border-[var(--border-subtle)] cursor-pointer bg-zinc-900 group/thumb"
            >
              <img
                src={watchItem.thumbnail}
                alt={watchItem.courseTitle}
                className="w-full h-full object-cover transition-transform duration-300 group-hover/thumb:scale-105"
              />
              <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
                <div className="w-6 h-6 rounded-full bg-[var(--accent)] text-white flex items-center justify-center keep-white">
                  <Play className="w-3 h-3 fill-current ms-0.5" />
                </div>
              </div>
            </div>

            <div className="flex-1 min-w-0 space-y-0.5">
              <h4 className="text-xs font-bold text-[var(--text-primary)] truncate">
                {watchItem.courseTitle}
              </h4>
              <p className="text-xs text-[var(--text-secondary)] truncate">{watchItem.lessonTitle}</p>

              {hasRealProgress && (
                <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)] font-mono tabular-nums pt-0.5">
                  <Clock className="w-3 h-3 text-[var(--accent-text)] shrink-0" />
                  <span>
                    {formatSecs(watchItem.currentTime)} / {formatSecs(watchItem.duration)}
                  </span>
                  <span>·</span>
                  <span>{percent}%</span>
                </div>
              )}
            </div>
          </div>

          {hasRealProgress && (
            <div className="mt-3">
              <div className="w-full h-1.5 bg-[var(--bg-elevated)] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[var(--accent)] rounded-full transition-all duration-500"
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          )}

          <div className="mt-3.5">
            <button
              type="button"
              id="continue-watching-resume-btn"
              onClick={handleContinue}
              className="btn-primary w-full py-2.5 px-3 text-xs flex items-center justify-center gap-2 keep-white"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>
                {language === 'ar'
                  ? 'متابعة الدرس الآن'
                  : language === 'fr'
                  ? 'Continuer la leçon'
                  : 'Resume Lesson'}
              </span>
              <ArrowRight className={`w-3.5 h-3.5 ${isRtl ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default ContinueWatchingWidget;
