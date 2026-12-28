import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Sparkles,
  Search,
  ExternalLink,
  HelpCircle,
  Loader2,
  Globe,
  BookOpen,
  Film,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { db, handleFirestoreError, OperationType, collection, addDoc, getDocs } from '../firebase';

interface UsefulResource {
  id: string;
  name: string;
  description: string;
  category: string;
  logoUrl: string;
  url: string;
  order: number;
  active: boolean;
}

const DEFAULT_RESOURCES = [
  {
    name: 'Pexels Free Stock Footage',
    description: 'The best free stock videos, clips, and footage shared by the talented Pexels community.',
    category: 'Free Stock Footage',
    logoUrl: 'https://images.unsplash.com/photo-1536240478700-b869070f9279?q=80&w=200&auto=format&fit=crop',
    url: 'https://www.pexels.com/videos/',
    active: true,
    order: 1,
  },
  {
    name: 'Adobe Firefly',
    description: 'Use generative AI and simple text prompts to create creative variations, vectors, and effects.',
    category: 'AI Tools',
    logoUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=200&auto=format&fit=crop',
    url: 'https://firefly.adobe.com/',
    active: true,
    order: 2,
  },
  {
    name: 'DaVinci Resolve Training',
    description: 'Official Blackmagic Design interactive lessons, training books, and certification resources.',
    category: 'Learning Resources',
    logoUrl: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?q=80&w=200&auto=format&fit=crop',
    url: 'https://www.blackmagicdesign.com/products/davinciresolve/training',
    active: true,
    order: 3,
  },
  {
    name: 'Mixkit Asset Hub',
    description: 'Free assets for your next video project: Premiere Pro templates, transitions, sound effects, and stock music.',
    category: 'Free Stock Footage',
    logoUrl: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?q=80&w=200&auto=format&fit=crop',
    url: 'https://mixkit.co/',
    active: true,
    order: 4,
  },
];

export default function Resources() {
  const { language } = useLanguage();

  const [resources, setResources] = useState<UsefulResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const langText = {
    title: {
      en: 'Useful Resources',
      fr: 'Ressources Utiles',
      ar: 'المصادر المفيدة',
    },
    subtitle: {
      en: 'A curated catalog of external assets, creative utilities, and training portals for editors and designers.',
      fr: "Un catalogue sélectionné d'actifs externes, d'utilitaires créatifs et de portails de formation.",
      ar: 'دليل منسق بعناية من الملفات الخارجية والأدوات الإبداعية ومواقع التدريب.',
    },
    searchPlaceholder: {
      en: 'Search resources...',
      fr: 'Rechercher des ressources...',
      ar: 'ابحث في المصادر...',
    },
    visitBtn: {
      en: 'Visit Website',
      fr: 'Visiter',
      ar: 'زيارة الموقع',
    },
    allCategories: {
      en: 'All',
      fr: 'Tout',
      ar: 'الكل',
    },
  };

  const getL = (key: keyof typeof langText) =>
    langText[key][language as 'en' | 'fr' | 'ar'] || langText[key].en;

  useEffect(() => {
    const fetchResources = async () => {
      setLoading(true);
      try {
        const querySnapshot = await getDocs(collection(db, 'useful_resources'));
        let list = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as UsefulResource[];

        if (list.length === 0) {
          for (const item of DEFAULT_RESOURCES) {
            try {
              await addDoc(collection(db, 'useful_resources'), {
                ...item,
                createdAt: new Date().toISOString(),
              });
            } catch (seedErr) {
              console.warn('Auto-seeding resources failed (expected for non-admins):', seedErr);
            }
          }
          const seededSnapshot = await getDocs(collection(db, 'useful_resources'));
          list = seededSnapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          })) as UsefulResource[];
        }

        list.sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
        setResources(list.filter((r) => r.active !== false));
      } catch (err: any) {
        console.error('Failed to load useful resources:', err);
        handleFirestoreError(err, OperationType.LIST, 'useful_resources');
      } finally {
        setLoading(false);
      }
    };

    fetchResources();
  }, []);

  const categories = ['All', ...Array.from(new Set(resources.map((r) => r.category)))];

  const filteredResources = resources.filter((resource) => {
    if (!resource) return false;
    const matchesCategory = selectedCategory === 'All' || resource.category === selectedCategory;
    const q = (searchQuery || '').toLowerCase();
    return (
      matchesCategory &&
      ((resource.name || '').toLowerCase().includes(q) ||
        (resource.description || '').toLowerCase().includes(q) ||
        (resource.category || '').toLowerCase().includes(q))
    );
  });

  const getCategoryIcon = (category: string) => {
    switch ((category || '').toLowerCase()) {
      case 'ai tools':
        return <Sparkles className="w-3.5 h-3.5 text-[var(--accent-text)]" />;
      case 'free stock footage':
        return <Film className="w-3.5 h-3.5 text-[var(--accent-text)]" />;
      case 'learning resources':
        return <BookOpen className="w-3.5 h-3.5 text-[var(--accent-text)]" />;
      default:
        return <Globe className="w-3.5 h-3.5 text-[var(--accent-text)]" />;
    }
  };

  return (
    <div className="min-h-screen bg-transparent text-[var(--text-primary)] pt-28 sm:pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-[var(--text-primary)] tracking-tight mb-3">
            {getL('title')}
          </h1>
          <p className="text-[var(--text-secondary)] text-base sm:text-lg leading-relaxed">
            {getL('subtitle')}
          </p>
        </div>

        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 pb-6 mb-10 border-b border-[var(--border-subtle)]">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((category) => (
              <button
                type="button"
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`py-2 px-3.5 rounded-lg text-xs font-semibold transition-colors ${
                  selectedCategory === category
                    ? 'bg-[var(--accent)] text-white keep-white'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                }`}
              >
                {category === 'All' ? getL('allCategories') : category}
              </button>
            ))}
          </div>

          <div className="relative md:w-72 w-full">
            <Search className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={getL('searchPlaceholder')}
              className="surface-input w-full ps-10 pe-4 py-2.5 text-sm"
            />
          </div>
        </div>

        {loading ? (
          <div className="py-24 flex justify-center">
            <Loader2 className="w-8 h-8 text-[var(--accent-text)] animate-spin" />
          </div>
        ) : filteredResources.length === 0 ? (
          <div className="text-center py-16 surface-card max-w-md mx-auto">
            <HelpCircle className="w-10 h-10 text-[var(--text-muted)] mx-auto mb-3" />
            <p className="text-[var(--text-primary)] font-semibold">No resources match your search.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredResources.map((resource, i) => (
              <motion.div
                key={resource.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04, duration: 0.25 }}
                className="surface-card p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5 justify-between"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
                    <img
                      src={resource.logoUrl}
                      alt={resource.name}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  <div className="min-w-0 space-y-1.5">
                    <h2 className="font-bold text-base text-[var(--text-primary)] leading-snug">
                      {resource.name}
                    </h2>
                    <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-text)]">
                      {getCategoryIcon(resource.category)}
                      <span>{resource.category}</span>
                    </div>
                    <p className="text-[var(--text-secondary)] text-sm leading-relaxed">
                      {resource.description}
                    </p>
                  </div>
                </div>

                <a
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary w-full sm:w-auto py-2.5 px-4 text-xs inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <span>{getL('visitBtn')}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
