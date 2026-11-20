import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  UserCheck,
  Calendar,
  Layers,
  FileText,
  ShieldCheck,
  Users,
  Bot,
  User,
  Mic,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ClipboardList,
  Clock,
  Activity,
  PlusCircle,
  FileBadge,
  Eye,
  Settings,
  ShieldAlert,
  ShoppingBag,
  FlaskConical,
  CreditCard,
  BookOpen,
  Microscope,
  CheckCircle2,
  History,
  Network,
  UserCog,
  HeartPulse,
  Receipt
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { useLanguage } from '../../context/LanguageContext.js';

interface SidebarProps {
  onOpenVoiceAssistant?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onOpenVoiceAssistant }) => {
  const { role } = useAuth();
  const { t } = useLanguage();
  const [collapsed, setCollapsed] = useState(false);

  // 1. Patient Portal Navigation
  const patientLinks = [
    { to: '/patient', label: 'Home Dashboard', icon: LayoutDashboard, end: true },
    { to: '/patient/hospitals', label: 'Hospital Finder', icon: Building2 },
    { to: '/patient/doctors', label: 'Doctor Finder', icon: UserCheck },
    { to: '/patient/pharmacy', label: 'Pharmacy & Discounts', icon: ShoppingBag },
    { to: '/patient/appointments', label: 'Appointments', icon: Calendar },
    { to: '/patient/queue', label: 'Live Queue Tokens', icon: Layers },
    { to: '/patient/records', label: 'Medical Records', icon: FileText },
    { to: '/patient/consent', label: 'Consent Management', icon: ShieldCheck },
    { to: '/patient/discovery', label: 'Discovery Center', icon: Microscope },
    { to: '/patient/wiki', label: 'Disease Wiki', icon: BookOpen },
    { to: '/patient/bills', label: 'Bills & Payments', icon: CreditCard },
    { to: '/patient/family', label: 'Family Profiles', icon: Users },
    { to: '/patient/assistant', label: 'AI Health Assistant', icon: Bot },
    { to: '/patient/profile', label: 'My Profile', icon: User },
    { to: '/patient/settings', label: 'Settings', icon: Settings },
  ];

  // 2. Doctor Portal Navigation
  const doctorLinks = [
    { to: '/doctor', label: 'Clinical Dashboard', icon: LayoutDashboard, end: true },
    { to: '/doctor/queue', label: 'Live Patient Queue', icon: Layers },
    { to: '/doctor/appointments', label: 'Consultations Roster', icon: Calendar },
    { to: '/doctor/schedule', label: 'My OPD Schedule', icon: Clock },
    { to: '/doctor/requests', label: 'Schedule Requests', icon: ClipboardList },
    { to: '/doctor/lab-orders', label: 'Lab Orders & Prescriptions', icon: FlaskConical },
    { to: '/doctor/records', label: 'Authorized Records', icon: FileText },
    { to: '/doctor/profile', label: 'Doctor Credentials', icon: UserCheck },
  ];

  // 3. Hospital Portal Navigation
  const hospitalLinks = [
    { to: '/hospital', label: 'Hospital Overview', icon: LayoutDashboard, end: true },
    { to: '/hospital/queue', label: 'Department Queues', icon: Layers },
    { to: '/hospital/opd', label: 'OPD Slots & Schedule', icon: Calendar },
    { to: '/hospital/tokens', label: 'Walk-In Dispenser', icon: PlusCircle },
    { to: '/hospital/doctors', label: 'Staff Doctors', icon: UserCheck },
    { to: '/hospital/staff', label: 'Hospital Staff', icon: UserCog },
    { to: '/hospital/leaves', label: 'Leave Approvals', icon: ClipboardList },
    { to: '/hospital/lab', label: 'Hospital Diagnostic Lab', icon: FlaskConical },
    { to: '/hospital/bills', label: 'Billing Console', icon: Receipt },
    { to: '/hospital/analytics', label: 'Hospital Analytics & Beds', icon: HeartPulse },
    { to: '/hospital/verification', label: 'Hospital Accreditation', icon: FileBadge },
  ];

  // 4. Laboratory Diagnostics Portal Navigation
  const labLinks = [
    { to: '/lab', label: 'Laboratory Overview', icon: LayoutDashboard, end: true },
    { to: '/lab/orders', label: 'Test Orders Management', icon: ClipboardList },
    { to: '/lab/specimens', label: 'Sample Collection', icon: Microscope },
    { to: '/lab/upload', label: 'Upload & Enter Results', icon: PlusCircle },
    { to: '/lab/approvals', label: 'Supervisor Approvals', icon: CheckCircle2 },
    { to: '/lab/reports', label: 'Finalized Reports', icon: FileText },
    { to: '/lab/history', label: 'Report Version History', icon: History },
    { to: '/lab/integrations', label: 'LIS & Connectors', icon: Network },
    { to: '/lab/staff', label: 'Lab Staff & Privileges', icon: Users },
  ];

  // 5. Platform Admin Navigation
  const adminLinks = [
    { to: '/admin', label: 'Platform Console', icon: LayoutDashboard, end: true },
    { to: '/admin/hospitals', label: 'Hospital Verifications', icon: Building2 },
    { to: '/admin/doctors', label: 'Doctor Registrations', icon: UserCheck },
    { to: '/admin/integrations', label: 'Integration Status', icon: Network },
    { to: '/admin/audit', label: 'Security & Audit Trail', icon: ShieldAlert },
    { to: '/admin/metrics', label: 'Ecosystem Analytics', icon: Activity },
  ];

  const currentLinks =
    role === 'DOCTOR'
      ? doctorLinks
      : role === 'HOSPITAL_ADMIN' || role === 'HOSPITAL_STAFF' || role === 'RECEPTIONIST'
      ? hospitalLinks
      : role === 'LAB_SUPERVISOR' || role === 'LAB_TECHNICIAN'
      ? labLinks
      : role === 'PLATFORM_ADMIN'
      ? adminLinks
      : patientLinks;

  return (
    <aside
      className={`hidden md:flex flex-col border-r border-navy-700 bg-navy-850 transition-all duration-300 relative select-none ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Collapse/Expand Toggle Button */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-6 z-30 h-6 w-6 rounded-full border border-navy-700 bg-navy-800 text-slate-300 hover:text-white hover:border-cyan-500/40 flex items-center justify-center shadow-lg transition"
        title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
      >
        {collapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
      </button>

      {/* Navigation List */}
      <div className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        <div className={`px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-500 ${collapsed ? 'text-center' : ''}`}>
          {collapsed ? 'NAV' : `${role.replace('_ADMIN', '').replace(/_/g, ' ')} NAVIGATION`}
        </div>

        {currentLinks.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all group ${
                  isActive
                    ? 'active-nav-pill font-bold shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-navy-800'
                } ${collapsed ? 'justify-center px-2' : ''}`
              }
              title={collapsed ? link.label : undefined}
            >
              <Icon className="h-4 w-4 shrink-0 transition-transform group-hover:scale-110" />
              {!collapsed && <span className="truncate">{link.label}</span>}
            </NavLink>
          );
        })}
      </div>

      {/* Prominent Bottom AI Voice Assistant Section */}
      <div className="p-3 border-t border-navy-700 bg-navy-900/60">
        {!collapsed ? (
          <div className="rounded-2xl border border-cyan-500/30 bg-gradient-to-b from-cyan-950/20 via-navy-850 to-emerald-950/20 p-3.5 space-y-3">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-300">
                <Bot className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[11px] font-extrabold text-white flex items-center gap-1">
                  AI Voice Guide
                  <Sparkles className="h-3 w-3 text-cyan-400" />
                </p>
                <p className="text-[10px] text-slate-400">Trilingual Voice Assistant</p>
              </div>
            </div>

            <p className="text-[11px] text-slate-300 italic leading-snug">
              "Say 'Book a Cardiologist' or 'Find nearby hospitals'."
            </p>

            <button
              onClick={onOpenVoiceAssistant}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-gradient-to-r from-brand-500 to-cyan-500 hover:from-brand-600 hover:to-cyan-600 text-navy-950 font-extrabold text-xs shadow-glow-cyan transition-all active:scale-98"
            >
              <Mic className="h-4 w-4" />
              <span>Talk to MediVerse</span>
            </button>
          </div>
        ) : (
          <button
            onClick={onOpenVoiceAssistant}
            className="w-full h-11 rounded-xl bg-gradient-to-tr from-brand-500 to-cyan-500 text-navy-950 flex items-center justify-center shadow-glow-cyan hover:scale-105 transition"
            title="Talk to MediVerse AI"
          >
            <Mic className="h-5 w-5" />
          </button>
        )}
      </div>
    </aside>
  );
};
