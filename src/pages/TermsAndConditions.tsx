import { motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ARTICLES = [
  {
    title: 'Article 1 — Purpose',
    body: 'These Terms and Conditions govern the enrollment in and use of the recorded video editing course ("the Course") offered by Cutscene Academy ("the Academy"). By completing enrollment and paying the full fee, you signify consent to terms herein.',
  },
  {
    title: 'Article 2 — Access Requirements',
    body: 'Access to curriculum chapters, tutorial assets, software packages, and community channels requires successful verification of payment via Chargily Pay, BaridiMob, or CCP bank deposit. Verified students receive non-transferable individual access.',
  },
  {
    title: 'Article 3 — Intended Use / Scope',
    body: 'All training videos, sample directories, stock overlays, LUT presets, and instructor evaluations are provided exclusively for personal educational development. Commercial redistribution, resale, or group-sharing is strictly prohibited.',
  },
  {
    title: 'Article 4 — Academic Evaluations',
    body: 'Students must submit their assignments and project works directly through the dashboard. Instructors evaluate files sequentially; feedback cycles require up to 48 hours.',
  },
  {
    title: 'Article 5 — Account Security',
    body: 'Users are responsible for securing their account credentials. Sharing student logins terminates enrollment with no rights reserved for compensation.',
  },
  {
    title: 'Article 6 — Course Formats',
    body: 'Course curricula are delivered via hosted cloud streaming servers with no physical delivery elements required.',
  },
  {
    title: 'Article 7 — Intellectual Property',
    body: 'All materials inside are copyrighted. Screen scraping, unauthorized mirroring, or exporting resource templates without permission is forbidden.',
  },
  {
    title: 'Article 8 — Conduct and Discipline',
    body: 'Interaction within community servers and comment boards must remain respectful and professional. Harassment, spam, or offensive dialogue may result in account suspension.',
  },
  {
    title: 'Article 9 — Continuous Updating',
    body: 'The academy reserves the right to update software tools, replace presets, or refine assignments continuously to improve educational relevance.',
  },
  {
    title: 'Article 10 — System Demands',
    body: 'Students must own computing hardware capable of running the chosen editing software (such as Adobe Premiere Pro, After Effects, or DaVinci Resolve) to complete lesson targets.',
  },
  {
    title: 'Article 11 — Account Termination',
    body: 'Violators committing piracy or resource exploitation lose login access permanently upon assessment by administrators.',
  },
  {
    title: 'Article 12 — Jurisdiction & Contact',
    body: 'These terms are governed by applicable national regulations. Administrative enquiries are handled via our designated support channels.',
  },
];

export default function TermsAndConditions() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-transparent text-[var(--text-primary)] pt-28 sm:pt-32 pb-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => navigate(-1)}
          id="terms-back-btn"
          className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Go back</span>
        </button>

        <div className="mb-10">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[var(--text-primary)] mb-3">
            Terms &amp; Conditions
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
            Please read these terms carefully as they govern active usage of our learning platform.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="surface-card p-7 sm:p-10 space-y-7"
        >
          {ARTICLES.map((article) => (
            <section key={article.title} className="space-y-1.5">
              <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--accent-text)]">
                {article.title}
              </h2>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-[70ch]">
                {article.body}
              </p>
            </section>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
