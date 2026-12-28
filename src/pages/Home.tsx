import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Clock, Play, Video, X, Lock, Check, Layers } from 'lucide-react';
import * as Icons from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useState, useEffect } from 'react';
import { useMentors } from '../context/MentorsContext';
import {
  db,
  collection,
  getDocs,
  ensureDefaultStudentWorksSeeded,
  ensureDefaultSpecialOffersSeeded,
  ensureDefaultStatisticsSeeded,
} from '../firebase';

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
    if (url.includes('embed/')) {
      return url;
    }
    return url;
  } catch {
    return url;
  }
};

export default function Home() {
  const { t, language } = useLanguage();
  const { getMentorAvatar } = useMentors();
  const [courses, setCourses] = useState<any[]>([]);
  const [allCourses, setAllCourses] = useState<any[]>([]);
  const [specialOffers, setSpecialOffers] = useState<any[]>([]);
  const [studentWorks, setStudentWorks] = useState<any[]>([]);
  const [statistics, setStatistics] = useState<any[]>([]);
  const [selectedOffer, setSelectedOffer] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeVideoUrl, setActiveVideoUrl] = useState<string | null>(null);

  const [wordIdx, setWordIdx] = useState(0);
  const animatedWords = [
    { en: 'video editing', fr: 'montage vidéo', ar: 'مونتاج الفيديو' },
    { en: 'graphic design', fr: 'design graphique', ar: 'تصميم الجرافيك' },
    { en: 'motion design', fr: 'motion design', ar: 'الموشن ديزاين' },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setWordIdx((prev) => (prev + 1) % animatedWords.length);
    }, 2800);
    return () => clearInterval(interval);
  }, [animatedWords.length]);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const snap = await getDocs(collection(db, 'courses'));
        const allList = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        setAllCourses(allList);
        setCourses(allList.slice(0, 3));

        try {
          let statsSnap = await getDocs(collection(db, 'statistics'));
          if (statsSnap.empty) {
            await ensureDefaultStatisticsSeeded();
            statsSnap = await getDocs(collection(db, 'statistics'));
          }
          const statsList = statsSnap.docs
            .map((doc) => ({ id: doc.id, ...(doc.data() as any) }))
            .sort((a, b) => (a.order || 0) - (b.order || 0));
          setStatistics(statsList);
        } catch (statsErr) {
          console.warn('Could not load homepage statistics:', statsErr);
        }

        let offersSnap = await getDocs(collection(db, 'special_offers'));
        if (offersSnap.empty) {
          await ensureDefaultSpecialOffersSeeded();
          offersSnap = await getDocs(collection(db, 'special_offers'));
        }
        const offersList = offersSnap.docs
          .map((doc) => ({ id: doc.id, ...(doc.data() as any) }))
          .filter((off) => off.active === true);
        setSpecialOffers(offersList);

        let worksSnap = await getDocs(collection(db, 'student_works'));
        if (worksSnap.empty) {
          await ensureDefaultStudentWorksSeeded();
          worksSnap = await getDocs(collection(db, 'student_works'));
        }
        const worksList = worksSnap.docs
          .map((doc) => ({ id: doc.id, ...(doc.data() as any) }))
          .filter((w) => w.approved === true || w.status === 'approved');
        const groups: { [key: string]: any } = {};
        worksList.forEach((w: any) => {
          const cId = w.course_id || w.courseId || 'unknown';
          const cTitle = w.course_name || w.courseTitle || 'Other';
          if (!groups[cId]) {
            groups[cId] = {
              courseId: cId,
              courseTitle: cTitle,
              works: [],
            };
          }
          const sName = w.student_name || w.studentName || 'Anonymous Student';
          const sAvatar =
            w.student_avatar ||
            w.studentAvatar ||
            `https://api.dicebear.com/7.x/initials/svg?seed=${sName}&backgroundColor=7c3aed`;
          groups[cId].works.push({
            id: w.id,
            studentName: sName,
            studentAvatar: sAvatar,
            thumbnail:
              w.image_url ||
              w.thumbnail ||
              'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?q=80&w=400',
            videoUrl: w.video_url || w.url || '',
          });
        });
        setStudentWorks(Object.values(groups));
      } catch (err) {
        console.error('Error loading homepage data:', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash;
      if (hash) {
        const id = hash.replace('#', '');
        const el = document.getElementById(id);
        if (el) {
          setTimeout(() => {
            el.scrollIntoView({ behavior: 'smooth' });
          }, 80);
        }
      }
    };
    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  const scrollToStudentsWork = () => {
    document.getElementById('students-work')?.scrollIntoView({ behavior: 'smooth' });
  };

  const currentWord =
    animatedWords[wordIdx][language as 'en' | 'fr' | 'ar'] || animatedWords[wordIdx].en;

  const isRtl = language === 'ar';

  return (
    <div className="bg-transparent text-[var(--text-primary)]">
      {/* Editorial Hero Section */}
      <section className="pt-28 pb-16 sm:pt-32 sm:pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center mb-10 sm:mb-12">
            <h1 className="text-[clamp(2.25rem,5.2vw,4rem)] font-extrabold leading-[1.06] tracking-tight text-[var(--text-primary)] mb-5">
              {language === 'ar' ? (
                <>
                  أتقن{' '}
                  <span className="inline-block text-[var(--accent-text)] min-w-[6ch]">
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={wordIdx}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.25 }}
                        className="inline-block"
                      >
                        {currentWord}
                      </motion.span>
                    </AnimatePresence>
                  </span>{' '}
                  بأسلوب احترافي
                </>
              ) : language === 'fr' ? (
                <>
                  Maîtrisez le{' '}
                  <span className="inline-block text-[var(--accent-text)]">
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={wordIdx}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.25 }}
                        className="inline-block"
                      >
                        {currentWord}
                      </motion.span>
                    </AnimatePresence>
                  </span>{' '}
                  avec méthode
                </>
              ) : (
                <>
                  Master{' '}
                  <span className="inline-block text-[var(--accent-text)]">
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={wordIdx}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.25 }}
                        className="inline-block"
                      >
                        {currentWord}
                      </motion.span>
                    </AnimatePresence>
                  </span>{' '}
                  like a studio pro
                </>
              )}
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] max-w-2xl mx-auto leading-relaxed">
              {t('hero.subtitle')}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-8">
              <Link
                to="/courses"
                className="btn-primary w-full sm:w-auto px-7 py-3.5 text-sm inline-flex items-center justify-center gap-2 keep-white"
              >
                <span>{t('hero.explore')}</span>
                <ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
              </Link>
              <button
                type="button"
                onClick={scrollToStudentsWork}
                className="btn-secondary w-full sm:w-auto px-7 py-3.5 text-sm inline-flex items-center justify-center gap-2"
              >
                <span>{t('hero.studentsWork')}</span>
              </button>
            </div>
          </div>

          {/* Showcase Reel Frame */}
          <div className="max-w-5xl mx-auto">
            <div
              data-video-player
              className="relative aspect-video w-full rounded-2xl overflow-hidden border border-[var(--border-strong)] bg-black shadow-2xl"
            >
              <iframe
                src="https://player.mediadelivery.net/embed/698778/8d82e4b7-fd27-4830-82e4-d8d0103fa005?autoplay=false&loop=true&muted=false&preload=true&responsive=true"
                loading="eager"
                className="absolute inset-0 w-full h-full border-0"
                allow="accelerometer;gyroscope;autoplay;encrypted-media;picture-in-picture;fullscreen;"
                allowFullScreen={true}
                title="Cutscene Academy Showreel"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Special Offers Section */}
      {specialOffers && specialOffers.length > 0 && (
        <section className="py-16 sm:py-20 border-t border-[var(--border-subtle)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-10 sm:mb-12">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--text-primary)] mb-3">
                {language === 'ar'
                  ? 'باقات التعليم المدمج الحصرية'
                  : language === 'fr'
                  ? 'Offres de Combinaison de Cours'
                  : 'Exclusive Combo Packs'}
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                {language === 'ar'
                  ? 'وفر أكثر من ٢٥٪ عند اختيار الباقات التعليمية المخصصة. احصل على مراجع كاملة، تقييم مدى الحياة، وشهادة لكل دورة.'
                  : language === 'fr'
                  ? 'Économisez plus de 25% en associant plusieurs cours. Accès illimité à vie, mentorat complet et certifications incluses.'
                  : 'Save over 25% by choosing tailored course combinations with full evaluations and certifications included.'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
              {specialOffers.map((offer, index) => {
                const title =
                  language === 'ar'
                    ? offer.titleAr || offer.titleEn
                    : language === 'fr'
                    ? offer.titleFr || offer.titleEn
                    : offer.titleEn;
                const badge =
                  language === 'ar'
                    ? offer.badgeAr || offer.badgeEn
                    : language === 'fr'
                    ? offer.badgeFr || offer.badgeEn
                    : offer.badgeEn;
                const savingsPct = Math.round(
                  ((offer.originalPrice - offer.price) / (offer.originalPrice || 1)) * 100
                );

                return (
                  <motion.div
                    key={offer.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: index * 0.08 }}
                    className="surface-card overflow-hidden flex flex-col h-full group"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-900 border-b border-[var(--border-subtle)]">
                      <img
                        src={
                          offer.imageUrl ||
                          'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800'
                        }
                        alt={title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20 pointer-events-none" />

                      {badge && (
                        <div className="absolute top-4 start-4 z-10">
                          <span className="inline-flex items-center justify-center px-2.5 py-1 text-[11px] font-bold rounded-md bg-[var(--accent)] text-white keep-white">
                            {badge}
                          </span>
                        </div>
                      )}

                      {savingsPct > 0 && (
                        <div className="absolute top-4 end-4 z-10">
                          <span className="inline-flex items-center justify-center px-2.5 py-1 text-[11px] font-mono font-bold tabular-nums rounded-md bg-emerald-500 text-zinc-950">
                            -{savingsPct}% {language === 'ar' ? 'خصم' : 'OFF'}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-6 flex flex-col flex-1 justify-between">
                      <div>
                        <h3 className="text-xl font-bold text-[var(--text-primary)] mb-3 line-clamp-2 leading-snug">
                          {title}
                        </h3>

                        <div className="flex items-baseline gap-3 flex-wrap">
                          <span className="text-3xl font-extrabold text-[var(--text-primary)] tabular-nums tracking-tight">
                            {offer.price?.toLocaleString()}{' '}
                            <span className="text-base font-bold text-[var(--accent-text)]">
                              {offer.currency}
                            </span>
                          </span>
                          {offer.originalPrice && (
                            <span className="text-sm line-through text-[var(--text-muted)] tabular-nums">
                              {offer.originalPrice?.toLocaleString()} {offer.currency}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 mt-6 pt-5 border-t border-[var(--border-subtle)]">
                        <button
                          type="button"
                          onClick={() => setSelectedOffer(offer)}
                          className="btn-secondary px-4 py-3 text-xs sm:text-sm flex items-center justify-center"
                        >
                          {language === 'ar' ? 'تفاصيل العرض' : language === 'fr' ? 'Détails' : 'Details'}
                        </button>
                        <Link
                          to={`/complete-order?offerId=${offer.id}`}
                          className="btn-primary px-4 py-3 text-xs sm:text-sm flex items-center justify-center gap-1.5 keep-white"
                        >
                          <span>
                            {language === 'ar' ? 'اشترك الآن' : language === 'fr' ? "S'inscrire" : 'Claim Now'}
                          </span>
                          <ArrowRight className={`w-3.5 h-3.5 ${isRtl ? 'rotate-180' : ''}`} />
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Special Offer Details Modal */}
      <AnimatePresence>
        {selectedOffer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              className="fixed inset-0 bg-black/70 backdrop-blur-sm"
              onClick={() => setSelectedOffer(null)}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2 }}
              className="relative bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-2xl p-6 sm:p-8 w-full max-w-lg shadow-2xl z-10 max-h-[85vh] overflow-y-auto text-[var(--text-primary)]"
            >
              <button
                type="button"
                onClick={() => setSelectedOffer(null)}
                aria-label="Close offer details"
                className="absolute top-4 end-4 p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors z-20"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden mb-5 border border-[var(--border-subtle)] bg-zinc-900">
                <img
                  src={
                    selectedOffer.imageUrl ||
                    'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800'
                  }
                  alt={
                    language === 'ar'
                      ? selectedOffer.titleAr || selectedOffer.titleEn
                      : language === 'fr'
                      ? selectedOffer.titleFr || selectedOffer.titleEn
                      : selectedOffer.titleEn
                  }
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end p-4">
                  <span className="px-2.5 py-1 text-[11px] font-bold rounded-md bg-[var(--accent)] text-white keep-white">
                    {language === 'ar'
                      ? selectedOffer.badgeAr || selectedOffer.badgeEn
                      : language === 'fr'
                      ? selectedOffer.badgeFr || selectedOffer.badgeEn
                      : selectedOffer.badgeEn || 'Combo Saver'}
                  </span>
                </div>
              </div>

              <h3 className="text-xl font-extrabold text-[var(--text-primary)] tracking-tight mb-2">
                {language === 'ar'
                  ? selectedOffer.titleAr || selectedOffer.titleEn
                  : language === 'fr'
                  ? selectedOffer.titleFr || selectedOffer.titleEn
                  : selectedOffer.titleEn}
              </h3>

              <p className="text-[var(--text-secondary)] text-sm leading-relaxed mb-6">
                {language === 'ar'
                  ? selectedOffer.descriptionAr || selectedOffer.descriptionEn
                  : language === 'fr'
                  ? selectedOffer.descriptionFr || selectedOffer.descriptionEn
                  : selectedOffer.descriptionEn}
              </p>

              {selectedOffer.courseIds && selectedOffer.courseIds.length > 0 && (
                <div className="mb-6 p-4 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-xl">
                  <h4 className="text-xs font-semibold text-[var(--accent-text)] uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" />
                    <span>
                      {language === 'ar'
                        ? 'محتويات الباقة المدعومة'
                        : language === 'fr'
                        ? 'Programmes inclus'
                        : 'Included Modules'}
                    </span>
                  </h4>
                  <div className="space-y-2">
                    {selectedOffer.courseIds.map((cid: string) => {
                      const matched = allCourses.find((c: any) => c.id === cid);
                      return matched ? (
                        <div key={cid} className="flex items-center gap-2.5">
                          <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                          <span className="text-sm text-[var(--text-primary)] font-medium truncate">
                            {matched.title}
                          </span>
                        </div>
                      ) : null;
                    })}
                  </div>
                </div>
              )}

              <div className="pt-5 border-t border-[var(--border-subtle)] flex items-center justify-between gap-4">
                <div className="text-2xl font-extrabold text-[var(--text-primary)] tabular-nums">
                  {selectedOffer.price?.toLocaleString()}{' '}
                  <span className="text-base text-[var(--accent-text)]">{selectedOffer.currency}</span>
                </div>

                <Link
                  to={`/complete-order?offerId=${selectedOffer.id}`}
                  onClick={() => setSelectedOffer(null)}
                  className="btn-primary px-6 py-3 text-sm inline-flex items-center gap-2 keep-white"
                >
                  <span>
                    {language === 'ar' ? 'سجل الآن' : language === 'fr' ? 'Réclamer' : 'Claim Now'}
                  </span>
                  <ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Featured Courses Preview */}
      <section className="py-16 sm:py-20 border-t border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-12">
            <div>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--text-primary)] mb-2">
                {t('courses.title')}
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-secondary)]">
                {t('courses.subtitle')}
              </p>
            </div>
            <Link
              to="/courses"
              className="text-sm font-semibold text-[var(--accent-text)] hover:opacity-80 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <span>{t('courses.seeAll')}</span>
              <ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {loading ? (
              <div className="col-span-3 flex justify-center py-20">
                <div className="w-10 h-10 border-4 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
              </div>
            ) : courses.length === 0 ? (
              <div className="col-span-3 text-center py-12 surface-card">
                <p className="text-[var(--text-secondary)]">No courses available yet.</p>
              </div>
            ) : (
              courses.map((course) => (
                <article
                  key={course.id}
                  className="surface-card overflow-hidden group flex flex-col h-full"
                >
                  {course.isComingSoon ? (
                    <div className="relative aspect-video overflow-hidden bg-zinc-900">
                      <img
                        src={course.image}
                        alt={course.title}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-[2px]">
                        <div className="w-11 h-11 bg-black/70 border border-white/20 rounded-full flex items-center justify-center keep-white">
                          <Lock className="w-5 h-5 text-white" />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <Link
                      to={`/courses/${course.id}`}
                      className="relative aspect-video overflow-hidden block bg-zinc-900"
                    >
                      <img
                        src={course.image}
                        alt={course.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20 pointer-events-none" />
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
                    </Link>
                  )}

                  <div className="p-6 flex flex-col flex-1 justify-between">
                    <div>
                      {course.isComingSoon ? (
                        <h3 className="text-lg font-bold mb-2 text-[var(--text-muted)]">
                          {course.title}
                        </h3>
                      ) : (
                        <Link to={`/courses/${course.id}`}>
                          <h3 className="text-lg font-bold mb-2 text-[var(--text-primary)] group-hover:text-[var(--accent-text)] transition-colors">
                            {course.title}
                          </h3>
                        </Link>
                      )}
                      <p className="text-[var(--text-secondary)] text-sm leading-relaxed mb-5 line-clamp-2">
                        {course.description}
                      </p>

                      <div className="flex items-center gap-3 pt-4 border-t border-[var(--border-subtle)]">
                        <img
                          src={getMentorAvatar(
                            course.instructor?.name || course.instructorName,
                            course.instructor?.avatar ||
                              course.instructorAvatar ||
                              course.instructor_avatar
                          )}
                          alt={course.instructor?.name || course.instructorName || 'Amine Rouabhia'}
                          className="w-8 h-8 rounded-full object-cover border border-[var(--border-strong)] shrink-0"
                          referrerPolicy="no-referrer"
                        />
                        <div className="flex flex-col min-w-0">
                          <span className="text-[11px] text-[var(--text-muted)] leading-none mb-1">
                            Instructor
                          </span>
                          <div className="text-xs font-bold text-[var(--text-primary)] leading-none truncate">
                            {course.instructor?.name || course.instructorName || 'Amine Rouabhia'}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-3 mt-5 pt-4 border-t border-[var(--border-subtle)]">
                      {course.isComingSoon ? (
                        <div className="w-full py-2.5 px-3 bg-[var(--accent-soft)] text-[var(--accent-text)] text-xs font-bold uppercase tracking-wider rounded-xl text-center select-none">
                          {t('course.comingSoon')}
                        </div>
                      ) : (
                        <>
                          <div className="text-2xl font-extrabold text-[var(--text-primary)] tabular-nums tracking-tight">
                            {course.price
                              ? `${course.price.toLocaleString()} ${course.currency || 'DA'}`
                              : 'Free'}
                          </div>
                          <Link
                            to={`/payment?courseId=${course.id}`}
                            className="btn-primary w-full py-3.5 text-sm flex items-center justify-center gap-2 keep-white"
                          >
                            <span>{t('courses.getStarted')}</span>
                            <ArrowRight className={`w-4 h-4 shrink-0 ${isRtl ? 'rotate-180' : ''}`} />
                          </Link>
                        </>
                      )}
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>

          {/* Academy Metrics Bar */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            className="grid grid-cols-2 md:grid-cols-4 mt-12 border border-[var(--border-subtle)] rounded-2xl overflow-hidden bg-[var(--bg-surface)]"
          >
            {(statistics && statistics.length > 0
              ? statistics
              : [
                  {
                    id: 'students',
                    value: '610+',
                    labelEn: 'Students',
                    labelFr: 'Étudiants',
                    labelAr: 'طالب',
                    iconName: 'Users',
                  },
                  {
                    id: 'courses',
                    value: '3+',
                    labelEn: 'Courses',
                    labelFr: 'Cours',
                    labelAr: 'دورات',
                    iconName: 'BookOpen',
                  },
                  {
                    id: 'workshops',
                    value: '40+',
                    labelEn: 'Free Workshops',
                    labelFr: 'Ateliers gratuits',
                    labelAr: 'ورشة عمل مجانية',
                    iconName: 'Star',
                  },
                  {
                    id: 'certified',
                    value: '100%',
                    labelEn: 'Certified',
                    labelFr: 'Certifié',
                    labelAr: 'معتمد',
                    iconName: 'ShieldCheck',
                  },
                ]
            ).map((stat, i, arr) => {
              const IconComponent = (Icons as any)[stat.iconName || 'Users'] || Icons.Users;
              const label =
                language === 'ar'
                  ? stat.labelAr || stat.labelEn
                  : language === 'fr'
                  ? stat.labelFr || stat.labelEn
                  : stat.labelEn;
              return (
                <div
                  key={stat.id || i}
                  className={`p-8 text-center border-[var(--border-subtle)] ${
                    i !== arr.length - 1 ? 'md:border-e' : ''
                  } ${i % 2 === 0 ? 'border-e md:border-e-0' : ''} ${
                    i < 2 ? 'border-b md:border-b-0' : ''
                  }`}
                >
                  <div className="flex justify-center mb-3">
                    <IconComponent className="w-5 h-5 text-[var(--accent-text)]" />
                  </div>
                  <div className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)] tabular-nums tracking-tight mb-1">
                    {stat.value}
                  </div>
                  <div className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">
                    {label}
                  </div>
                </div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Students Work Section */}
      {studentWorks.length > 0 && (
        <section id="students-work" className="py-16 sm:py-20 border-t border-[var(--border-subtle)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-12">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--text-primary)] mb-3">
                {t('studentsWork.title')}
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                {t('studentsWork.subtitle')}
              </p>
            </div>

            <div className="space-y-12">
              {studentWorks.map((category) => (
                <div key={category.courseId}>
                  <div className="flex items-center justify-between gap-4 mb-6">
                    <div className="flex items-center gap-3 min-w-0">
                      <Video className="w-5 h-5 text-[var(--accent-text)] shrink-0" />
                      <h3 className="text-xl font-bold text-[var(--text-primary)] truncate">
                        {category.courseTitle}
                      </h3>
                    </div>
                    <div className="flex-grow h-px bg-[var(--border-subtle)]" />
                    <Link
                      to="/student-work"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-text)] hover:opacity-80 whitespace-nowrap shrink-0"
                    >
                      <span>See All</span>
                      <ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {category.works.map((work: any) => (
                      <div
                        key={work.id}
                        onClick={() => work.videoUrl && setActiveVideoUrl(work.videoUrl)}
                        className={`relative aspect-video bg-zinc-900 rounded-2xl overflow-hidden border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-colors group ${
                          work.videoUrl ? 'cursor-pointer' : ''
                        }`}
                      >
                        <img
                          src={work.thumbnail}
                          alt={work.studentName}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

                        {work.videoUrl && (
                          <div className="absolute inset-0 flex items-center justify-center z-10">
                            <div className="w-12 h-12 rounded-full bg-white/95 text-zinc-950 flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-110">
                              <Play className="w-5 h-5 fill-current ms-0.5" />
                            </div>
                          </div>
                        )}

                        <div className="absolute bottom-0 inset-x-0 p-4 flex items-center gap-3 z-20 keep-white">
                          <img
                            src={work.studentAvatar}
                            alt={work.studentName}
                            className="w-8 h-8 rounded-full object-cover border border-white/30 shrink-0"
                            referrerPolicy="no-referrer"
                          />
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-white leading-tight truncate">
                              {work.studentName}
                            </div>
                            <div className="text-[11px] text-white/75 leading-tight">
                              Cutscene Student
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Video Overlay Modal */}
      {activeVideoUrl && (
        <div
          className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 z-[9999]"
          onClick={() => setActiveVideoUrl(null)}
        >
          <div
            data-video-player
            className="relative w-full max-w-4xl aspect-video bg-black rounded-2xl overflow-hidden border border-white/15"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveVideoUrl(null)}
              aria-label="Close video player"
              className="absolute top-3 end-3 p-2 bg-black/70 hover:bg-black text-white rounded-lg border border-white/15 z-50 keep-white"
            >
              <X className="w-5 h-5" />
            </button>

            {activeVideoUrl.toLowerCase().endsWith('.mp4') ||
            activeVideoUrl.toLowerCase().endsWith('.webm') ||
            activeVideoUrl.toLowerCase().endsWith('.mov') ||
            activeVideoUrl.toLowerCase().endsWith('.m4v') ? (
              <video
                src={activeVideoUrl}
                className="w-full h-full object-contain"
                controls
                autoPlay
                preload="auto"
              />
            ) : (
              <iframe
                src={getEmbedVideoUrl(activeVideoUrl)}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                loading="eager"
                title="Student Work Video Player"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
