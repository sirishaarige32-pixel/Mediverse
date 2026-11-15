import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Activity, Globe, Shield, PhoneCall, UserCheck, LogOut, LogIn, ChevronDown } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.js';
import { useAuth } from '../../context/AuthContext.js';
import { Button } from './Button.js';
import { UserRole, Language } from '../../types/index.js';

interface HeaderProps {
  onOpenAuthModal?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenAuthModal }) => {
  const { language, setLanguage, t } = useLanguage();
  const { user, role, switchRole, logout } = useAuth();
  const navigate = useNavigate();
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);

  const roles: { key: UserRole; label: string; path: string }[] = [
    { key: 'PATIENT', label: 'Patient Portal', path: '/patient' },
    { key: 'DOCTOR', label: 'Doctor Portal', path: '/doctor' },
    { key: 'HOSPITAL_ADMIN', label: 'Hospital Management', path: '/hospital' },
    { key: 'PLATFORM_ADMIN', label: 'Platform Admin', path: '/admin' },
  ];

  const languages: { key: Language; label: string }[] = [
    { key: 'en', label: 'English' },
    { key: 'te', label: 'తెలుగు (Telugu)' },
    { key: 'hi', label: 'हिन्दी (Hindi)' },
  ];

  const handleRoleSelect = (r: UserRole, path: string) => {
    switchRole(r);
    setShowRoleMenu(false);
    navigate(path);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/85 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand & Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-brand-600 to-emerald-400 flex items-center justify-center shadow-lg shadow-brand-500/20 group-hover:scale-105 transition-transform">
            <Activity className="h-6 w-6 text-slate-950" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-extrabold tracking-tight text-white">MediVerse</span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-brand-500/20 text-brand-400 border border-brand-500/30">AI</span>
            </div>
            <p className="text-[10px] text-slate-400 font-medium hidden sm:block">National Healthcare Access</p>
          </div>
        </Link>

        {/* Center / Portal Switcher for Rapid Navigation */}
        <div className="relative hidden md:block">
          <button
            onClick={() => setShowRoleMenu(!showRoleMenu)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-900/80 hover:border-slate-700 text-xs font-semibold text-slate-200 transition"
          >
            <Shield className="h-3.5 w-3.5 text-brand-400" />
            <span>{roles.find((r) => r.key === role)?.label}</span>
            <ChevronDown className="h-3 w-3 text-slate-400" />
          </button>

          {showRoleMenu && (
            <div className="absolute top-full mt-2 w-52 rounded-xl border border-slate-800 bg-slate-900 shadow-xl p-1.5 z-50">
              <p className="text-[10px] font-bold text-slate-500 uppercase px-2.5 py-1">Switch Portal</p>
              {roles.map((r) => (
                <button
                  key={r.key}
                  onClick={() => handleRoleSelect(r.key, r.path)}
                  className={`w-full text-left px-2.5 py-2 rounded-lg text-xs font-medium transition flex items-center justify-between ${
                    role === r.key
                      ? 'bg-brand-500/15 text-brand-400 font-semibold'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  {r.label}
                  {role === r.key && <span className="h-1.5 w-1.5 rounded-full bg-brand-400" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Actions: Emergency SOS, Language Picker, Auth */}
        <div className="flex items-center gap-2.5">
          {/* Emergency SOS Button */}
          <Link to="/patient/emergency">
            <Button variant="emergency" size="sm" className="hidden sm:inline-flex">
              <PhoneCall className="h-3.5 w-3.5" />
              <span>SOS</span>
            </Button>
          </Link>

          {/* Language Selector */}
          <div className="relative">
            <button
              onClick={() => setShowLangMenu(!showLangMenu)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-800 bg-slate-900 text-xs text-slate-300 hover:border-slate-700 transition"
            >
              <Globe className="h-3.5 w-3.5 text-slate-400" />
              <span className="font-semibold uppercase">{language}</span>
            </button>

            {showLangMenu && (
              <div className="absolute right-0 top-full mt-2 w-40 rounded-xl border border-slate-800 bg-slate-900 shadow-xl p-1.5 z-50">
                {languages.map((l) => (
                  <button
                    key={l.key}
                    onClick={() => {
                      setLanguage(l.key);
                      setShowLangMenu(false);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition ${
                      language === l.key
                        ? 'bg-brand-500/15 text-brand-400 font-bold'
                        : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* User Profile or Sign In */}
          {user ? (
            <div className="flex items-center gap-2">
              <div className="hidden lg:flex flex-col text-right">
                <span className="text-xs font-semibold text-slate-200">{user.fullName}</span>
                <span className="text-[10px] text-slate-400 font-mono">{user.phone}</span>
              </div>
              <Button variant="ghost" size="sm" onClick={logout} title="Logout">
                <LogOut className="h-4 w-4 text-slate-400 hover:text-red-400" />
              </Button>
            </div>
          ) : (
            <Button variant="primary" size="sm" onClick={onOpenAuthModal}>
              <LogIn className="h-3.5 w-3.5" />
              <span>{t('login')}</span>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
};
