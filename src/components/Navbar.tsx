import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, User, LayoutDashboard, Globe, Menu, X, Sun, Moon } from 'lucide-react';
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
  
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const langMenuRef = useRef<HTMLDivElement>(null);

  const avatarUrl = userProfile?.photoURL || userProfile?.avatar || userProfile?.photoUrl || user?.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.uid}`;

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

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const handleNavClick = (path: string) => {
    setIsOpen(false);
    if (path === '/#about') {
      if (window.location.pathname === '/') {
        const element = document.getElementById('about');
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      } else {
        navigate('/#about');
      }
    }
  };

  // Nav links: Store is hidden, About is between Resources and Contact
  const allNavLinks = [
    { name: t('nav.home'), path: '/', visible: true },
    { name: t('nav.courses'), path: '/courses', visible: true },
    { name: t('nav.community'), path: '/community', visible: settings.isCommunityVisible },
    { name: t('nav.plans'), path: '/plans', visible: settings.isPlansVisible },
    { name: t('nav.resources'), path: '/resources', visible: settings.isResourcesVisible !== false },
    { name: t('nav.about'), path: '/#about', visible: true },
    { name: t('nav.contact'), path: '/support', visible: true },
  ];

  const navLinks = allNavLinks.filter((link) => link.visible);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 border-b ${
      theme === 'dark'
        ? 'glass-surface-dark border-purple-900/30'
        : 'bg-white/85 backdrop-blur-xl border-purple-200/60 shadow-xs'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between py-4">
          <div className="flex items-center gap-10">
            <Link to="/" className="flex items-center gap-3 group shrink-0" onClick={() => setIsOpen(false)}>
              <img 
                src="https://i.imgur.com/GbSMeSE.png" 
                alt="Cutscene Logo" 
                className="w-9 h-9 object-cover rounded-xl group-hover:scale-105 transition-transform"
              />
              <div className="flex flex-col">
                <span className={`text-xl font-black tracking-tighter leading-none transition-colors ${
                  theme === 'dark' ? 'text-white' : 'text-[#1a0b2e]'
                }`}>
                  CUTSCENE
                </span>
                <span className="text-micro text-purple-500 font-bold">Academy</span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <div className="hidden md:flex items-center gap-6">
              {navLinks.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  onClick={() => handleNavClick(link.path)}
                  className={({ isActive }) => 
                    `transition-colors font-semibold whitespace-nowrap text-sm sm:text-base flex items-center gap-1.5 ${
                      isActive 
                        ? 'text-purple-600 font-bold' 
                        : theme === 'dark'
                          ? 'text-gray-300 hover:text-purple-400'
                          : 'text-[#352150] hover:text-purple-700'
                    }`
                  }
                >
                  <span>{link.name}</span>
                </NavLink>
              ))}
            </div>
          </div>

          {/* Desktop Controls (Language, Theme Toggle, Auth) */}
          <div className="hidden md:flex items-center gap-3">
            {/* Language Switcher Dropdown */}
            <div className="relative" ref={langMenuRef}>
              <button 
                onClick={() => setIsLangMenuOpen(!isLangMenuOpen)} 
                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl border transition-all text-xs font-bold cursor-pointer ${
                  theme === 'dark'
                    ? 'bg-zinc-900/50 hover:bg-zinc-800/80 border-purple-900/20 text-gray-300 hover:text-white'
                    : 'bg-white/80 hover:bg-white border-purple-300/40 text-[#100020]'
                }`}
                title="Change Language"
                aria-expanded={isLangMenuOpen}
              >
                <Globe className="w-4 h-4 text-purple-600" />
                <span className="text-[10px] text-purple-600 font-extrabold tracking-wider bg-purple-500/10 px-1.5 py-0.5 rounded border border-purple-500/20 uppercase">
                  {language}
                </span>
              </button>
              
              {isLangMenuOpen && (
                <div className={`absolute right-0 mt-2 py-1.5 px-2 w-28 rounded-2xl shadow-2xl backdrop-blur-md z-50 flex flex-col gap-1 transition-all animate-fade-in ${
                  theme === 'dark'
                    ? 'bg-zinc-950/95 border border-purple-900/25'
                    : 'bg-white/95 border border-purple-300/60 shadow-purple-900/10'
                }`}>
                  {(['en', 'fr', 'ar'] as const).map((lang) => (
                    <button
                      key={lang}
                      onClick={() => {
                        setLanguage(lang);
                        setIsLangMenuOpen(false);
                      }}
                      className={`px-3 py-1.5 text-left text-xs font-bold rounded-lg transition-all flex items-center justify-between ${
                        language === lang 
                          ? 'bg-brand-radial text-white shadow-xs' 
                          : theme === 'dark'
                            ? 'text-gray-400 hover:text-white hover:bg-white/5'
                            : 'text-[#382454] hover:text-purple-700 hover:bg-purple-100/50'
                      }`}
                    >
                      <span className="uppercase">{lang}</span>
                      {language === lang && <span className="w-1.5 h-1.5 rounded-full bg-white block animate-pulse" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Login / Profile */}
            {user ? (
              <div className="relative flex items-center ml-1 border-l border-purple-900/20 pl-3" ref={profileMenuRef}>
                {isUserMenuOpen && (
                  <div className={`absolute right-0 top-full mt-2 w-48 flex flex-col gap-1 p-2 rounded-2xl shadow-2xl backdrop-blur-md z-50 transition-all animate-fade-in ${
                    theme === 'dark'
                      ? 'bg-[#140924]/95 border border-purple-900/25 text-gray-300'
                      : 'bg-white/95 border border-purple-200 text-[#1a0b2e] shadow-purple-950/10'
                  }`}>
                    <NavLink
                      to="/dashboard"
                      onClick={() => setIsUserMenuOpen(false)}
                      className={({ isActive }) => 
                        `flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all w-full text-left ${
                          isActive 
                            ? 'text-purple-600 bg-purple-500/10' 
                            : theme === 'dark'
                              ? 'text-gray-300 hover:text-purple-400 hover:bg-white/5'
                              : 'text-[#392055] hover:text-purple-700 hover:bg-purple-100/50'
                        }`
                      }
                    >
                      <LayoutDashboard className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                      <span>{t('nav.dashboard')}</span>
                    </NavLink>
                    
                    <NavLink
                      to="/profile"
                      onClick={() => setIsUserMenuOpen(false)}
                      className={({ isActive }) => 
                        `flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all w-full text-left ${
                          isActive 
                            ? 'text-purple-600 bg-purple-500/10' 
                            : theme === 'dark'
                              ? 'text-gray-300 hover:text-purple-400 hover:bg-white/5'
                              : 'text-[#392055] hover:text-purple-700 hover:bg-purple-100/50'
                        }`
                      }
                    >
                      <User className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                      <span>{t('nav.profile')}</span>
                    </NavLink>

                    {isAdmin && (
                      <NavLink
                        to="/admin"
                        onClick={() => setIsUserMenuOpen(false)}
                        className={({ isActive }) => 
                          `flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all border border-purple-900/25 w-full text-left ${
                            isActive ? 'text-white bg-purple-900/40 border-purple-500/50' : 'text-purple-500 bg-purple-950/20 hover:text-purple-400 hover:bg-purple-900/20'
                          }`
                        }
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-purple-500 shadow-md shadow-purple-500/50 animate-pulse shrink-0" />
                        <span>Admin</span>
                      </NavLink>
                    )}

                    <div className="border-t border-purple-900/10 my-1 font-mono" />

                    <button
                      onClick={() => {
                        handleLogout();
                        setIsUserMenuOpen(false);
                      }}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-gray-400 hover:text-red-500 hover:bg-red-500/10 transition-all w-full text-left cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5 text-red-500 shrink-0" />
                      <span>{t('nav.logout')}</span>
                    </button>
                  </div>
                )}

                {/* Profile Picture Trigger */}
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="relative group transition-transform hover:scale-105 active:scale-95 focus:outline-none cursor-pointer shrink-0"
                  title="Open Account Menu"
                  aria-expanded={isUserMenuOpen}
                >
                  <div className="absolute -inset-0.5 bg-purple-600 rounded-full opacity-60 group-hover:opacity-100 transition duration-300" />
                  <img
                    src={avatarUrl}
                    alt="Profile Avatar"
                    className="relative w-9 h-9 rounded-full object-cover border border-white/10"
                    referrerPolicy="no-referrer"
                  />
                </button>
              </div>
            ) : (
              <NavLink
                to="/login"
                className={({ isActive }) => 
                  `ml-1 px-6 py-2 bg-brand-radial text-white rounded-xl font-bold text-sm sm:text-base transition-opacity hover:opacity-90 shadow-md shadow-purple-900/20 ${
                    isActive ? 'opacity-100' : 'opacity-90'
                  }`
                }
              >
                {t('nav.login')}
              </NavLink>
            )}

            {/* Theme Toggle (Light / Dark) STRICTLY on the RIGHT of the Login button */}
            <button
              onClick={toggleTheme}
              className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-center shrink-0 ${
                theme === 'dark'
                  ? 'bg-[#180e2b] hover:bg-[#22143d] border-purple-500/25 text-amber-300 hover:text-amber-200 hover:border-purple-400/50 shadow-inner'
                  : 'bg-white hover:bg-purple-50/80 border-purple-200 text-purple-900 hover:text-purple-700 shadow-xs'
              }`}
              title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
              aria-label="Toggle light and dark mode"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 transition-transform hover:rotate-45" />
              ) : (
                <Moon className="w-4 h-4 transition-transform hover:-rotate-12" />
              )}
            </button>
          </div>

          {/* Mobile controls */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-xl border transition-all cursor-pointer flex items-center justify-center ${
                theme === 'dark'
                  ? 'bg-[#180e2b] border-purple-900/30 text-amber-300'
                  : 'bg-white border-purple-200 text-purple-900 shadow-xs'
              }`}
              title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
              aria-label="Toggle light and dark mode"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className={`p-2 transition-colors focus:outline-none ${
                theme === 'dark' ? 'text-gray-300 hover:text-white' : 'text-[#1a0b2e] hover:text-purple-700'
              }`}
              aria-label="Toggle Menu"
            >
              {isOpen ? <X className="w-6 h-6 animate-fade-in" /> : <Menu className="w-6 h-6 animate-fade-in" />}
            </button>
          </div>
        </div>

        {/* Mobile menu panel */}
        {isOpen && (
          <div className={`md:hidden py-4 border-t flex flex-col gap-4 animate-fade-in ${
            theme === 'dark' ? 'border-purple-900/10' : 'border-purple-300/30'
          }`}>
            {/* Mobile Nav Links */}
            <div className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  onClick={() => handleNavClick(link.path)}
                  className={({ isActive }) => 
                    `transition-colors font-semibold text-base py-2.5 px-2 rounded-lg flex items-center justify-between ${
                      isActive 
                        ? 'text-purple-600 bg-purple-500/10 font-bold' 
                        : theme === 'dark'
                          ? 'text-gray-300 hover:text-purple-400'
                          : 'text-[#2a1742] hover:text-purple-700'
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
                  className="transition-colors font-semibold text-base flex items-center gap-2 py-2 px-2 text-purple-400 hover:text-purple-300"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500 shadow-md shadow-purple-500/50 animate-pulse" />
                  Admin Portal
                </NavLink>
              )}
            </div>

            {/* Mobile Actions (Language + Theme + Auth) */}
            <div className="flex flex-col gap-3 pt-2 border-t border-purple-900/10">
              {/* Language Switcher */}
              <div className={`flex items-center justify-between p-2.5 rounded-xl border ${
                theme === 'dark'
                  ? 'bg-[#140924]/60 border-purple-900/25 text-gray-300'
                  : 'bg-white/90 border-purple-200 text-[#1a0b2e]'
              }`}>
                <span className="text-xs font-bold flex items-center gap-2">
                  <Globe className="w-4 h-4 text-purple-600" />
                  Language
                </span>
                <div className="flex items-center gap-1">
                  {(['en', 'fr', 'ar'] as const).map((lang) => (
                    <button
                      key={lang}
                      onClick={() => {
                        setLanguage(lang);
                        setIsOpen(false);
                      }}
                      className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all ${
                        language === lang 
                          ? 'bg-brand-radial text-white' 
                          : theme === 'dark'
                            ? 'text-gray-400 hover:text-gray-200'
                            : 'text-[#392055] hover:text-purple-700'
                      }`}
                    >
                      {lang.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Theme Toggle in Mobile Menu */}
              <div className={`flex items-center justify-between p-2.5 rounded-xl border ${
                theme === 'dark'
                  ? 'bg-[#140924]/60 border-purple-900/25 text-gray-300'
                  : 'bg-white/90 border-purple-200 text-[#1a0b2e]'
              }`}>
                <span className="text-xs font-bold flex items-center gap-2">
                  {theme === 'dark' ? <Moon className="w-4 h-4 text-purple-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
                  Theme
                </span>
                <div className="flex items-center gap-1 bg-purple-500/10 p-1 rounded-lg">
                  <button
                    onClick={() => { if (theme !== 'light') toggleTheme(); }}
                    className={`px-3 py-1 text-xs font-bold rounded-md transition-all flex items-center gap-1.5 ${
                      theme === 'light'
                        ? 'bg-white text-purple-950 shadow-xs'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    <Sun className="w-3.5 h-3.5 text-amber-500" />
                    Light
                  </button>
                  <button
                    onClick={() => { if (theme !== 'dark') toggleTheme(); }}
                    className={`px-3 py-1 text-xs font-bold rounded-md transition-all flex items-center gap-1.5 ${
                      theme === 'dark'
                        ? 'bg-brand-radial text-white shadow-xs'
                        : 'text-gray-600 hover:text-purple-950'
                    }`}
                  >
                    <Moon className="w-3.5 h-3.5" />
                    Dark
                  </button>
                </div>
              </div>

              {/* User Session */}
              {user ? (
                <div className="flex flex-col gap-2 pt-2">
                  <NavLink
                    to="/dashboard"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-3 py-2 px-2 rounded-lg font-medium text-sm text-gray-300 hover:text-purple-400"
                  >
                    <LayoutDashboard className="w-4 h-4 text-purple-500" />
                    <span>{t('nav.dashboard')}</span>
                  </NavLink>
                  <NavLink
                    to="/profile"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-3 py-2 px-2 rounded-lg font-medium text-sm text-gray-300 hover:text-purple-400"
                  >
                    <User className="w-4 h-4 text-purple-500" />
                    <span>{t('nav.profile')}</span>
                  </NavLink>
                  <button 
                    onClick={() => {
                      handleLogout();
                      setIsOpen(false);
                    }}
                    className="flex items-center gap-3 py-2 px-2 rounded-lg text-red-400 hover:bg-red-500/10 font-medium text-sm text-left"
                  >
                    <LogOut className="w-4 h-4 text-red-500" />
                    <span>{t('nav.logout')}</span>
                  </button>
                </div>
              ) : (
                <NavLink
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="w-full text-center px-6 py-3 bg-brand-radial rounded-xl font-bold text-base transition-opacity hover:opacity-90 text-white block shadow-lg shadow-purple-900/30"
                >
                  {t('nav.login')}
                </NavLink>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
