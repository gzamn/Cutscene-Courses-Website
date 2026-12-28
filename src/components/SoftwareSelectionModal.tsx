import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Check, Lock } from 'lucide-react';
import { CourseSoftwareOption } from '../types';
import { useLanguage } from '../context/LanguageContext';

export const DEFAULT_SOFTWARE_OPTIONS: CourseSoftwareOption[] = [
  {
    id: 'premiere',
    title: 'Adobe Premiere Pro',
    imageUrl: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=300&q=80',
    status: 'available',
  },
  {
    id: 'davinci',
    title: 'DaVinci Resolve',
    imageUrl: 'https://images.unsplash.com/photo-1536240478700-b869070f9279?auto=format&fit=crop&w=300&q=80',
    status: 'coming_soon',
  },
  {
    id: 'capcut',
    title: 'CapCut',
    imageUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=300&q=80',
    status: 'coming_soon',
  },
];

interface SoftwareSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (softwareId: string, option: CourseSoftwareOption) => void;
  courseTitle?: string;
  options?: CourseSoftwareOption[];
  initialSelectedId?: string;
}

export function SoftwareSelectionModal({
  isOpen,
  onClose,
  onConfirm,
  courseTitle,
  options,
  initialSelectedId,
}: SoftwareSelectionModalProps) {
  const { language } = useLanguage();
  const softwareList = options && options.length > 0 ? options : DEFAULT_SOFTWARE_OPTIONS;

  const [selectedId, setSelectedId] = useState<string>(initialSelectedId || '');

  useEffect(() => {
    if (initialSelectedId) {
      setSelectedId(initialSelectedId);
    } else {
      setSelectedId('');
    }
  }, [initialSelectedId, isOpen]);

  if (!isOpen) return null;

  const selectedOption = softwareList.find((opt) => opt.id === selectedId);
  const isConfirmDisabled = !selectedId || selectedOption?.status === 'coming_soon';

  const handleSelect = (option: CourseSoftwareOption) => {
    if (option.status === 'coming_soon') return;
    setSelectedId(option.id);
  };

  const handleConfirm = () => {
    if (isConfirmDisabled || !selectedOption) return;
    onConfirm(selectedId, selectedOption);
  };

  const titleText =
    language === 'ar'
      ? 'اختر برنامج المونتاج الخاص بك'
      : language === 'fr'
      ? 'Choisissez votre logiciel de montage'
      : 'Choose Your Editing Software';

  const subtitleText =
    language === 'ar'
      ? 'اختر البرنامج الذي ترغب في التعلم عليه لمتابعة الدروس المخصصة له.'
      : language === 'fr'
      ? 'Sélectionnez le logiciel sur lequel vous souhaitez suivre le cours.'
      : courseTitle
      ? `Select the editing program for ${courseTitle}.`
      : 'Select the program you want to learn with to continue to your customized sessions.';

  const confirmText =
    language === 'ar'
      ? 'تأكيد والمتابعة'
      : language === 'fr'
      ? 'Confirmer et continuer'
      : 'Confirm & Continue';
  const comingSoonText = language === 'ar' ? 'قريباً' : language === 'fr' ? 'Bientôt' : 'Coming Soon';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-lg bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-2xl p-6 sm:p-8 shadow-2xl z-10 text-[var(--text-primary)]"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="absolute top-5 end-5 p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="text-center mb-7 pe-6 ps-6">
            <h2 className="text-2xl font-extrabold text-[var(--text-primary)] tracking-tight mb-2">
              {titleText}
            </h2>
            <p className="text-sm text-[var(--text-secondary)] max-w-sm mx-auto leading-relaxed">
              {subtitleText}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-7">
            {softwareList.map((option) => {
              const isSelected = selectedId === option.id;
              const isComingSoon = option.status === 'coming_soon';

              return (
                <button
                  type="button"
                  key={option.id}
                  onClick={() => handleSelect(option)}
                  disabled={isComingSoon}
                  className={`flex flex-col items-center group transition-opacity ${
                    isComingSoon ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'
                  }`}
                >
                  <div
                    className={`relative w-full aspect-square max-w-[120px] rounded-xl overflow-hidden bg-[var(--bg-elevated)] border-2 transition-colors ${
                      isSelected
                        ? 'border-[var(--accent)]'
                        : 'border-[var(--border-subtle)] group-hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <img
                      src={option.imageUrl}
                      alt={option.title}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />

                    {isSelected && (
                      <div className="absolute inset-0 bg-[var(--accent)]/35 flex items-center justify-center">
                        <div className="w-8 h-8 rounded-full bg-[var(--accent)] text-white flex items-center justify-center keep-white">
                          <Check className="w-4 h-4 stroke-[3]" />
                        </div>
                      </div>
                    )}

                    {isComingSoon && (
                      <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center p-1 text-center keep-white">
                        <Lock className="w-4 h-4 text-white mb-1" />
                        <span className="text-[10px] font-semibold text-white">{comingSoonText}</span>
                      </div>
                    )}
                  </div>

                  <span
                    className={`mt-2.5 text-xs font-semibold text-center line-clamp-1 ${
                      isSelected ? 'text-[var(--accent-text)]' : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {option.title}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={isConfirmDisabled}
            onClick={handleConfirm}
            className="btn-primary w-full py-3.5 text-sm flex items-center justify-center gap-2 keep-white"
          >
            <span>{confirmText}</span>
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
