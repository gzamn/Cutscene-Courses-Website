import { Link } from 'react-router-dom';
import { Mail, Instagram, Music, Phone, MessageCircle } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] py-14 transition-colors duration-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2.5 mb-4">
              <img
                src="https://i.imgur.com/GbSMeSE.png"
                alt="Cutscene Academy Logo"
                className="w-7 h-7 object-cover rounded-lg border border-[var(--border-subtle)]"
              />
              <span className="font-display text-base font-extrabold tracking-tight text-[var(--text-primary)]">
                Cutscene Academy
              </span>
            </div>
            <p className="text-sm text-[var(--text-secondary)] max-w-sm leading-relaxed">
              Empowering the next generation of Algerian filmmakers, commercial editors, and motion designers with practical, studio-grade education.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider mb-4 text-[var(--text-primary)]">
              Platform
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/community" className="text-[var(--text-secondary)] hover:text-[var(--accent-text)] transition-colors">
                  Community
                </Link>
              </li>
              <li>
                <Link to="/courses" className="text-[var(--text-secondary)] hover:text-[var(--accent-text)] transition-colors">
                  Classroom
                </Link>
              </li>
              <li>
                <Link to="/community?tab=schedule" className="text-[var(--text-secondary)] hover:text-[var(--accent-text)] transition-colors">
                  Live Workshops
                </Link>
              </li>
              <li>
                <Link to="/resources" className="text-[var(--text-secondary)] hover:text-[var(--accent-text)] transition-colors">
                  Asset Vault
                </Link>
              </li>
              <li>
                <Link to="/support" className="text-[var(--text-secondary)] hover:text-[var(--accent-text)] transition-colors">
                  Contact &amp; Support
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider mb-4 text-[var(--text-primary)]">
              Connect
            </h3>
            <div className="flex flex-col gap-4">
              <div className="flex gap-2">
                <a
                  href="mailto:cutscenedz@gmail.com"
                  className="p-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                  title="Email"
                  aria-label="Email Cutscene Academy"
                >
                  <Mail className="w-4 h-4" />
                </a>
                <a
                  href="https://wa.me/213793193921"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                  title="WhatsApp"
                  aria-label="Contact on WhatsApp"
                >
                  <MessageCircle className="w-4 h-4" />
                </a>
                <a
                  href="https://www.instagram.com/cutscene.dz/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                  title="Instagram"
                  aria-label="Follow on Instagram"
                >
                  <Instagram className="w-4 h-4" />
                </a>
                <a
                  href="https://www.tiktok.com/@cutscene.dz"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                  title="TikTok"
                  aria-label="Follow on TikTok"
                >
                  <Music className="w-4 h-4" />
                </a>
              </div>
              <a
                href="tel:0793193921"
                className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-[var(--accent-text)] transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                <span className="font-mono tabular-nums">07 93 19 39 21</span>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--text-muted)]">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
            <span>© {new Date().getFullYear()} Cutscene Academy. All rights reserved.</span>
            <span>·</span>
            <Link to="/terms-and-conditions" className="hover:text-[var(--text-primary)] transition-colors">
              Terms
            </Link>
            <span>·</span>
            <Link to="/privacy-policy" className="hover:text-[var(--text-primary)] transition-colors">
              Privacy
            </Link>
          </div>
          <Link to="/support" className="font-semibold text-[var(--text-secondary)] hover:text-[var(--accent-text)] transition-colors">
            Need assistance? Contact support
          </Link>
        </div>
      </div>
    </footer>
  );
}
