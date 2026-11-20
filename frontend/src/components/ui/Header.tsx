import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Activity,
  Globe,
  Shield,
  PhoneCall,
  UserCheck,
  LogOut,
  LogIn,
  ChevronDown,
  Eye,
  Type,
  Sun,
  Moon,
  Sparkles,
  User,
  ShieldAlert,
  FlaskConical
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.js';
import { useAuth } from '../../context/AuthContext.js';
import { useAccessibility } from '../../context/AccessibilityContext.js';
import { Button } from './Button.js';
import { UserRole, Language } from '../../types/index.js';

interface HeaderProps {
  onOpenAuthModal?: () => void;
  onOpenVoiceAssistant?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenAuthModal, onOpenVoiceAssistant }) => {
  const { language, setLanguage, t } = useLanguage();
  const { user, role, switchRole, logout } = useAuth();
  const { fontSize, cycleFontSize, highContrast, toggleHighContrast, theme, toggleTheme } = useAccessibility();
  const navigate = useNavigate();
  const location = useLocation();

  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const roleMenuRef = useRef<HTMLDivElement>(null);
  const langMenuRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Close popups on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (roleMenuRef.current && !roleMenuRef.current.contains(e.target as Node)) {
        setShowRoleMenu(false);
      }
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setShowLangMenu(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const portals: { key: UserRole; label: string; path: string; icon: any }[] = [
    { key: 'PATIENT', label: 'Patient Portal', path: '/patient', icon: User },
    { key: 'DOCTOR', label: 'Doctor Portal', path: '/doctor', icon: UserCheck },
    { key: 'HOSPITAL_ADMIN', label: 'Hospital Management', path: '/hospital', icon: Activity },
    { key: 'LAB_SUPERVISOR', label: 'Laboratory Diagnostics', path: '/lab', icon: FlaskConical },
    { key: 'PLATFORM_ADMIN', label: 'Platform Admin', path: '/admin', icon: Shield },
  ];

  const currentPortal =
    portals.find((p) => p.key === role) ||
    (role === 'LAB_TECHNICIAN' ? portals[3] : undefined) ||
    (role === 'HOSPITAL_STAFF' || role === 'RECEPTIONIST' ? portals[2] : undefined) ||
    portals[0];

  const handlePortalSwitch = (newRole: UserRole, path: string) => {
    switchRole(newRole);
    setShowRoleMenu(false);
    navigate(path);
  };

  const languages: { key: Language; label: string; short: string }[] = [
    { key: 'en', label: 'English', short: 'EN' },
    { key: 'te', label: 'తెలుగు (Telugu)', short: 'TE' },
    { key: 'hi', label: 'हिन्दी (Hindi)', short: 'HI' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-navy-700 bg-navy-900/90 backdrop-blur-xl transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left Side: Logo, Name & Subtitle */}
        <div className="flex items-center gap-3">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-brand-500 via-cyan-500 to-emerald-400 flex items-center justify-center shadow-glow-emerald group-hover:scale-105 transition-transform duration-200">
              <Activity className="h-6 w-6 text-navy-950 stroke-[2.5]" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-extrabold tracking-tight text-white group-hover:text-brand-300 transition-colors">
                  MediVerse
                </span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  AI
                </span>
              </div>
              <span className="text-[10px] text-slate-400 font-medium tracking-wide -mt-0.5 hidden sm:block">
                Digital Healthcare Ecosystem
              </span>
            </div>
          </Link>
        </div>

        {/* Center: Current Portal Selector */}
        <div className="relative" ref={roleMenuRef}>
          <button
            onClick={() => setShowRoleMenu(!showRoleMenu)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-navy-700 bg-navy-850 hover:border-cyan-500/40 text-xs font-semibold text-slate-200 shadow-sm transition"
            aria-label="Select Portal"
          >
            <Shield className="h-3.5 w-3.5 text-cyan-400" />
            <span className="hidden sm:inline font-bold">{currentPortal.label}</span>
            <span className="sm:hidden font-bold">{currentPortal.key.replace('_ADMIN', '')}</span>
            <ChevronDown className={`h-3 w-3 text-slate-400 transition-transform ${showRoleMenu ? 'rotate-180' : ''}`} />
          </button>

          {showRoleMenu && (
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-56 rounded-2xl border border-navy-700 bg-navy-850 shadow-2xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Select Active Portal
              </div>
              {portals.map((p) => {
                const Icon = p.icon;
                return (
                  <button
                    key={p.key}
                    onClick={() => handlePortalSwitch(p.key, p.path)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition flex items-center justify-between ${
                      role === p.key
                        ? 'bg-brand-500/15 text-brand-300 font-bold border border-brand-500/20'
                        : 'text-slate-300 hover:bg-navy-800 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Icon className="h-3.5 w-3.5 opacity-70" />
                      <span>{p.label}</span>
                    </div>
                    {role === p.key && <span className="h-1.5 w-1.5 rounded-full bg-brand-400 shadow-glow-emerald" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Side: Emergency SOS, Language, Accessibility, Font Size, Theme, User Profile */}
        <div className="flex items-center gap-2">
          {/* Emergency SOS Button */}
          <Link to="/patient/emergency">
            <Button
              variant="emergency"
              size="sm"
              className="py-1.5 px-3 text-xs font-extrabold uppercase tracking-wider shadow-glow-red"
            >
              <PhoneCall className="h-3.5 w-3.5 mr-1" />
              <span>SOS</span>
            </Button>
          </Link>

          {/* Language Selector */}
          <div className="relative" ref={langMenuRef}>
            <button
              onClick={() => setShowLangMenu(!showLangMenu)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-navy-700 bg-navy-850 hover:border-slate-600 text-xs text-slate-200 transition"
              title="Change Language"
            >
              <Globe className="h-3.5 w-3.5 text-cyan-400" />
              <span className="font-bold text-[11px] uppercase">{language}</span>
            </button>

            {showLangMenu && (
              <div className="absolute right-0 top-full mt-2 w-44 rounded-xl border border-navy-700 bg-navy-850 shadow-xl p-1.5 z-50">
                <div className="px-2.5 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Languages
                </div>
                {languages.map((l) => (
                  <button
                    key={l.key}
                    onClick={() => {
                      setLanguage(l.key);
                      setShowLangMenu(false);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition ${
                      language === l.key
                        ? 'bg-brand-500/15 text-brand-300 font-bold'
                        : 'text-slate-300 hover:bg-navy-800'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Font Size Adjuster (A- / A+) */}
          <button
            onClick={cycleFontSize}
            className="hidden sm:flex items-center justify-center p-2 rounded-xl border border-navy-700 bg-navy-850 hover:border-slate-600 text-slate-300 transition"
            title={`Adjust text size (Current: ${fontSize})`}
            aria-label="Adjust font size"
          >
            <Type className="h-3.5 w-3.5 text-slate-400" />
            <span className="text-[10px] font-bold ml-1 font-mono">
              {fontSize === 'normal' ? '1x' : fontSize === 'large' ? '1.1x' : '1.2x'}
            </span>
          </button>

          {/* High Contrast / Visibility Control */}
          <button
            onClick={toggleHighContrast}
            className={`hidden sm:flex items-center justify-center p-2 rounded-xl border transition ${
              highContrast
                ? 'border-brand-400 bg-brand-500/20 text-brand-300 shadow-glow-emerald'
                : 'border-navy-700 bg-navy-850 hover:border-slate-600 text-slate-400 hover:text-slate-200'
            }`}
            title="Toggle High Contrast Mode"
            aria-label="Toggle High Contrast Mode"
          >
            <Eye className="h-3.5 w-3.5" />
          </button>

          {/* Theme Mode Toggle (Dark / Light) */}
          <button
            onClick={toggleTheme}
            className="hidden md:flex items-center justify-center p-2 rounded-xl border border-navy-700 bg-navy-850 hover:border-slate-600 text-slate-400 hover:text-slate-200 transition"
            title={`Switch Theme Mode (Current: ${theme})`}
            aria-label="Switch Theme Mode"
          >
            {theme === 'dark' ? <Moon className="h-3.5 w-3.5 text-cyan-400" /> : <Sun className="h-3.5 w-3.5 text-amber-400" />}
          </button>

          {/* User Profile / Auth Button */}
          {user ? (
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 pl-2 pr-1.5 py-1 rounded-xl border border-navy-700 bg-navy-850 hover:border-slate-600 text-xs transition"
              >
                <div className="h-6 w-6 rounded-lg bg-gradient-to-tr from-brand-600 to-cyan-500 flex items-center justify-center text-slate-950 font-bold text-[11px]">
                  {user.fullName.slice(0, 1)}
                </div>
                <span className="text-xs font-semibold text-slate-200 hidden lg:inline max-w-[90px] truncate">
                  {user.fullName}
                </span>
                <ChevronDown className="h-3 w-3 text-slate-400" />
              </button>

              {showUserMenu && (
                <div className="absolute right-0 top-full mt-2 w-52 rounded-xl border border-navy-700 bg-navy-850 shadow-2xl p-2 z-50">
                  <div className="px-2.5 py-2 border-b border-navy-700 mb-1">
                    <p className="text-xs font-bold text-white truncate">{user.fullName}</p>
                    <p className="text-[10px] text-slate-400 font-mono">{user.phone}</p>
                    <span className="inline-block mt-1 text-[9px] font-bold px-1.5 py-0.5 rounded bg-brand-500/15 text-brand-300 border border-brand-500/20">
                      {role}
                    </span>
                  </div>

                  <Link
                    to="/patient/profile"
                    onClick={() => setShowUserMenu(false)}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-slate-300 hover:bg-navy-800 flex items-center gap-2"
                  >
                    <User className="h-3.5 w-3.5 text-slate-400" />
                    <span>My Account</span>
                  </Link>

                  <button
                    onClick={() => {
                      logout();
                      setShowUserMenu(false);
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-red-400 hover:bg-red-500/10 flex items-center gap-2 mt-1"
                  >
                    <LogOut className="h-3.5 w-3.5 text-red-400" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Button variant="primary" size="sm" onClick={onOpenAuthModal} className="text-xs font-bold">
              <LogIn className="h-3.5 w-3.5 mr-1" />
              <span>{t('login')}</span>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
};
