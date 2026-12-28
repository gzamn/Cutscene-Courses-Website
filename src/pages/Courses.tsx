import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, Clock } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useRegion } from '../context/RegionContext';
import { useEffect, useState } from 'react';
import {
  db,
  handleFirestoreError,
  OperationType,
  ensureDefaultCoursesSeeded,
  collection,
  getDocs,
  query,
  where,
  onSnapshot,
} from '../firebase';
import { useAuth } from '../context/AuthContext';
import { useMentors } from '../context/MentorsContext';
import { SoftwareSelectionModal } from '../components/SoftwareSelectionModal';
import { CourseSoftwareOption } from '../types';

export default function Courses() {
  const { t, language } = useLanguage();
  const { getCoursePrice } = useRegion();
  const { user } = useAuth();
  const { getMentorAvatar } = useMentors();
  const navigate = useNavigate();
  const [courses, setCourses] = useState<any[]>([]);
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedCourseForModal, setSelectedCourseForModal] = useState<any>(null);
  const [targetDestination, setTargetDestination] = useState<'details' | 'payment'>('details');
  const [isSoftwareModalOpen, setIsSoftwareModalOpen] = useState(false);

  const handleOpenSoftwareModal = (course: any, target: 'details' | 'payment') => {
    const enrollment = enrollments.find((e) => String(e.courseId) === String(course.id));
    const isApproved = enrollment && (enrollment.paid === true || enrollment.status === 'approved');

    if (isApproved) {
      const softwareId =
        enrollment.softwareId || localStorage.getItem(`selected_software_${course.id}`) || 'premiere';
      localStorage.setItem(`selected_software_${course.id}`, softwareId);
      navigate(`/courses/${course.id}?software=${softwareId}`);
      return;
    }

    setSelectedCourseForModal(course);
    setTargetDestination(target);
    setIsSoftwareModalOpen(true);
  };

  const handleConfirmSoftware = (softwareId: string, _option: CourseSoftwareOption) => {
    if (!selectedCourseForModal) return;
    const courseId = selectedCourseForModal.id;
    localStorage.setItem(`selected_software_${courseId}`, softwareId);
    setIsSoftwareModalOpen(false);

    if (targetDestination === 'payment') {
      navigate(`/payment?courseId=${courseId}&software=${softwareId}`);
    } else {
      navigate(`/courses/${courseId}?software=${softwareId}`);
    }
  };

  useEffect(() => {
    if (!user) {
      setEnrollments([]);
      return;
    }
    try {
      const q = query(collection(db, 'enrollments'), where('uid', '==', user.uid));
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const list = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }));
          setEnrollments(list);
        },
        (error) => {
          console.error('Error listening to enrollments:', error);
        }
      );
      return () => unsubscribe();
    } catch (error) {
      console.error('Error starting enrollments listener:', error);
    }
  }, [user]);

  useEffect(() => {
    const fetchFirestoreCourses = async () => {
      setLoading(true);
      try {
        const querySnapshot = await getDocs(collection(db, 'courses'));
        let list = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        if (list.length === 0) {
          await ensureDefaultCoursesSeeded();
          const querySnapshotSec = await getDocs(collection(db, 'courses'));
          list = querySnapshotSec.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }));
        }

        setCourses(list);
      } catch (error) {
        console.error('Error fetching courses from Firestore:', error);
        handleFirestoreError(error, OperationType.LIST, 'courses');
      } finally {
        setLoading(false);
      }
    };

    fetchFirestoreCourses();
  }, []);

  const isRtl = language === 'ar';

  return (
    <div className="min-h-screen bg-transparent pt-28 sm:pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[var(--text-primary)] mb-3">
            {t('courses.title')}
          </h1>
          <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
            {t('courses.subtitle')}
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : courses.length === 0 ? (
          <div className="text-center py-20 surface-card max-w-3xl mx-auto">
            <p className="text-[var(--text-primary)] font-semibold mb-1">No courses available yet</p>
            <p className="text-[var(--text-secondary)] text-sm">
              Check back soon for new Cutscene Academy cohorts.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course, i) => {
              const enrollment = enrollments.find((e) => e.courseId === course.id);
              const isApproved = enrollment && (enrollment.paid === true || enrollment.status === 'approved');

              return (
                <motion.article
                  key={course.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06, duration: 0.35 }}
                  className="surface-card overflow-hidden flex flex-col group h-full"
                >
                  <div
                    onClick={() => !course.isComingSoon && handleOpenSoftwareModal(course, 'details')}
                    className={`relative aspect-video overflow-hidden shrink-0 bg-zinc-900 ${
                      course.isComingSoon ? '' : 'cursor-pointer'
                    }`}
                  >
                    <img
                      src={course.image || 'https://picsum.photos/seed/course/800/600'}
                      alt={course.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/15 pointer-events-none" />

                    {course.isComingSoon && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-[2px]">
                        <div className="w-11 h-11 bg-black/70 border border-white/20 rounded-full flex items-center justify-center keep-white">
                          <Lock className="w-5 h-5 text-white" />
                        </div>
                      </div>
                    )}

                    {!course.isComingSoon && (
                      <div className="absolute top-3.5 start-3.5 flex items-center gap-2 z-10">
                        <span
                          className={`inline-flex items-center justify-center text-center leading-none px-2.5 py-1.5 text-[11px] font-bold rounded-md uppercase tracking-wide backdrop-blur-sm ${
                            (course.level || '').toLowerCase() === 'beginner'
                              ? 'bg-emerald-600/90 text-white keep-white'
                              : (course.level || '').toLowerCase() === 'advanced'
                              ? 'bg-red-600/90 text-white keep-white'
                              : 'bg-amber-500/95 text-zinc-950'
                          }`}
                        >
                          {course.level || 'Beginner'}
                        </span>
                        {course.duration && (
                          <span className="inline-flex items-center justify-center text-center leading-none px-2.5 py-1.5 bg-black/70 backdrop-blur-sm text-white text-[11px] font-semibold rounded-md gap-1.5 keep-white">
                            <Clock className="w-3 h-3 shrink-0" />
                            <span>{course.duration}</span>
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div className="flex-1 flex flex-col mb-5">
                      <div
                        onClick={() => !course.isComingSoon && handleOpenSoftwareModal(course, 'details')}
                        className={`mb-2 ${course.isComingSoon ? '' : 'cursor-pointer'}`}
                      >
                        <h3 className="text-lg font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-text)] transition-colors line-clamp-1">
                          {course.title}
                        </h3>
                      </div>

                      <p className="text-[var(--text-secondary)] text-sm mb-5 leading-relaxed line-clamp-2 flex-grow">
                        {course.description || course.detailedDescription}
                      </p>

                      <div className="flex items-center gap-3 pt-4 border-t border-[var(--border-subtle)]">
                        <img
                          src={getMentorAvatar(
                            course.instructor?.name || course.instructorName,
                            course.instructor?.avatar
                          )}
                          alt={course.instructor?.name || course.instructorName || 'Amine Rouabhia'}
                          className="w-8 h-8 rounded-full object-cover border border-[var(--border-strong)] shrink-0"
                          referrerPolicy="no-referrer"
                        />
                        <div className="flex flex-col min-w-0">
                          <span className="text-[11px] text-[var(--text-muted)] leading-none mb-1">
                            Tutor
                          </span>
                          <div className="text-xs font-bold text-[var(--text-primary)] leading-none truncate">
                            {course.instructor?.name || course.instructorName || 'Amine Rouabhia'}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-col gap-3">
                      {course.isComingSoon ? (
                        <div className="w-full py-3 bg-[var(--accent-soft)] text-[var(--accent-text)] text-xs font-bold uppercase tracking-wider rounded-xl text-center select-none">
                          {t('course.comingSoon') || 'Coming Soon'}
                        </div>
                      ) : (
                        <>
                          <div className="text-2xl font-extrabold text-[var(--text-primary)] tabular-nums tracking-tight">
                            {getCoursePrice(course).formatted}
                          </div>
                          {isApproved ? (
                            <button
                              type="button"
                              onClick={() => handleOpenSoftwareModal(course, 'details')}
                              className="btn-primary w-full px-4 py-3.5 text-sm flex items-center justify-center gap-2 keep-white"
                            >
                              <span>{t('courses.continueLearning')}</span>
                              <ArrowRight className={`w-4 h-4 shrink-0 ${isRtl ? 'rotate-180' : ''}`} />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleOpenSoftwareModal(course, 'payment')}
                              className="btn-primary w-full px-4 py-3.5 text-sm flex items-center justify-center gap-2 keep-white"
                            >
                              <span>{t('courses.getStarted')}</span>
                              <ArrowRight className={`w-4 h-4 shrink-0 ${isRtl ? 'rotate-180' : ''}`} />
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}

        <SoftwareSelectionModal
          isOpen={isSoftwareModalOpen}
          onClose={() => setIsSoftwareModalOpen(false)}
          onConfirm={handleConfirmSoftware}
          courseTitle={selectedCourseForModal?.title}
          options={selectedCourseForModal?.softwareOptions}
          initialSelectedId={
            selectedCourseForModal
              ? localStorage.getItem(`selected_software_${selectedCourseForModal.id}`) || 'premiere'
              : 'premiere'
          }
        />
      </div>
    </div>
  );
}
