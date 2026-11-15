import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Building2, UserPlus, Calendar, Layers, Bot, AlertTriangle } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.js';
import { useAuth } from '../../context/AuthContext.js';

export const BottomNav: React.FC = () => {
  const { t } = useLanguage();
  const { role } = useAuth();

  const patientNav = [
    { to: '/patient', label: 'Home', icon: Home, end: true },
    { to: '/patient/hospitals', label: 'Hospitals', icon: Building2 },
    { to: '/patient/doctors', label: 'Doctors', icon: UserPlus },
    { to: '/patient/appointments', label: 'Bookings', icon: Calendar },
    { to: '/patient/queue', label: 'Tokens', icon: Layers },
    { to: '/patient/assistant', label: 'AI Voice', icon: Bot },
  ];

  const doctorNav = [
    { to: '/doctor', label: 'Dashboard', icon: Home, end: true },
    { to: '/doctor/queue', label: 'Live Queue', icon: Layers },
    { to: '/doctor/appointments', label: 'Appointments', icon: Calendar },
    { to: '/doctor/schedule', label: 'My Schedule', icon: Building2 },
  ];

  const hospitalNav = [
    { to: '/hospital', label: 'Overview', icon: Home, end: true },
    { to: '/hospital/queue', label: 'Live Tokens', icon: Layers },
    { to: '/hospital/opd', label: 'OPD Slots', icon: Calendar },
    { to: '/hospital/doctors', label: 'Staff Doctors', icon: UserPlus },
  ];

  const navItems = role === 'DOCTOR' ? doctorNav : role === 'HOSPITAL_ADMIN' ? hospitalNav : patientNav;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 md:hidden border-t border-slate-800 bg-slate-950/90 backdrop-blur-lg px-2 py-1 safe-area-pb">
      <div className="flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-1.5 px-2 rounded-xl transition text-[11px] font-medium min-w-[56px] ${
                  isActive
                    ? 'text-brand-400 font-bold scale-105'
                    : 'text-slate-400 hover:text-slate-200'
                }`
              }
            >
              <Icon className="h-5 w-5 mb-0.5" />
              <span className="truncate max-w-[64px]">{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};
