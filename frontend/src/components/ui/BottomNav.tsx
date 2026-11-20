import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Building2, UserCheck, Calendar, Layers, Bot, Activity, ShoppingBag, FlaskConical, ClipboardList } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.js';
import { useAuth } from '../../context/AuthContext.js';

export const BottomNav: React.FC = () => {
  const { t } = useLanguage();
  const { role } = useAuth();

  const patientNav = [
    { to: '/patient', label: 'Home', icon: LayoutDashboard, end: true },
    { to: '/patient/hospitals', label: 'Hospitals', icon: Building2 },
    { to: '/patient/doctors', label: 'Doctors', icon: UserCheck },
    { to: '/patient/pharmacy', label: 'Pharmacy', icon: ShoppingBag },
    { to: '/patient/queue', label: 'Tokens', icon: Layers },
    { to: '/patient/assistant', label: 'AI Voice', icon: Bot },
  ];

  const doctorNav = [
    { to: '/doctor', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/doctor/queue', label: 'Live Queue', icon: Layers },
    { to: '/doctor/appointments', label: 'Appointments', icon: Calendar },
    { to: '/doctor/schedule', label: 'Schedule', icon: Activity },
  ];

  const hospitalNav = [
    { to: '/hospital', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/hospital/queue', label: 'Tokens', icon: Layers },
    { to: '/hospital/opd', label: 'OPD Slots', icon: Calendar },
    { to: '/hospital/doctors', label: 'Doctors', icon: UserCheck },
  ];

  const labNav = [
    { to: '/lab', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/lab/orders', label: 'Orders', icon: ClipboardList },
    { to: '/lab/upload', label: 'Upload', icon: FlaskConical },
    { to: '/lab/reports', label: 'Reports', icon: Activity },
  ];

  const adminNav = [
    { to: '/admin', label: 'Console', icon: LayoutDashboard, end: true },
    { to: '/admin/hospitals', label: 'Hospitals', icon: Building2 },
    { to: '/admin/doctors', label: 'Doctors', icon: UserCheck },
    { to: '/admin/audit', label: 'Audit Log', icon: Activity },
  ];

  const navItems =
    role === 'DOCTOR'
      ? doctorNav
      : role === 'HOSPITAL_ADMIN' || role === 'HOSPITAL_STAFF' || role === 'RECEPTIONIST'
      ? hospitalNav
      : role === 'LAB_SUPERVISOR' || role === 'LAB_TECHNICIAN'
      ? labNav
      : role === 'PLATFORM_ADMIN'
      ? adminNav
      : patientNav;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 md:hidden border-t border-navy-700 bg-navy-950/95 backdrop-blur-md px-2 py-1.5 safe-area-pb">
      <div className="flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-1 px-2 rounded-xl transition text-[11px] font-medium min-w-[50px] ${
                  isActive
                    ? 'text-cyanAccent-400 font-bold scale-105'
                    : 'text-slate-400 hover:text-slate-200'
                }`
              }
            >
              <Icon className="h-4 w-4 mb-0.5" />
              <span className="truncate max-w-[64px]">{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};
