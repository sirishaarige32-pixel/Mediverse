import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { PortalLayout } from './components/layout/PortalLayout.js';
import { PatientHome } from './portals/patient/PatientHome.js';
import { HospitalFinder } from './portals/patient/HospitalFinder.js';
import { DoctorDirectory } from './portals/patient/DoctorDirectory.js';
import { AppointmentsPage } from './portals/patient/AppointmentsPage.js';
import { QueueTokens } from './portals/patient/QueueTokens.js';
import { MedicalRecords } from './portals/patient/MedicalRecords.js';
import { ConsentManagement } from './portals/patient/ConsentManagement.js';
import { FamilyProfiles } from './portals/patient/FamilyProfiles.js';
import { PatientProfile } from './portals/patient/PatientProfile.js';
import { VoiceAssistant } from './portals/patient/VoiceAssistant.js';
import { EmergencySos } from './portals/patient/EmergencySos.js';
import { PharmacyMarketplace } from './portals/patient/PharmacyMarketplace.js';
import { DoctorDashboard } from './portals/doctor/DoctorDashboard.js';
import { HospitalDashboard } from './portals/hospital/HospitalDashboard.js';
import { AdminDashboard } from './portals/admin/AdminDashboard.js';

export const App: React.FC = () => {
  return (
    <Routes>
      <Route element={<PortalLayout />}>
        {/* Default redirect to patient home */}
        <Route path="/" element={<Navigate to="/patient" replace />} />

        {/* Patient Portal Routes */}
        <Route path="/patient" element={<PatientHome />} />
        <Route path="/patient/hospitals" element={<HospitalFinder />} />
        <Route path="/patient/doctors" element={<DoctorDirectory />} />
        <Route path="/patient/pharmacy" element={<PharmacyMarketplace />} />
        <Route path="/patient/appointments" element={<AppointmentsPage />} />
        <Route path="/patient/book" element={<AppointmentsPage />} />
        <Route path="/patient/queue" element={<QueueTokens />} />
        <Route path="/patient/records" element={<MedicalRecords />} />
        <Route path="/patient/consent" element={<ConsentManagement />} />
        <Route path="/patient/family" element={<FamilyProfiles />} />
        <Route path="/patient/profile" element={<PatientProfile />} />
        <Route path="/patient/assistant" element={<VoiceAssistant />} />
        <Route path="/patient/emergency" element={<EmergencySos />} />

        {/* Doctor Portal Routes */}
        <Route path="/doctor" element={<DoctorDashboard />} />
        <Route path="/doctor/queue" element={<DoctorDashboard />} />
        <Route path="/doctor/appointments" element={<DoctorDashboard />} />
        <Route path="/doctor/schedule" element={<DoctorDashboard />} />
        <Route path="/doctor/requests" element={<DoctorDashboard />} />
        <Route path="/doctor/records" element={<DoctorDashboard />} />
        <Route path="/doctor/profile" element={<DoctorDashboard />} />

        {/* Hospital Management Portal Routes */}
        <Route path="/hospital" element={<HospitalDashboard />} />
        <Route path="/hospital/queue" element={<HospitalDashboard />} />
        <Route path="/hospital/opd" element={<HospitalDashboard />} />
        <Route path="/hospital/tokens" element={<HospitalDashboard />} />
        <Route path="/hospital/doctors" element={<HospitalDashboard />} />
        <Route path="/hospital/leaves" element={<HospitalDashboard />} />
        <Route path="/hospital/verification" element={<HospitalDashboard />} />

        {/* Platform Admin Console Routes */}
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/hospitals" element={<AdminDashboard />} />
        <Route path="/admin/doctors" element={<AdminDashboard />} />
        <Route path="/admin/audit" element={<AdminDashboard />} />
        <Route path="/admin/metrics" element={<AdminDashboard />} />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/patient" replace />} />
      </Route>
    </Routes>
  );
};
