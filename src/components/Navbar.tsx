import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, User, LayoutDashboard, Globe, Menu, X, Sun, Moon, Search, BookOpen, MessageSquare, FolderGit2, Film, CreditCard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { logout } from '../firebase';
import { useLanguage } from '../context/LanguageContext';
import { useSiteSettings } from '../context/SettingsContext';
import { useTheme } from '../context/ThemeContext';

export default function Navbar() {
  const { user, userProfile } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const { settings } = useSiteSettings();
  const { theme, toggleTheme } = useTheme();
  const isAdmin = userProfile?.role === 'admin';
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);

  const profileMenuRef = useRef<HTMLDivElement>(null);
  const langMenuRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const avatarUrl =
    userProfile?.photoURL ||
    userProfile?.avatar ||
    userProfile?.photoUrl ||
    user?.photoURL ||
    `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.uid}`;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
      if (langMenuRef.current && !langMenuRef.current.contains(event.target as Node)) {
        setIsLangMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
        setIsUserMenuOpen(false);
        setIsLangMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }
  }, [isSearchOpen]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const allNavLinks = [
    { name: t('nav.home') || 'Discover', path: '/', visible: true },
    { name: t('nav.courses') || 'Classroom', path: '/courses', visible: true },
    { name: t('nav.community') || 'Community', path: '/community', visible: settings.isCommunityVisible },
    { name: t('nav.plans') || 'Plans', path: '/plans', visible: settings.isPlansVisible },
    { name: t('nav.resources') || 'Resources', path: '/resources', visible: settings.isResourcesVisible !== false },
    { name: t('nav.contact') || 'Support', path: '/support', visible: true },
  ];

  const navLinks = allNavLinks.filter((link) => link.visible);

  const quickSearchItems = [
    { title: 'Classroom & Masterclasses', path: '/courses', icon: BookOpen, category: 'Learning' },
    { title: 'Community Feed & Discussions', path: '/community', icon: MessageSquare, category: 'Community' },
    { title: 'Editing Resources & LUTs', path: '/resources', icon: FolderGit2, category: 'Vault' },
    { title: 'Student Works & Showcases', path: '/student-work', icon: Film, category: 'Showcase' },
    { title: 'Membership & Pricing Plans', path: '/plans', icon: CreditCard, category: 'Plans' },
  ];

  const filteredItems = quickSearchItems.filter(
    (item) =>
      !searchQuery ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/90 backdrop-blur-md text-[var(--text-primary)] transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-4">
            <div className="flex items-center gap-7 min-w-0">
              <Link
                to="/"
                className="flex items-center gap-2.5 shrink-0 group"
                onClick={() => setIsOpen(false)}
              >
                <img
                  src="https://i.imgur.com/GbSMeSE.png"
                  alt="Cutscene Academy Logo"
                  className="w-8 h-8 object-cover rounded-lg border border-[var(--border-subtle)]"
                />
                <span className="font-display text-lg font-extrabold tracking-tight leading-none text-[var(--text-primary)] whitespace-nowrap">
                  Cutscene
                </span>
              </Link>

              <div className="hidden md:flex items-center gap-0.5">
                {navLinks.map((link) => (
                  <NavLink
                    key={link.path}
                    to={link.path}
                    onClick={() => setIsOpen(false)}
                    className={({ isActive }) =>
                      `px-3 py-1.5 rounded-lg text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'text-[var(--accent-text)] bg-[var(--accent-soft)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                      }`
                    }
                  >
                    {link.name}
                  </NavLink>
                ))}
              </div>
            </div>

            <div className="hidden md:flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsSearchOpen(true)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
                title="Search Cutscene (⌘K)"
              >
                <Search className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                <span>Search</span>
                <kbd className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-[var(--bg-elevated)] text-[var(--text-muted)] border border-[var(--border-subtle)]">
                  ⌘K
                </kbd>
              </button>

              <div className="relative" ref={langMenuRef}>
                <button
                  type="button"
                  onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
                  title="Change Language"
                  aria-expanded={isLangMenuOpen}
                >
                  <Globe className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                  <span className="text-[11px] uppercase font-mono font-semibold">{language}</span>
                </button>

                {isLangMenuOpen && (
                  <div className="absolute end-0 mt-2 py-1 px-1 w-28 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-lg z-50 flex flex-col gap-0.5">
                    {(['en', 'fr', 'ar'] as const).map((lang) => (
                      <button
                        type="button"
                        key={lang}
                        onClick={() => {
                          setLanguage(lang);
                          setIsLangMenuOpen(false);
                        }}
                        className={`px-3 py-1.5 text-start text-xs font-semibold rounded-lg transition-colors flex items-center justify-between ${
                          language === lang
                            ? 'bg-[var(--accent)] text-white keep-white'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                        }`}
                      >
                        <span className="uppercase">{lang}</span>
                        {language === lang && <span className="w-1.5 h-1.5 rounded-full bg-white block" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={toggleTheme}
                className="p-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors flex items-center justify-center shrink-0"
                title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
                aria-label="Toggle light and dark mode"
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4 text-[var(--text-secondary)]" />
                )}
              </button>

              {user ? (
                <div className="relative flex items-center ms-1 ps-2.5 border-s border-[var(--border-subtle)]" ref={profileMenuRef}>
                  {isUserMenuOpen && (
                    <div className="absolute end-0 top-full mt-2 w-56 flex flex-col gap-0.5 p-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xl z-50">
                      <div className="px-3 py-2 border-b border-[var(--border-subtle)] mb-1">
                        <div className="text-xs font-bold truncate text-[var(--text-primary)]">
                          {userProfile?.displayName || user?.displayName || 'Student'}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)] truncate">{user?.email}</div>
                      </div>

                      <NavLink
                        to="/dashboard"
                        onClick={() => setIsUserMenuOpen(false)}
                        className={({ isActive }) =>
                          `flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors w-full text-start ${
                            isActive
                              ? 'text-[var(--accent-text)] bg-[var(--accent-soft)]'
                              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                          }`
                        }
                      >
                        <LayoutDashboard className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0" />
                        <span>{t('nav.dashboard')}</span>
                      </NavLink>

                      <NavLink
                        to="/profile"
                        onClick={() => setIsUserMenuOpen(false)}
                        className={({ isActive }) =>
                          `flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors w-full text-start ${
                            isActive
                              ? 'text-[var(--accent-text)] bg-[var(--accent-soft)]'
                              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                          }`
                        }
                      >
                        <User className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0" />
                        <span>{t('nav.profile')}</span>
                      </NavLink>

                      {isAdmin && (
                        <NavLink
                          to="/admin"
                          onClick={() => setIsUserMenuOpen(false)}
                          className={({ isActive }) =>
                            `flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors w-full text-start ${
                              isActive
                                ? 'bg-[var(--accent)] text-white keep-white'
                                : 'text-[var(--accent-text)] bg-[var(--accent-soft)] hover:opacity-90'
                            }`
                          }
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" />
                          <span>Admin Console</span>
                        </NavLink>
                      )}

                      <div className="border-t border-[var(--border-subtle)] my-1" />

                      <button
                        type="button"
                        onClick={() => {
                          handleLogout();
                          setIsUserMenuOpen(false);
                        }}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-[var(--text-secondary)] hover:text-red-500 hover:bg-red-500/10 transition-colors w-full text-start"
                      >
                        <LogOut className="w-3.5 h-3.5 shrink-0" />
                        <span>{t('nav.logout')}</span>
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="relative rounded-full focus-visible:outline-2 focus-visible:outline-[var(--accent)] shrink-0"
                    title="Open Account Menu"
                    aria-expanded={isUserMenuOpen}
                  >
                    <img
                      src={avatarUrl}
                      alt="Profile Avatar"
                      className="w-8 h-8 rounded-full object-cover border border-[var(--border-strong)]"
                      referrerPolicy="no-referrer"
                    />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 ms-1 ps-2.5 border-s border-[var(--border-subtle)]">
                  <NavLink
                    to="/login"
                    className="px-3 py-1.5 text-[13px] font-semibold rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors whitespace-nowrap"
                  >
                    {t('nav.login')}
                  </NavLink>
                  <NavLink
                    to="/plans"
                    className="btn-primary px-3.5 py-1.5 text-[13px] whitespace-nowrap keep-white"
                  >
                    Join Academy
                  </NavLink>
                </div>
              )}
            </div>

            <div className="flex md:hidden items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsSearchOpen(true)}
                className="p-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                aria-label="Search"
              >
                <Search className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                className="p-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                aria-label="Toggle Theme"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="p-2 rounded-lg text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
                aria-label="Toggle Menu"
              >
                {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {isOpen && (
            <div className="md:hidden py-4 border-t border-[var(--border-subtle)] flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                {navLinks.map((link) => (
                  <NavLink
                    key={link.path}
                    to={link.path}
                    onClick={() => setIsOpen(false)}
                    className={({ isActive }) =>
                      `transition-colors font-semibold text-sm py-2.5 px-3 rounded-lg flex items-center justify-between ${
                        isActive
                          ? 'bg-[var(--accent)] text-white keep-white'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                      }`
                    }
                  >
                    <span>{link.name}</span>
                  </NavLink>
                ))}
                {isAdmin && (
                  <NavLink
                    to="/admin"
                    onClick={() => setIsOpen(false)}
                    className="transition-colors font-semibold text-sm flex items-center gap-2 py-2.5 px-3 text-[var(--accent-text)] bg-[var(--accent-soft)] rounded-lg"
                  >
                    Admin Console
                  </NavLink>
                )}
              </div>

              <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5">
                  {(['en', 'fr', 'ar'] as const).map((lang) => (
                    <button
                      type="button"
                      key={lang}
                      onClick={() => setLanguage(lang)}
                      className={`px-2.5 py-1 text-xs font-mono font-bold rounded-md uppercase ${
                        language === lang
                          ? 'bg-[var(--accent)] text-white keep-white'
                          : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>

                {user ? (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="text-xs font-semibold text-red-500 hover:underline"
                  >
                    {t('nav.logout') || 'Log out'}
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <NavLink
                      to="/login"
                      onClick={() => setIsOpen(false)}
                      className="text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] px-2 py-1"
                    >
                      {t('nav.login') || 'Log in'}
                    </NavLink>
                    <NavLink
                      to="/plans"
                      onClick={() => setIsOpen(false)}
                      className="btn-primary px-3 py-1.5 text-xs keep-white"
                    >
                      Join Academy
                    </NavLink>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </nav>

      {isSearchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setIsSearchOpen(false)}
          />
          <div className="relative w-full max-w-xl rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xl overflow-hidden z-10">
            <div className="flex items-center px-4 border-b border-[var(--border-subtle)]">
              <Search className="w-4 h-4 text-[var(--text-muted)] shrink-0 me-3" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search masterclasses, discussions, resources..."
                className="w-full py-3.5 bg-transparent text-sm font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="p-2 max-h-80 overflow-y-auto">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] px-3 py-2 font-semibold">
                Quick Navigation
              </div>
              <div className="space-y-0.5">
                {filteredItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      type="button"
                      key={item.path}
                      onClick={() => {
                        navigate(item.path);
                        setIsSearchOpen(false);
                      }}
                      className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-start text-sm hover:bg-[var(--bg-elevated)] transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-1.5 rounded-lg bg-[var(--accent-soft)] text-[var(--accent-text)]">
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="font-semibold text-[var(--text-primary)]">{item.title}</span>
                      </div>
                      <span className="text-[11px] font-mono text-[var(--text-muted)]">{item.category}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="px-4 py-2.5 bg-[var(--bg-elevated)] border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span>
                Press <kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] font-mono text-[10px]">ESC</kbd> to close
              </span>
              <span>Cutscene Academy</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
