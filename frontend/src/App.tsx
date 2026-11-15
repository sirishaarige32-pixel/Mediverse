import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Header } from './components/ui/Header.js';
import { BottomNav } from './components/ui/BottomNav.js';
import { AuthModal } from './components/auth/AuthModal.js';
import { PatientHome } from './portals/patient/PatientHome.js';
import { HospitalFinder } from './portals/patient/HospitalFinder.js';
import { DoctorDirectory } from './portals/patient/DoctorDirectory.js';
import { AppointmentBooking } from './portals/patient/AppointmentBooking.js';
import { QueueTokens } from './portals/patient/QueueTokens.js';
import { MedicalRecords } from './portals/patient/MedicalRecords.js';
import { VoiceAssistant } from './portals/patient/VoiceAssistant.js';
import { EmergencySos } from './portals/patient/EmergencySos.js';
import { DoctorDashboard } from './portals/doctor/DoctorDashboard.js';
import { HospitalDashboard } from './portals/hospital/HospitalDashboard.js';
import { AdminDashboard } from './portals/admin/AdminDashboard.js';
import { useAuth } from './context/AuthContext.js';

export const App: React.FC = () => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const { role } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-brand-500 selection:text-white">
      {/* Universal Multilingual Header */}
      <Header onOpenAuthModal={() => setIsAuthModalOpen(true)} />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Routes>
          {/* Default redirect to patient home */}
          <Route path="/" element={<Navigate to="/patient" replace />} />

          {/* Patient Portal Routes */}
          <Route path="/patient" element={<PatientHome />} />
          <Route path="/patient/hospitals" element={<HospitalFinder />} />
          <Route path="/patient/doctors" element={<DoctorDirectory />} />
          <Route path="/patient/book" element={<AppointmentBooking />} />
          <Route path="/patient/appointments" element={<AppointmentBooking />} />
          <Route path="/patient/queue" element={<QueueTokens />} />
          <Route path="/patient/records" element={<MedicalRecords />} />
          <Route path="/patient/assistant" element={<VoiceAssistant />} />
          <Route path="/patient/emergency" element={<EmergencySos />} />

          {/* Doctor Portal Routes */}
          <Route path="/doctor" element={<DoctorDashboard />} />
          <Route path="/doctor/queue" element={<DoctorDashboard />} />
          <Route path="/doctor/appointments" element={<DoctorDashboard />} />
          <Route path="/doctor/schedule" element={<DoctorDashboard />} />

          {/* Hospital Management Portal Routes */}
          <Route path="/hospital" element={<HospitalDashboard />} />
          <Route path="/hospital/queue" element={<HospitalDashboard />} />
          <Route path="/hospital/opd" element={<HospitalDashboard />} />
          <Route path="/hospital/doctors" element={<HospitalDashboard />} />

          {/* Platform Admin Console Routes */}
          <Route path="/admin" element={<AdminDashboard />} />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/patient" replace />} />
        </Routes>
      </main>

      {/* Mobile Bottom Navigation */}
      <BottomNav />

      {/* Authentication & Profile Modal */}
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
};
