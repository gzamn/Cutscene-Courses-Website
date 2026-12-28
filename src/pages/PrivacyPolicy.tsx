import { motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const PRIVACY_ARTICLES = [
  {
    title: 'Article 1 — Data Collection',
    body: 'We collect basic registration details: your full name, email address, phone number, and payment verification information under HTTPS encryption.',
  },
  {
    title: 'Article 2 — Usage Framework',
    body: 'User details are used solely to process enrollment and support accounts. Billing records are stored securely in Cloud Firestore partitions.',
  },
  {
    title: 'Article 3 — Third-Party Disclosure',
    body: 'The academy does not trade, rent, or distribute personal information to third parties or marketing brokers.',
  },
  {
    title: 'Article 4 — Storage Life',
    body: 'Account data remains active during your course usage or until removal is requested.',
  },
];

const REFUND_ARTICLES = [
  {
    title: 'Article 5 — Service Nature',
    body: 'All items sold inside the Academy (including pre-recorded lectures, software packages, LUT bundles, sound effects libraries, and overlays) are digital goods. Once payment is verified and access is unlocked, refunds are excluded.',
  },
  {
    title: 'Article 6 — Refund Window',
    body: 'If your purchase receipt is still pending verification and you choose to cancel, you may request deletion. Once an administrator unlocks the course, cancellations become void.',
  },
  {
    title: 'Article 7 — Payment Rejections',
    body: 'If a submitted receipt contains invalid details, incorrect accounts, or unreadable images, our team will reject it and ask for a valid replacement.',
  },
  {
    title: 'Article 8 — Administrative Decisions',
    body: 'Verification rulings made by system administrators regarding receipt accuracy are final.',
  },
];

export default function PrivacyPolicy() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-transparent text-[var(--text-primary)] pt-28 sm:pt-32 pb-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => navigate(-1)}
          id="privacy-back-btn"
          className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Go back</span>
        </button>

        <div className="mb-10">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[var(--text-primary)] mb-3">
            Privacy &amp; Refund Policy
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
            Review how your profile details are handled and our refund policies before completing a purchase.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="surface-card p-7 sm:p-10 space-y-10"
        >
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-[var(--text-primary)] border-b border-[var(--border-subtle)] pb-3">
              Part I — Privacy Directive
            </h2>
            {PRIVACY_ARTICLES.map((article) => (
              <section key={article.title} className="space-y-1.5">
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--accent-text)]">
                  {article.title}
                </h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-[70ch]">
                  {article.body}
                </p>
              </section>
            ))}
          </div>

          <div className="space-y-6">
            <h2 className="text-xl font-bold text-[var(--text-primary)] border-b border-[var(--border-subtle)] pb-3">
              Part II — Refund Directives
            </h2>
            {REFUND_ARTICLES.map((article) => (
              <section key={article.title} className="space-y-1.5">
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--accent-text)]">
                  {article.title}
                </h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-[70ch]">
                  {article.body}
                </p>
              </section>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
