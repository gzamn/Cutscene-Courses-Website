import { useState, useEffect } from 'react';
import { Filter, Image as ImageIcon, Award, Loader2, X, Play, Film } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { db, collection, getDocs } from '../firebase';
import { CreateReelModal } from '../components/CreateReelModal';

interface StudentWorkItem {
  id: string;
  student_id: string;
  student_name: string;
  student_avatar: string;
  course_id: string;
  course_name?: string;
  chapter_position: number;
  title: string;
  description: string;
  image_url: string;
  video_url?: string;
  tag?: string;
  submitted_at: any;
  is_featured: boolean;
}

interface CourseItem {
  id: string;
  title: string;
  category?: string;
}

export default function StudentWork() {
  const { user } = useAuth();
  const { t } = useLanguage();

  const [works, setWorks] = useState<StudentWorkItem[]>([]);
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourseFilter, setSelectedCourseFilter] = useState<string>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [activeVideoUrl, setActiveVideoUrl] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const coursesSnap = await getDocs(collection(db, 'courses'));
      setCourses(
        coursesSnap.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as CourseItem[]
      );

      const worksSnap = await getDocs(collection(db, 'student_works'));
      const worksList = worksSnap.docs
        .map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            student_id: data.student_id || data.studentId || '',
            student_name: data.student_name || data.studentName || 'Anonymous Student',
            student_avatar:
              data.student_avatar ||
              data.studentAvatar ||
              'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
            course_id: data.course_id || data.courseId || '',
            course_name: data.course_name || data.courseTitle || '',
            chapter_position: data.chapter_position !== undefined ? Number(data.chapter_position) : 1,
            title:
              data.title ||
              (data.courseTitle ? `Assignment for ${data.courseTitle}` : 'Showcase Reel'),
            description: data.description || 'Creative project rendered by our student community.',
            image_url: data.image_url || data.thumbnail || '',
            video_url: data.video_url || '',
            tag: data.tag || 'Reel',
            submitted_at: data.submitted_at || null,
            is_featured: !!data.is_featured,
            approved:
              data.approved !== undefined ? data.approved : data.status === 'approved',
            status: data.status || 'pending',
          } as any;
        })
        .filter((w) => w.approved === true || w.status === 'approved');

      worksList.sort((a, b) => {
        if (a.is_featured && !b.is_featured) return -1;
        if (!a.is_featured && b.is_featured) return 1;
        return 0;
      });

      setWorks(worksList);
    } catch (err: any) {
      console.error('Failed fetching showcases:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredWorks =
    selectedCourseFilter === 'all'
      ? works
      : works.filter((w) => w.course_id === selectedCourseFilter);

  const isDirectVideoFile = (url: string) => {
    if (!url) return false;
    const clean = url.toLowerCase().split('?')[0];
    return (
      clean.endsWith('.mp4') ||
      clean.endsWith('.mov') ||
      clean.endsWith('.webm') ||
      clean.endsWith('.mkv') ||
      url.includes('b-cdn.net')
    );
  };

  const getEmbedVideoUrl = (url: string) => {
    if (!url) return '';
    try {
      if (url.includes('youtu.be/')) {
        const id = url.split('youtu.be/')[1]?.split('?')[0];
        return `https://www.youtube.com/embed/${id}`;
      }
      if (url.includes('v=')) {
        const id = url.split('v=')[1]?.split('&')[0];
        return `https://www.youtube.com/embed/${id}`;
      }
      if (url.includes('drive.google.com/file/d/')) {
        const parts = url.split('drive.google.com/file/d/');
        if (parts[1]) {
          const fileId = parts[1].split('/')[0];
          return `https://drive.google.com/file/d/${fileId}/preview`;
        }
      }
      if (url.includes('drive.google.com/open?id=')) {
        const parts = url.split('drive.google.com/open?id=');
        if (parts[1]) {
          const fileId = parts[1].split('&')[0];
          return `https://drive.google.com/file/d/${fileId}/preview`;
        }
      }
      if (url.includes('embed/')) return url;
      return url;
    } catch {
      return url;
    }
  };

  return (
    <div className="min-h-screen pt-28 sm:pt-32 pb-24 px-4 sm:px-6 lg:px-8 bg-transparent text-[var(--text-primary)]">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[var(--text-primary)] mb-3">
              {t('studentsWork.title')}
            </h1>
            <p className="text-[var(--text-secondary)] text-base sm:text-lg leading-relaxed">
              {t('studentsWork.subtitle')} Watch reels, color grades, sound design, and creative projects built by students.
            </p>
          </div>

          {user ? (
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="btn-primary px-5 py-3 text-sm inline-flex items-center justify-center gap-2 shrink-0 keep-white"
            >
              <Film className="w-4 h-4" />
              <span>Post Your Reel</span>
            </button>
          ) : (
            <p className="text-xs text-[var(--text-muted)] shrink-0">
              Sign in to submit and showcase your own video reels.
            </p>
          )}
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-[var(--border-subtle)] pb-6 mb-10 gap-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            <Filter className="w-4 h-4 text-[var(--accent-text)]" />
            <span>Program</span>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCourseFilter('all')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors ${
                selectedCourseFilter === 'all'
                  ? 'bg-[var(--accent)] text-white keep-white'
                  : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
              }`}
            >
              All Projects
            </button>
            {courses.map((course) => (
              <button
                type="button"
                key={course.id}
                onClick={() => setSelectedCourseFilter(course.id)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors ${
                  selectedCourseFilter === course.id
                    ? 'bg-[var(--accent)] text-white keep-white'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                }`}
              >
                {course.title}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-28 gap-3">
            <Loader2 className="w-8 h-8 text-[var(--accent-text)] animate-spin" />
            <span className="text-sm text-[var(--text-muted)]">Loading student showcases...</span>
          </div>
        ) : filteredWorks.length === 0 ? (
          <div className="text-center py-20 surface-card max-w-md mx-auto space-y-4">
            <Award className="w-10 h-10 text-[var(--text-muted)] mx-auto" />
            <div>
              <p className="text-[var(--text-primary)] font-bold mb-1">No reels found in this selection</p>
              <p className="text-sm text-[var(--text-secondary)] px-6 leading-relaxed">
                Be the first to upload your video edit and showcase your work to the academy.
              </p>
            </div>
            {user && (
              <button
                type="button"
                onClick={() => setShowCreateModal(true)}
                className="btn-primary px-5 py-2.5 text-sm keep-white"
              >
                Upload Reel
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredWorks.map((work) => (
              <article
                key={work.id}
                className={`surface-card overflow-hidden flex flex-col group ${
                  work.is_featured ? 'border-[var(--accent-border)]' : ''
                }`}
              >
                <div className="aspect-[16/10] w-full bg-zinc-900 relative overflow-hidden">
                  <img
                    src={
                      work.image_url ||
                      'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?q=80&w=600'
                    }
                    alt={work.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/20 pointer-events-none" />

                  <div className="absolute top-3.5 start-3.5 flex items-center gap-2 z-10">
                    {work.is_featured && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-500 text-zinc-950 font-bold text-[11px] rounded-md">
                        <Award className="w-3 h-3" />
                        Featured
                      </span>
                    )}
                    <span className="px-2.5 py-1 bg-black/70 backdrop-blur-sm rounded-md text-[11px] font-semibold text-white keep-white">
                      {work.tag || 'Reel'}
                    </span>
                  </div>

                  {work.video_url ? (
                    <button
                      type="button"
                      onClick={() => setActiveVideoUrl(work.video_url || '')}
                      aria-label={`Play ${work.title}`}
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      <div className="w-12 h-12 rounded-full bg-white/95 text-zinc-950 flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-110">
                        <Play className="w-5 h-5 fill-current ms-0.5" />
                      </div>
                    </button>
                  ) : (
                    <div className="absolute bottom-3 end-3 text-white bg-black/65 p-2 rounded-lg keep-white">
                      <ImageIcon className="w-4 h-4" />
                    </div>
                  )}
                </div>

                <div className="p-5 flex flex-col flex-1 justify-between">
                  <div>
                    <div className="text-xs font-medium text-[var(--accent-text)] mb-1">
                      {work.course_name || 'Creator Showcase'}
                    </div>
                    <h2 className="text-lg font-bold text-[var(--text-primary)] mb-2 line-clamp-1">
                      {work.title}
                    </h2>
                    <p className="text-[var(--text-secondary)] text-sm leading-relaxed mb-5 line-clamp-2">
                      {work.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-[var(--border-subtle)]">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={work.student_avatar}
                        alt={work.student_name}
                        className="w-8 h-8 object-cover rounded-full border border-[var(--border-strong)] shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[var(--text-primary)] leading-tight truncate">
                          {work.student_name}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)]">Creator</div>
                      </div>
                    </div>

                    {work.video_url && (
                      <button
                        type="button"
                        onClick={() => setActiveVideoUrl(work.video_url || '')}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[var(--accent-text)] hover:bg-[var(--accent-soft)] transition-colors inline-flex items-center gap-1"
                      >
                        <span>Watch</span>
                        <Play className="w-3 h-3 fill-current" />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        <CreateReelModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            fetchData();
          }}
          courses={courses}
        />

        {activeVideoUrl && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/90 backdrop-blur-sm"
            onClick={() => setActiveVideoUrl(null)}
          >
            <div
              data-video-player
              className="relative bg-black border border-white/15 rounded-2xl w-full max-w-4xl aspect-video overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setActiveVideoUrl(null)}
                aria-label="Close video player"
                className="absolute top-3 end-3 z-20 p-2 bg-black/70 rounded-lg hover:bg-black text-white border border-white/15 keep-white"
              >
                <X className="w-5 h-5" />
              </button>

              {isDirectVideoFile(activeVideoUrl) ? (
                <video
                  src={activeVideoUrl}
                  controls
                  autoPlay
                  playsInline
                  preload="auto"
                  className="w-full h-full object-contain bg-black"
                />
              ) : (
                <iframe
                  src={getEmbedVideoUrl(activeVideoUrl)}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  loading="eager"
                  title="Academy Video Showcase Player"
                />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
