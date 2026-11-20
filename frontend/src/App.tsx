import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { PortalLayout } from './components/layout/PortalLayout.js';

// Patient Portal Components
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
import { DiscoveryCenter } from './portals/patient/DiscoveryCenter.js';
import { DiseaseWiki } from './portals/patient/DiseaseWiki.js';
import { BillsPayments } from './portals/patient/BillsPayments.js';
import { PatientSettings } from './portals/patient/PatientSettings.js';

// Doctor Portal Components
import { DoctorOverview } from './portals/doctor/DoctorOverview.js';
import { DoctorQueueManager } from './portals/doctor/DoctorQueueManager.js';
import { DoctorConsultationsRoster } from './portals/doctor/DoctorConsultationsRoster.js';
import { DoctorSchedulePage } from './portals/doctor/DoctorSchedulePage.js';
import { DoctorRequestsPage } from './portals/doctor/DoctorRequestsPage.js';
import { DoctorLabOrders } from './portals/doctor/DoctorLabOrders.js';
import { DoctorPatientRecords } from './portals/doctor/DoctorPatientRecords.js';
import { DoctorProfilePage } from './portals/doctor/DoctorProfilePage.js';

// Hospital Management Components
import { HospitalOverview } from './portals/hospital/HospitalOverview.js';
import { HospitalDepartments } from './portals/hospital/HospitalDepartments.js';
import { HospitalDoctors } from './portals/hospital/HospitalDoctors.js';
import { HospitalStaffPage } from './portals/hospital/HospitalStaffPage.js';
import { HospitalSchedules } from './portals/hospital/HospitalSchedules.js';
import { HospitalWalkInDispenser } from './portals/hospital/HospitalWalkInDispenser.js';
import { HospitalLiveQueue } from './portals/hospital/HospitalLiveQueue.js';
import { HospitalBills } from './portals/hospital/HospitalBills.js';
import { HospitalAnalytics } from './portals/hospital/HospitalAnalytics.js';

// Laboratory Portal Components
import { LabDashboard } from './portals/laboratory/LabDashboard.js';
import { TestOrdersPage } from './portals/laboratory/TestOrdersPage.js';
import { SampleCollectionPage } from './portals/laboratory/SampleCollectionPage.js';
import { ReportUploadPage } from './portals/laboratory/ReportUploadPage.js';
import { PendingApprovalPage } from './portals/laboratory/PendingApprovalPage.js';
import { FinalizedReportsPage } from './portals/laboratory/FinalizedReportsPage.js';
import { ReportHistoryPage } from './portals/laboratory/ReportHistoryPage.js';
import { LabConnectionsPage } from './portals/laboratory/LabConnectionsPage.js';
import { LabStaffManagement } from './portals/laboratory/LabStaffManagement.js';

// Platform Admin Components
import { AdminDashboard } from './portals/admin/AdminDashboard.js';
import { HospitalVerificationWorkflow } from './portals/admin/HospitalVerificationWorkflow.js';
import { DoctorVerificationWorkflow } from './portals/admin/DoctorVerificationWorkflow.js';
import { IntegrationStatusDashboard } from './portals/admin/IntegrationStatusDashboard.js';
import { AuditTrailViewer } from './portals/admin/AuditTrailViewer.js';
import { PlatformAnalytics } from './portals/admin/PlatformAnalytics.js';

export const App: React.FC = () => {
  return (
    <Routes>
      <Route element={<PortalLayout />}>
        {/* Default redirect to patient home */}
        <Route path="/" element={<Navigate to="/patient" replace />} />

        {/* 1. Patient Portal Routes */}
        <Route path="/patient" element={<PatientHome />} />
        <Route path="/patient/hospitals" element={<HospitalFinder />} />
        <Route path="/patient/doctors" element={<DoctorDirectory />} />
        <Route path="/patient/pharmacy" element={<PharmacyMarketplace />} />
        <Route path="/patient/appointments" element={<AppointmentsPage />} />
        <Route path="/patient/book" element={<AppointmentsPage />} />
        <Route path="/patient/queue" element={<QueueTokens />} />
        <Route path="/patient/records" element={<MedicalRecords />} />
        <Route path="/patient/consent" element={<ConsentManagement />} />
        <Route path="/patient/discovery" element={<DiscoveryCenter />} />
        <Route path="/patient/wiki" element={<DiseaseWiki />} />
        <Route path="/patient/bills" element={<BillsPayments />} />
        <Route path="/patient/family" element={<FamilyProfiles />} />
        <Route path="/patient/profile" element={<PatientProfile />} />
        <Route path="/patient/settings" element={<PatientSettings />} />
        <Route path="/patient/assistant" element={<VoiceAssistant />} />
        <Route path="/patient/emergency" element={<EmergencySos />} />

        {/* 2. Doctor Portal Routes */}
        <Route path="/doctor" element={<DoctorOverview />} />
        <Route path="/doctor/queue" element={<DoctorQueueManager />} />
        <Route path="/doctor/appointments" element={<DoctorConsultationsRoster />} />
        <Route path="/doctor/schedule" element={<DoctorSchedulePage />} />
        <Route path="/doctor/requests" element={<DoctorRequestsPage />} />
        <Route path="/doctor/lab-orders" element={<DoctorLabOrders />} />
        <Route path="/doctor/records" element={<DoctorPatientRecords />} />
        <Route path="/doctor/profile" element={<DoctorProfilePage />} />

        {/* 3. Hospital Management Portal Routes */}
        <Route path="/hospital" element={<HospitalOverview />} />
        <Route path="/hospital/departments" element={<HospitalDepartments />} />
        <Route path="/hospital/doctors" element={<HospitalDoctors />} />
        <Route path="/hospital/staff" element={<HospitalStaffPage />} />
        <Route path="/hospital/schedules" element={<HospitalSchedules />} />
        <Route path="/hospital/opd" element={<HospitalSchedules />} />
        <Route path="/hospital/tokens" element={<HospitalWalkInDispenser />} />
        <Route path="/hospital/queue" element={<HospitalLiveQueue />} />
        <Route path="/hospital/lab" element={<Navigate to="/lab" replace />} />
        <Route path="/hospital/bills" element={<HospitalBills />} />
        <Route path="/hospital/analytics" element={<HospitalAnalytics />} />
        <Route path="/hospital/leaves" element={<HospitalOverview />} />
        <Route path="/hospital/verification" element={<HospitalOverview />} />

        {/* 4. Laboratory Diagnostics Portal Routes */}
        <Route path="/lab" element={<LabDashboard />} />
        <Route path="/lab/orders" element={<TestOrdersPage />} />
        <Route path="/lab/specimens" element={<SampleCollectionPage />} />
        <Route path="/lab/upload" element={<ReportUploadPage />} />
        <Route path="/lab/approvals" element={<PendingApprovalPage />} />
        <Route path="/lab/reports" element={<FinalizedReportsPage />} />
        <Route path="/lab/history" element={<ReportHistoryPage />} />
        <Route path="/lab/integrations" element={<LabConnectionsPage />} />
        <Route path="/lab/staff" element={<LabStaffManagement />} />

        {/* 5. Platform Admin Console Routes */}
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/hospitals" element={<HospitalVerificationWorkflow />} />
        <Route path="/admin/doctors" element={<DoctorVerificationWorkflow />} />
        <Route path="/admin/integrations" element={<IntegrationStatusDashboard />} />
        <Route path="/admin/audit" element={<AuditTrailViewer />} />
        <Route path="/admin/metrics" element={<PlatformAnalytics />} />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/patient" replace />} />
      </Route>
    </Routes>
  );
};
