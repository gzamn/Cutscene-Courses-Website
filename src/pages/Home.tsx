import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Star, Users, BookOpen, ShieldCheck, Clock, Play, Video, X, Lock, Volume2, VolumeX, Compass, Film, Sparkles, Trophy, Award, CheckCircle2, Check, Layers, ExternalLink } from 'lucide-react';
import * as Icons from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { SparkleButton, RainbowButton, GlowingCard } from '../components/AnimatedButtons';
import { useState, useEffect, useRef } from 'react';
import { db, collection, getDocs, ensureDefaultStudentWorksSeeded, ensureDefaultHeroVideosSeeded, ensureDefaultSpecialOffersSeeded, ensureDefaultStatisticsSeeded } from '../firebase';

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
  const [courses, setCourses] = useState<any[]>([]);
  const [allCourses, setAllCourses] = useState<any[]>([]);
  const [specialOffers, setSpecialOffers] = useState<any[]>([]);
  const [studentWorks, setStudentWorks] = useState<any[]>([]);
  const [statistics, setStatistics] = useState<any[]>([]);
  const [selectedOffer, setSelectedOffer] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeVideoUrl, setActiveVideoUrl] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(true);

  const [wordIdx, setWordIdx] = useState(0);
  const animatedWords = [
    { en: 'video editing', fr: 'montage vidéo', ar: 'مونتاج فيديو' },
    { en: 'graphic design', fr: 'design graphique', ar: 'تصميم جرافيك' },
    { en: 'motion design', fr: 'motion design', ar: 'موشن ديزاين' }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setWordIdx((prev) => (prev + 1) % animatedWords.length);
    }, 2500); // 1.5s transition + 1.0s hold duration = 2.5s total per index step
    return () => clearInterval(interval);
  }, [animatedWords.length]);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        // Fetch courses
        const snap = await getDocs(collection(db, 'courses'));
        const allList = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setAllCourses(allList);
        const list = allList.slice(0, 3);
        setCourses(list);

        // Fetch statistics
        try {
          let statsSnap = await getDocs(collection(db, 'statistics'));
          if (statsSnap.empty) {
            await ensureDefaultStatisticsSeeded();
            statsSnap = await getDocs(collection(db, 'statistics'));
          }
          const statsList = statsSnap.docs
            .map(doc => ({ id: doc.id, ...doc.data() as any }))
            .sort((a, b) => (a.order || 0) - (b.order || 0));
          setStatistics(statsList);
        } catch (statsErr) {
          console.warn("Could not load homepage statistics:", statsErr);
        }

        // Fetch special offers
        let offersSnap = await getDocs(collection(db, 'special_offers'));
        if (offersSnap.empty) {
          await ensureDefaultSpecialOffersSeeded();
          offersSnap = await getDocs(collection(db, 'special_offers'));
        }
        const offersList = offersSnap.docs
          .map(doc => ({ id: doc.id, ...doc.data() as any }))
          .filter(off => off.active === true);
        setSpecialOffers(offersList);

        // Fetch student works
        let worksSnap = await getDocs(collection(db, 'student_works'));
        if (worksSnap.empty) {
          await ensureDefaultStudentWorksSeeded();
          worksSnap = await getDocs(collection(db, 'student_works'));
        }
        const worksList = worksSnap.docs
          .map(doc => ({ id: doc.id, ...doc.data() as any }))
          .filter(w => w.approved === true || w.status === 'approved');
        const groups: { [key: string]: any } = {};
        worksList.forEach((w: any) => {
          const cId = w.course_id || w.courseId || 'unknown';
          const cTitle = w.course_name || w.courseTitle || 'Other';
          if (!groups[cId]) {
            groups[cId] = {
              courseId: cId,
              courseTitle: cTitle,
              works: []
            };
          }
          const sName = w.student_name || w.studentName || 'Anonymous Student';
          const sAvatar = w.student_avatar || w.studentAvatar || `https://api.dicebear.com/7.x/initials/svg?seed=${sName}&backgroundColor=9333ea`;
          groups[cId].works.push({
            id: w.id,
            studentName: sName,
            studentAvatar: sAvatar,
            thumbnail: w.image_url || w.thumbnail || 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?q=80&w=400',
            videoUrl: w.video_url || w.url || ''
          });
        });
        setStudentWorks(Object.values(groups));
      } catch (err) {
        console.error("Error loading homepage data:", err);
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
    const element = document.getElementById('students-work');
    element?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="bg-transparent text-white">
      {/* Hero Section */}
      <section className="relative pt-20 pb-12 overflow-hidden w-full">
        <div className="absolute inset-0 z-0 pointer-events-none">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
        </div>
 
        {/* Centered Video Container - Direct Integrated Bunny Stream Embed */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 w-full mb-8 flex flex-col items-center">
          <div className="w-full rounded-2xl md:rounded-xl overflow-hidden border border-purple-900/40 bg-zinc-950">
            <div style={{ position: 'relative', paddingTop: '56.25%' }}>
              <iframe
                src="https://player.mediadelivery.net/embed/698778/8d82e4b7-fd27-4830-82e4-d8d0103fa005?autoplay=false&loop=true&muted=false&preload=true&responsive=true"
                loading="eager"
                style={{ border: 0, position: 'absolute', top: 0, height: '100%', width: '100%' }}
                allow="accelerometer;gyroscope;autoplay;encrypted-media;picture-in-picture;fullscreen;"
                allowFullScreen={true}
                title="Bunny Stream Player"
              />
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full animate-fade-in">
          
          {/* Description follows on rest of the page */}
          <div className="max-w-4xl mx-auto text-center mt-12 mb-6 px-4">
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-base sm:text-lg md:text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed font-light"
            >
              {t('hero.subtitle')}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 mt-10 w-full sm:w-auto"
            >
              <RainbowButton 
                to="/courses" 
                className="w-full sm:w-auto text-white rounded-2xl"
              >
                <span className="flex items-center gap-3 font-black text-lg py-1 px-4">
                  {t('hero.explore')}
                  <ArrowRight className={`w-6 h-6 group-hover:translate-x-1 transition-transform ${language === 'ar' ? 'rotate-180' : ''}`} />
                </span>
              </RainbowButton>
              <SparkleButton 
                onClick={scrollToStudentsWork}
                className="w-full sm:w-auto px-10 py-5 text-white rounded-2xl font-bold text-lg"
              >
                {t('hero.studentsWork')}
              </SparkleButton>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Special Offers Section */}
      {specialOffers && specialOffers.length > 0 && (
        <section className="py-12 relative overflow-hidden bg-transparent border-y border-purple-900/10">
          <div className="absolute inset-0 z-0 pointer-events-none">
            <div className="absolute -top-[10%] right-[10%] w-[400px] h-[400px] bg-purple-600/10 rounded-full blur-[130px] animate-pulse" />
            <div className="absolute -bottom-[10%] left-[5%] w-[350px] h-[350px] bg-purple-950/15 rounded-full blur-[120px]" />
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center mb-10">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-md bg-purple-950/40 border border-purple-500/30 text-purple-400 text-xs font-bold uppercase tracking-widest mb-4"
              >
                <Sparkles className="w-3.5 h-3.5 animate-bounce" />
                <span>
                  {language === 'ar' ? 'عروض التوفير الكبرى' : language === 'fr' ? 'Économies Spéciales' : 'Bundle Savings'}
                </span>
              </motion.div>
              
              <h2 className="text-3xl md:text-5xl font-black mb-4 tracking-tight text-white">
                {language === 'ar' ? 'باقات التعليم المدمج الحصرية' : language === 'fr' ? 'Offres de Combinaison de Cours' : 'Exclusive Combo Packs'}
              </h2>
              <p className="text-gray-400 max-w-2xl mx-auto text-sm sm:text-base">
                {language === 'ar' ? ' وفر أكثر من ٢٥٪ عند اختيار الباقات التعليمية المخصصة. احصل على مراجع كاملة، تقييم مدى الحياة، وشهادة لكل دورة.' : 
                 language === 'fr' ? 'Économisez plus de 25% en associant plusieurs cours. Accès illimité à vie, mentorat complet et certifications incluses.' : 
                 'Save over 25% by choosing our tailored combinations. Get comprehensive masterclasses, lifetime evaluations, and graduate certifications for both courses.'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto w-full">
              {specialOffers.map((offer, index) => {
                const title = language === 'ar' ? (offer.titleAr || offer.titleEn) : language === 'fr' ? (offer.titleFr || offer.titleEn) : offer.titleEn;
                const badge = language === 'ar' ? (offer.badgeAr || offer.badgeEn) : language === 'fr' ? (offer.badgeFr || offer.badgeEn) : offer.badgeEn;
                const savingsPct = Math.round(((offer.originalPrice - offer.price) / (offer.originalPrice || 1)) * 100);

                return (
                  <motion.div
                    key={offer.id}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    className="h-full"
                  >
                    <GlowingCard className="relative bg-zinc-950/70 border border-purple-900/20 hover:border-purple-500/30 rounded-3xl overflow-hidden flex flex-col h-full transition-all duration-300 group shadow-[0_20px_50px_rgba(0,0,0,0.5)] hover:shadow-purple-950/10 hover:translate-y-[-4px]">
                      {/* Banner Image - The absolute majority of the design */}
                      <div className="relative aspect-[3/4] w-full overflow-hidden bg-black shrink-0 border-b border-purple-900/10">
                      <img 
                        src={offer.imageUrl || 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800'} 
                        alt={title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                      
                      {/* Badge overlays */}
                      <div className="absolute top-4 left-4 z-10 flex flex-col gap-1.5">
                        {badge && (
                          <span className="px-3 py-1 text-[9px] font-black rounded-lg uppercase tracking-wider bg-purple-600 text-white shadow-lg shadow-purple-500/30">
                            {badge}
                          </span>
                        )}
                      </div>

                      <div className="absolute top-4 right-4 z-10">
                        <span className="text-[9px] font-mono font-bold bg-emerald-500 text-black px-2.5 py-1 rounded-lg uppercase tracking-wider shadow-lg">
                          -{savingsPct}% {language === 'ar' ? 'خصم' : 'OFF'}
                        </span>
                      </div>

                      <div className="absolute inset-0 bg-zinc-950/80" />
                    </div>

                    {/* Details section */}
                    <div className="p-6 flex flex-col flex-grow justify-between text-left">
                      <div>
                        {/* Name of the bundle */}
                        <h3 className="text-xl font-black tracking-tight text-white mb-2 line-clamp-2 leading-snug group-hover:text-purple-400 transition-colors uppercase">
                          {title}
                        </h3>

                        {/* Price Details */}
                        <div className="flex items-baseline gap-4 mt-6 flex-wrap">
                          <span className="text-sm sm:text-base line-through text-gray-500 font-semibold">
                            {offer.originalPrice?.toLocaleString()} {offer.currency}
                          </span>
                          <span className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                            {offer.price?.toLocaleString()} <span className="text-purple-400 text-xl font-black">{offer.currency}</span>
                          </span>
                        </div>
                      </div>

                      {/* 2 Buttons: Details & Claim Now */}
                      <div className="grid grid-cols-2 gap-3 mt-6 pt-4 border-t border-purple-900/10">
                        <SparkleButton
                          onClick={() => setSelectedOffer(offer)}
                          className="px-4 py-3 rounded-xl text-gray-300 font-extrabold text-[10px] sm:text-xs uppercase tracking-wider flex items-center justify-center"
                        >
                          {language === 'ar' ? 'تفاصيل العرض' : language === 'fr' ? 'Détails' : 'Details'}
                        </SparkleButton>

                        <RainbowButton
                          to={`/complete-order?offerId=${offer.id}`}
                          className="px-4 py-3 rounded-xl text-white font-extrabold text-[10px] sm:text-xs uppercase tracking-wider flex items-center justify-center gap-1.5"
                        >
                          <span>{language === 'ar' ? 'اشترك الآن' : language === 'fr' ? 'S\'inscrire' : 'Claim Now'}</span>
                        </RainbowButton>
                      </div>
                    </div>
                  </GlowingCard>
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
            <div className="fixed inset-0 bg-black/85 backdrop-blur-md cursor-pointer" onClick={() => setSelectedOffer(null)} />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative bg-zinc-950 border border-purple-900/20 rounded-xl p-6 sm:p-8 w-full max-w-lg shadow-2xl z-10 text-left max-h-[85vh] overflow-y-auto font-sans text-white"
            >
              <button 
                type="button"
                onClick={() => setSelectedOffer(null)} 
                className="absolute top-5 right-5 p-2 hover:bg-white/5 rounded-md text-gray-400 hover:text-white cursor-pointer transition-colors z-20"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden mb-6 border border-white/5">
                <img 
                  src={selectedOffer.imageUrl || 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800'} 
                  alt={language === 'ar' ? (selectedOffer.titleAr || selectedOffer.titleEn) : language === 'fr' ? (selectedOffer.titleFr || selectedOffer.titleEn) : selectedOffer.titleEn}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-zinc-950/60 flex items-end p-5">
                  <span className="px-3 py-1 text-[10px] font-black rounded-lg uppercase tracking-wider bg-purple-600 text-white shadow-lg">
                    {language === 'ar' ? (selectedOffer.badgeAr || selectedOffer.badgeEn) : language === 'fr' ? (selectedOffer.badgeFr || selectedOffer.badgeEn) : selectedOffer.badgeEn || 'Combo Saver'}
                  </span>
                </div>
              </div>

              <h3 className="text-xl font-black text-white tracking-tight mb-2 uppercase">
                {language === 'ar' ? (selectedOffer.titleAr || selectedOffer.titleEn) : language === 'fr' ? (selectedOffer.titleFr || selectedOffer.titleEn) : selectedOffer.titleEn}
              </h3>

              <p className="text-gray-400 text-xs sm:text-sm leading-relaxed mb-6">
                {language === 'ar' ? (selectedOffer.descriptionAr || selectedOffer.descriptionEn) : language === 'fr' ? (selectedOffer.descriptionFr || selectedOffer.descriptionEn) : selectedOffer.descriptionEn}
              </p>

              {/* Included courses checklist inside popup detail modal */}
              {selectedOffer.courseIds && selectedOffer.courseIds.length > 0 && (
                <div className="mb-6 p-4 bg-purple-950/25 border border-purple-900/20 rounded-2xl">
                  <h4 className="text-[10px] font-mono font-black text-purple-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" />
                    <span>
                      {language === 'ar' ? 'محتويات الباقة المدعومة:' : language === 'fr' ? 'Programmes inclus :' : 'Included Syllabus Modules:'}
                    </span>
                  </h4>
                  <div className="space-y-2">
                    {selectedOffer.courseIds.map((cid: string) => {
                      const matched = allCourses.find((c: any) => c.id === cid);
                      return matched ? (
                        <div key={cid} className="flex items-center gap-2.5">
                          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span className="text-xs text-gray-300 font-semibold truncate">
                            {matched.title}
                          </span>
                        </div>
                      ) : null;
                    })}
                  </div>
                </div>
              )}

              <div className="pt-5 border-t border-purple-900/10 flex items-center justify-between gap-4">
                <div className="flex flex-col">
                  <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">
                    {language === 'ar' ? 'السعر المخفض:' : language === 'fr' ? 'Prix Total :' : 'Promo price'}
                  </span>
                  <div className="text-2xl font-black text-purple-400 font-sans">
                    {selectedOffer.price?.toLocaleString()} {selectedOffer.currency}
                  </div>
                </div>

                <Link
                  to={`/complete-order?offerId=${selectedOffer.id}`}
                  onClick={() => setSelectedOffer(null)}
                  className="px-5 py-3.5 bg-purple-600 hover:bg-purple-500 text-white font-extrabold text-[10px] sm:text-xs uppercase tracking-wider rounded-xl shadow-lg transition-transform hover:-translate-y-0.5 inline-flex items-center gap-2"
                >
                  <span>{language === 'ar' ? 'سجل الآن' : language === 'fr' ? 'Claimer' : 'Claim now'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Featured Courses Preview */}
      <section className="py-12 bg-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-8">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">{t('courses.title')}</h2>
              <p className="text-gray-400">{t('courses.subtitle')}</p>
            </div>
            <Link to="/courses" className="text-purple-400 hover:text-purple-300 font-semibold flex items-center gap-1">
              {t('courses.seeAll')} <ArrowRight className={`w-4 h-4 ${language === 'ar' ? 'rotate-180' : ''}`} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {loading ? (
              <div className="col-span-3 flex justify-center py-20">
                <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : courses.length === 0 ? (
              <div className="col-span-3 text-center py-10 bg-zinc-900/30 rounded-2xl border border-dashed border-purple-900/20 max-w-4xl mx-auto w-full">
                <p className="text-gray-400">No courses available yet</p>
              </div>
            ) : (
              courses.map((course) => (
                <motion.div 
                  key={course.id}
                  whileHover={{ y: -8, scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  className="h-full"
                >
                  <GlowingCard className="bg-black border border-purple-900/20 rounded-2xl overflow-hidden group flex flex-col h-full">
                  {course.isComingSoon ? (
                    <div className="relative h-48 overflow-hidden block">
                      <img 
                        src={course.image} 
                        alt={course.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-[2px] z-10">
                        <div className="w-12 h-12 bg-black/60 border border-purple-500/30 rounded-full flex items-center justify-center shadow-2xl">
                          <Lock className="w-6 h-6 text-purple-400" />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <Link to={`/courses/${course.id}`} className="relative h-48 overflow-hidden block">
                      <img 
                        src={course.image} 
                        alt={course.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute top-4 left-4 flex flex-col gap-2 z-20">
                        <span className={`px-3 py-1 text-xs font-bold rounded-md uppercase tracking-wider backdrop-blur-md ${
                          (course.level || '').toLowerCase() === 'beginner' 
                            ? 'bg-green-500/10 border border-green-500/30 text-green-400' 
                            : (course.level || '').toLowerCase() === 'advanced'
                            ? 'bg-red-500/10 border border-red-500/30 text-red-400'
                            : 'bg-amber-500/10 border border-amber-500/30 text-amber-400'
                        }`}>
                          {course.level}
                        </span>
                        {course.duration && (
                          <span className="px-3 py-1 bg-black/60 backdrop-blur-md text-white text-xs font-bold rounded-md flex items-center gap-1.5 border border-white/5">
                            <Clock className="w-3 h-3 text-purple-400" /> {course.duration}
                          </span>
                        )}
                      </div>
                    </Link>
                  )}
                  <div className="p-6">
                    {course.isComingSoon ? (
                      <h3 className="text-xl font-bold mb-2 text-zinc-400 transition-colors">{course.title}</h3>
                    ) : (
                      <Link to={`/courses/${course.id}`}>
                        <h3 className="text-xl font-bold mb-2 group-hover:text-purple-400 transition-colors">{course.title}</h3>
                      </Link>
                    )}
                    <p className="text-gray-400 text-sm mb-4 line-clamp-2">{course.description}</p>
                    <div className="flex flex-col gap-4 mt-4 pt-4 border-t border-purple-900/10">
                      {course.isComingSoon ? (
                        <div className="flex items-center justify-between">
                          <span className="px-3.5 py-1.5 bg-purple-500/10 text-purple-400 text-[11px] font-bold uppercase tracking-wider rounded-lg border border-purple-500/25 max-w-max select-none shadow-sm flex items-center gap-1.5">
                            <span>🔮</span>
                            <span>{t('course.comingSoon')}</span>
                          </span>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] text-gray-500 font-black uppercase tracking-widest">Enrollment Fee</span>
                            <span className="text-2xl font-black text-white">
                              {course.price ? `${course.price.toLocaleString()} ${course.currency || 'DA'}` : 'Free'}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-2.5 w-full">
                            <SparkleButton 
                              to={`/courses/${course.id}`}
                              className="w-full px-3 py-2.5 text-white border border-purple-900/30 rounded-xl text-xs font-bold flex items-center justify-center whitespace-nowrap shrink-0"
                            >
                              {t('courses.details')}
                            </SparkleButton>
                            <RainbowButton 
                              to={`/payment?courseId=${course.id}`}
                              className="w-full px-3 py-2.5 text-white border border-purple-500/30 rounded-xl text-xs font-bold flex items-center justify-center whitespace-nowrap shrink-0"
                            >
                              {t('courses.getStarted')}
                            </RainbowButton>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </GlowingCard>
              </motion.div>
              ))
            )}
          </div>

          {/* Home statistics fall under the section of our courses */}
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-0 mt-12 border border-white/5 rounded-xl overflow-hidden glass-surface-dark"
          >
            {(statistics && statistics.length > 0 ? statistics : [
              { id: 'students', value: '610+', labelEn: 'Students', labelFr: 'Étudiants', labelAr: 'طالب', iconName: 'Users' },
              { id: 'courses', value: '3+', labelEn: 'Courses', labelFr: 'Cours', labelAr: 'دورات', iconName: 'BookOpen' },
              { id: 'workshops', value: '40+', labelEn: 'Free Workshops', labelFr: 'Ateliers gratuits', labelAr: 'ورشة عمل مجانية', iconName: 'Star' },
              { id: 'certified', value: '100%', labelEn: 'Certified', labelFr: 'Certifié', labelAr: 'معتمد', iconName: 'ShieldCheck' },
            ]).map((stat, i, arr) => {
              const IconComponent = (Icons as any)[stat.iconName || 'Users'] || Icons.Users;
              const label = language === 'ar' ? (stat.labelAr || stat.labelEn) : language === 'fr' ? (stat.labelFr || stat.labelEn) : stat.labelEn;
              return (
                <div key={stat.id || i} className={`p-10 text-center border-white/5 ${i !== arr.length - 1 ? 'md:border-r' : ''} ${i % 2 === 0 ? 'border-r md:border-r-0' : ''} ${i < 2 ? 'border-b md:border-b-0' : ''} hover:bg-white/5 transition-colors group`}>
                  <div className="flex justify-center mb-4">
                    <IconComponent className="w-6 h-6 text-purple-500 group-hover:scale-110 transition-transform" />
                  </div>
                  <div className="text-4xl font-black mb-2 tracking-tighter">{stat.value}</div>
                  <div className="text-micro text-gray-500">{label}</div>
                </div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 bg-transparent relative overflow-hidden border-t border-purple-900/10 scroll-mt-20">
        <div className="absolute inset-0 z-0 pointer-events-none">
          <div className="absolute top-1/3 -right-24 w-96 h-96 bg-purple-650/5 rounded-full blur-[140px]" />
          <div className="absolute bottom-10 -left-20 w-80 h-80 bg-purple-900/10 rounded-full blur-[130px]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Header pill & title */}
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-950/60 border border-purple-800/40 text-purple-300 text-xs font-mono font-bold uppercase tracking-widest mb-4">
              <Compass className="w-3.5 h-3.5 text-purple-400" />
              <span>{language === 'ar' ? 'عن أكاديمية Cutscene' : language === 'fr' ? 'À propos de Cutscene Academy' : 'About Cutscene Academy'}</span>
            </div>
            
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight mb-6">
              {language === 'ar' 
                ? 'الوجهة الأولى لاحتراف صناعة الفيديو السينمائي في الجزائر' 
                : language === 'fr' 
                ? 'La référence algérienne de la formation au montage cinématographique' 
                : 'Algeria\'s Premier Academy for Cinematic Video Storytelling'}
            </h2>
            
            <p className="text-gray-300 text-base sm:text-lg leading-relaxed font-light">
              {language === 'ar'
                ? 'تأسست Cutscene Academy على يد المخرج والمونتير أمين روابحية، بهدف سد الفجوة بين الشروحات العشوائية ومعايير الإنتاج الإعلاني والتجاري الحقيقي. نأخذك من الصفر حتى مرحلة تصدير أعمال تجذب عملاء حقيقيين.'
                : language === 'fr'
                ? 'Fondée par le monteur et réalisateur Amine Rouabhia, Cutscene Academy comble le fossé entre les tutoriels internet basiques et les standards de la production publicitaire professionnelle. Un apprentissage concret, de la première coupure jusqu\'aux clients réels.'
                : 'Founded by cinematic editor & director Amine Rouabhia, Cutscene Academy bridges the gap between basic video tutorials and commercial-tier production standards. We train passionate creators to think, cut, and monetize like seasoned industry professionals.'}
            </p>
          </div>

          {/* Grid Layout: Founder & Mission + 4 Core Pillars */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-14">
            {/* Left: Founder Spotlight Card */}
            <div className="lg:col-span-5 flex flex-col">
              <GlowingCard className="relative bg-zinc-950/80 border border-purple-900/30 rounded-3xl p-8 flex flex-col justify-between h-full overflow-hidden shadow-2xl">
                <div className="relative z-10 space-y-6">
                  <div className="flex items-center gap-4">
                    <img
                      src="https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=300&q=80"
                      alt="Amine Rouabhia"
                      className="w-18 h-18 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-purple-500/40 shadow-lg"
                    />
                    <div>
                      <h3 className="text-xl sm:text-2xl font-black text-white leading-tight">Amine Rouabhia</h3>
                      <p className="text-xs sm:text-sm text-purple-400 font-mono font-bold uppercase tracking-wider mt-0.5">
                        {language === 'ar' ? 'مؤسس الأكاديمية ومخرج محتوى' : language === 'fr' ? 'Fondateur & Réalisateur Vidéo' : 'Founder & Lead Cinematic Editor'}
                      </p>
                      <a 
                        href="https://www.instagram.com/cutscene.dz/" 
                        target="_blank" 
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-[11px] font-mono text-zinc-400 hover:text-white mt-1 transition-colors"
                      >
                        <span>@cutscene.dz</span>
                        <ExternalLink className="w-3 h-3 text-purple-400" />
                      </a>
                    </div>
                  </div>

                  <blockquote className="border-l-2 border-purple-500/50 pl-4 py-1 italic text-sm text-zinc-300 leading-relaxed font-serif">
                    {language === 'ar'
                      ? '«المونتاج ماشي مجرد ضغط على أزرار البرامج؛ المونتاج هو أنك تخلي المشاهد يحس بشعور حقيقي فكل ثانية ولقطة.»'
                      : language === 'fr'
                      ? '« Le montage ne consiste pas seulement à maîtriser des raccourcis logiciels ; il s\'agit de faire ressentir une émotion inattendue au spectateur, image par image. »'
                      : '"Cinematic editing is never about just pressing software buttons; it is about making an audience feel something authentic and compelling, frame by frame."'}
                  </blockquote>

                  <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                    {language === 'ar'
                      ? 'خبرة تزيد عن 8 سنوات في الإخراج التجاري، إنتاج محتوى الوثائقيات، وإعلانات السوشل ميديا. قام بتدريب أكثر من 610 طالب في جميع ولايات الجزائر على أحدث أساليب Adobe Premiere Pro و After Effects.'
                      : language === 'fr'
                      ? 'Plus de 8 ans d\'expérience dans la réalisation commerciale, les documentaires et les formats digitaux. Plus de 610 créateurs formés à travers toute l\'Algérie aux workflows Premiere Pro & After Effects.'
                      : 'Over 8 years directing commercial campaigns, brand narratives, and digital masterclasses. Having trained 610+ creators across Algeria and North Africa to master Adobe Premiere Pro and After Effects.'}
                  </p>
                </div>

                <div className="pt-6 mt-6 border-t border-purple-900/20 relative z-10 flex items-center justify-between gap-4 flex-wrap">
                  <div className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-purple-400" />
                    <span className="text-xs font-mono font-bold text-zinc-300">
                      {language === 'ar' ? 'شهادة معتمدة من الأكاديمية' : language === 'fr' ? 'Certificat vérifié Cutscene' : 'Cutscene Verified Certification'}
                    </span>
                  </div>
                  <Link
                    to="/support"
                    className="text-xs font-bold text-purple-400 hover:text-purple-300 flex items-center gap-1 transition-colors"
                  >
                    <span>{language === 'ar' ? 'تواصل مع المدرب' : language === 'fr' ? 'Contacter' : 'Get in Touch'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </GlowingCard>
            </div>

            {/* Right: 4 Core Pillars Grid */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Pillar 1 */}
              <div className="bg-zinc-950/70 border border-purple-900/25 rounded-2xl p-6 flex flex-col justify-between hover:border-purple-600/40 transition-all">
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-600/15 border border-purple-500/20 flex items-center justify-center text-purple-400">
                    <Film className="w-5 h-5" />
                  </div>
                  <h4 className="text-base sm:text-lg font-black text-white">
                    {language === 'ar' ? 'مشاريع واقعية ومواد خام حقيقية' : language === 'fr' ? 'Rushs réels & Projets Commerciaux' : 'Real Commercial Project Raws'}
                  </h4>
                  <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed font-light">
                    {language === 'ar'
                      ? 'ما نخدموش بلقطات مجانية مكررة؛ تتعلم على فيديوهات احترافية مصورة بكاميرات سينمائية مع مسارات صوتية ومخططات عمل حقيقية.'
                      : language === 'fr'
                      ? 'Pas de clips génériques : travaillez sur de vrais rushs RAW professionnels avec pistes audio multicanales et briefs de marques.'
                      : 'No generic stock footage. Practice with authentic multicamera RAW clips, multitrack foley stems, and real commercial client briefs.'}
                  </p>
                </div>
              </div>

              {/* Pillar 2 */}
              <div className="bg-zinc-950/70 border border-purple-900/25 rounded-2xl p-6 flex flex-col justify-between hover:border-purple-600/40 transition-all">
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-600/15 border border-purple-500/20 flex items-center justify-center text-purple-400">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <h4 className="text-base sm:text-lg font-black text-white">
                    {language === 'ar' ? 'تصحيح ومراجعة دقيقة للتمارين' : language === 'fr' ? 'Retours & Corrections Précises' : 'Direct Cut-by-Cut Mentorship'}
                  </h4>
                  <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed font-light">
                    {language === 'ar'
                      ? 'كل تمرين تقدمه يخضع للتقييم بالملاحظات الزمنية المحددة لتصحيح أخطاء الإيقاع، تدريج الألوان، وقواعد الانتقال.'
                      : language === 'fr'
                      ? 'Chaque devoir rendu reçoit une analyse détaillée avec points temporels pour perfectionner vos rythmes et vos découpes.'
                      : 'Every homework cut is evaluated with frame-specific feedback, identifying pacing flaws, audio mismatches, and visual rhythm.'}
                  </p>
                </div>
              </div>

              {/* Pillar 3 */}
              <div className="bg-zinc-950/70 border border-purple-900/25 rounded-2xl p-6 flex flex-col justify-between hover:border-purple-600/40 transition-all">
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-600/15 border border-purple-500/20 flex items-center justify-center text-purple-400">
                    <Layers className="w-5 h-5" />
                  </div>
                  <h4 className="text-base sm:text-lg font-black text-white">
                    {language === 'ar' ? 'شرح بالدارجة الجزائرية الواضحة' : language === 'fr' ? 'Pédagogie Native & Bilingue' : 'Native Darija & Global Standards'}
                  </h4>
                  <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed font-light">
                    {language === 'ar'
                      ? 'المصطلحات العالمية تشرح بدقة دون تعقيد فلسفي، بلغة يفهمها صانع المحتوى الجزائري والعربي وتطبق مباشرة على الشاشة.'
                      : language === 'fr'
                      ? 'Les concepts techniques les plus pointus sont vulgarisés clairement, combinant terminologie internationale et explication intuitive.'
                      : 'High-level cinematic concepts broken down without confusing academic jargon—combining global terms with native, intuitive delivery.'}
                  </p>
                </div>
              </div>

              {/* Pillar 4 */}
              <div className="bg-zinc-950/70 border border-purple-900/25 rounded-2xl p-6 flex flex-col justify-between hover:border-purple-600/40 transition-all">
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-600/15 border border-purple-500/20 flex items-center justify-center text-purple-400">
                    <Trophy className="w-5 h-5" />
                  </div>
                  <h4 className="text-base sm:text-lg font-black text-white">
                    {language === 'ar' ? 'خارطة طريق للعمل الحر والربح' : language === 'fr' ? 'Monétisation & Carrière Freelance' : 'Freelance & Career Monetization'}
                  </h4>
                  <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed font-light">
                    {language === 'ar'
                      ? 'كيف تسعّر خدماتك بالدينار وبالعملات الصعبة، كيف تتعامل مع العملاء، وكيف تصنع بورتفوليو احترافي يفتح لك أبواب التعاقد.'
                      : language === 'fr'
                      ? 'Apprenez à fixer vos tarifs en DZD et devises, à rédiger des contrats, et à monter un portfolio irrésistible pour décrocher des missions.'
                      : 'Actionable guidance on quoting rates in DZD/USD, pitching brands, contracts, client revisions, and launching your freelance studio.'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick CTA banner */}
          <div className="rounded-2xl border border-purple-900/30 bg-purple-950/20 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
            <div>
              <h4 className="text-lg sm:text-xl font-bold text-white mb-1">
                {language === 'ar' ? 'جاهز تبدأ رحلتك وتطور مهاراتك للمستوى الاحترافي؟' : language === 'fr' ? 'Prêt à propulser votre niveau de montage ?' : 'Ready to Elevate Your Editing Craft?'}
              </h4>
              <p className="text-xs sm:text-sm text-zinc-400">
                {language === 'ar' ? 'انضم إلى دورتنا الرائدة، واحصل على وصول مدى الحياة ومتابعة مباشرة.' : language === 'fr' ? 'Rejoignez nos programmes phares avec accès à vie et mentorat continu.' : 'Enroll in our flagship masterclass and unlock lifetime access with active mentor support.'}
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <SparkleButton to="/courses" className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider">
                {language === 'ar' ? 'استكشف الدورات' : language === 'fr' ? 'Voir les cours' : 'Browse Courses'}
              </SparkleButton>
              <Link to="/support" className="px-5 py-2.5 rounded-xl text-xs font-bold text-zinc-300 hover:text-white bg-zinc-900/80 hover:bg-zinc-800 border border-white/10 uppercase tracking-wider transition-colors">
                {language === 'ar' ? 'اتصل بنا' : language === 'fr' ? 'Contact' : 'Contact Us'}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Students Work Section */}
      <section id="students-work" className="py-12 bg-transparent relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full">
          <div className="absolute top-0 left-0 w-96 h-96 bg-purple-600/5 rounded-full blur-[120px]" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-900/5 rounded-full blur-[120px]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-10">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">{t('studentsWork.title')}</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              {t('studentsWork.subtitle')}
            </p>
          </div>

          <div className="space-y-12">
            {studentWorks.map((category, idx) => (
              <div key={category.courseId}>
                <div className="flex items-center justify-between gap-4 mb-8">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-purple-600/20 rounded-2xl flex items-center justify-center shrink-0">
                      <Video className="w-6 h-6 text-purple-500" />
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold">{category.courseTitle}</h3>
                  </div>
                  <div className="flex-grow h-px bg-purple-900/20" />
                  <Link
                    to="/student-work"
                    className="flex items-center gap-2 px-3 py-1.5 hover:bg-white/5 text-purple-400 hover:text-purple-300 font-bold text-xs sm:text-sm rounded-xl transition-all whitespace-nowrap cursor-pointer group shrink-0"
                  >
                    <span>See All</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {category.works.map((work: any) => (
                    <div 
                      key={work.id}
                      className="group"
                    >
                      <div 
                        onClick={() => work.videoUrl && setActiveVideoUrl(work.videoUrl)}
                        className={`relative aspect-video bg-zinc-900 rounded-2xl overflow-hidden border border-purple-900/20 group-hover:border-purple-500/50 transition-all shadow-xl ${work.videoUrl ? 'cursor-pointer' : ''}`}
                      >
                        <img 
                          src={work.thumbnail} 
                          alt={work.studentName}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          referrerPolicy="no-referrer"
                        />
                        {work.videoUrl && (
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10">
                            <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center shadow-2xl shadow-purple-600/40 transform hover:scale-115 transition-transform duration-300">
                              <Play className="w-6 h-6 text-white fill-current" />
                            </div>
                          </div>
                        )}
                        <div className="absolute bottom-0 left-0 right-0 p-4 bg-black/85 flex items-center gap-3 z-20">
                          <img
                            src={work.studentAvatar}
                            alt={work.studentName}
                            className="w-8 h-8 rounded-full object-cover border border-purple-500/30 shrink-0"
                            referrerPolicy="no-referrer"
                          />
                          <div>
                            <div className="text-xs font-bold text-white leading-tight">{work.studentName}</div>
                            <div className="text-[9px] text-purple-300 font-mono tracking-wider uppercase">Verified Scholar</div>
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

      {/* Video Overlay Modal */}
      {activeVideoUrl && (
        <div
          className="fixed inset-0 bg-black/95 backdrop-blur-md flex items-center justify-center p-4 z-[9999] flex-col"
        >
          <div className="relative w-full max-w-4xl aspect-video bg-zinc-950 rounded-2xl overflow-hidden border border-purple-900/40">
            <button
              onClick={() => setActiveVideoUrl(null)}
              className="absolute top-4 right-4 p-2 bg-black/60 hover:bg-black text-white rounded-md transition-all border border-white/10 z-50 cursor-pointer"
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
                title="Video Player"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
