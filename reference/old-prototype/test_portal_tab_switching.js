const fs = require('fs');
const path = require('path');

// Read index.html and styles.css
const publicDir = 'C:/Users/arige/.gemini/antigravity/scratch/mediverse_ai/reference/old-prototype/public';
const indexHtml = fs.readFileSync(path.join(publicDir, 'index.html'), 'utf8');
const stylesCss = fs.readFileSync(path.join(publicDir, 'styles.css'), 'utf8');
const appJs = fs.readFileSync(path.join(publicDir, 'app.js'), 'utf8');

console.log('=== VERIFYING PORTAL SUBTAB CSS & NAVIGATION INTEGRITY ===');

// 1. Verify CSS specificity
const cssRuleNone = stylesCss.includes('.portal-subtab-content {\n  display: none !important;');
const cssRuleActive = stylesCss.includes('.portal-subtab-content.active {\n  display: flex !important;');
console.log('CSS .portal-subtab-content display: none !important:', cssRuleNone ? 'PASS' : 'FAIL');
console.log('CSS .portal-subtab-content.active display: flex !important:', cssRuleActive ? 'PASS' : 'FAIL');

// 2. Verify NO inline styles on .portal-subtab-content
const inlineMatches = indexHtml.match(/class=["'][^"']*portal-subtab-content[^"']*["'][^>]*style=/gi);
console.log('Zero inline styles on .portal-subtab-content:', inlineMatches === null ? 'PASS (0 inline styles found)' : `FAIL (${inlineMatches.length} found)`);

// 3. Verify Patient Portal Sidebar contains Appointments & OPD
const patientNavAppointments = indexHtml.includes('id="nav-patient-appointments"');
const appointmentsScreen = indexHtml.includes('id="appointments-screen"');
const appointmentsQueueCard = indexHtml.includes('id="appointments-queue-card"');
console.log('Patient Nav has id="nav-patient-appointments":', patientNavAppointments ? 'PASS' : 'FAIL');
console.log('Appointments Screen exists:', appointmentsScreen ? 'PASS' : 'FAIL');
console.log('Appointments Screen has Live Queue Card:', appointmentsQueueCard ? 'PASS' : 'FAIL');

// 4. Verify Doctor Portal Subtabs
const docSubtabOverview = indexHtml.includes('id="doc-subtab-overview"');
const docSubtabQueue = indexHtml.includes('id="doc-subtab-queue"');
const docSubtabAppointments = indexHtml.includes('id="doc-subtab-appointments"');
const docSubtabSchedule = indexHtml.includes('id="doc-subtab-schedule"');
const docSubtabRecords = indexHtml.includes('id="doc-subtab-records"');

console.log('Doctor Subtab Overview exists:', docSubtabOverview ? 'PASS' : 'FAIL');
console.log('Doctor Subtab Queue exists (Live OPD Queue & Cabin):', docSubtabQueue ? 'PASS' : 'FAIL');
console.log('Doctor Subtab Appointments exists (Today\'s OPD Appointments):', docSubtabAppointments ? 'PASS' : 'FAIL');
console.log('Doctor Subtab Schedule exists (Weekly Schedule):', docSubtabSchedule ? 'PASS' : 'FAIL');
console.log('Doctor Subtab Records exists (Patient Records & Labs):', docSubtabRecords ? 'PASS' : 'FAIL');

// 5. Verify Doctor Sidebar Navigation Buttons
const navDocOverview = indexHtml.includes('id="nav-doc-overview"');
const navDocQueue = indexHtml.includes('id="nav-doc-queue"');
const navDocAppointments = indexHtml.includes('id="nav-doc-appointments"');
const navDocSchedule = indexHtml.includes('id="nav-doc-schedule"');
const navDocRecords = indexHtml.includes('id="nav-doc-records"');

console.log('Doctor Nav has Overview:', navDocOverview ? 'PASS' : 'FAIL');
console.log('Doctor Nav has Live OPD Queue & Cabin:', navDocQueue ? 'PASS' : 'FAIL');
console.log('Doctor Nav has Today\'s OPD Appointments:', navDocAppointments ? 'PASS' : 'FAIL');
console.log('Doctor Nav has Weekly Schedule:', navDocSchedule ? 'PASS' : 'FAIL');
console.log('Doctor Nav has Records:', navDocRecords ? 'PASS' : 'FAIL');

// 6. Verify Hospital Portal Subtabs and Navigation
const navHospOverview = indexHtml.includes('id="nav-hosp-overview"');
const navHospWalkin = indexHtml.includes('id="nav-hosp-walkin"');
const navHospAppointments = indexHtml.includes('id="nav-hosp-appointments"');
const navHospDepartments = indexHtml.includes('id="nav-hosp-departments"');
const hospSubtabWalkin = indexHtml.includes('id="hosp-subtab-walkin"');
const hospSubtabAppointments = indexHtml.includes('id="hosp-subtab-appointments"');

console.log('Hospital Nav has Overview:', navHospOverview ? 'PASS' : 'FAIL');
console.log('Hospital Nav has OPD Clinic Operations & Queue:', navHospWalkin ? 'PASS' : 'FAIL');
console.log('Hospital Nav has Hospital Appointments:', navHospAppointments ? 'PASS' : 'FAIL');
console.log('Hospital Nav has Departments:', navHospDepartments ? 'PASS' : 'FAIL');
console.log('Hospital Subtab Walkin exists:', hospSubtabWalkin ? 'PASS' : 'FAIL');
console.log('Hospital Subtab Appointments exists:', hospSubtabAppointments ? 'PASS' : 'FAIL');

// 7. Verify app.js routers
const openScreenAppointments = appJs.includes("screenId === 'appointments-screen'");
const checkInFunction = appJs.includes('function checkInPatientAppointment');
const showDocSubTabAppointments = appJs.includes("tabName === 'appointments'");
const showHospSubTabWalkin = appJs.includes("tabName === 'walkin'");
console.log('openScreen handles appointments-screen:', openScreenAppointments ? 'PASS' : 'FAIL');
console.log('app.js has checkInPatientAppointment:', checkInFunction ? 'PASS' : 'FAIL');
console.log('showDocSubTab handles appointments:', showDocSubTabAppointments ? 'PASS' : 'FAIL');
console.log('showHospSubTab handles walkin (OPD):', showHospSubTabWalkin ? 'PASS' : 'FAIL');

const allPassed = cssRuleNone && cssRuleActive && (inlineMatches === null) &&
  patientNavAppointments && appointmentsScreen && appointmentsQueueCard &&
  docSubtabOverview && docSubtabQueue && docSubtabAppointments && docSubtabSchedule && docSubtabRecords &&
  navDocOverview && navDocQueue && navDocAppointments && navDocSchedule && navDocRecords &&
  navHospOverview && navHospWalkin && navHospAppointments && navHospDepartments &&
  hospSubtabWalkin && hospSubtabAppointments &&
  openScreenAppointments && checkInFunction && showDocSubTabAppointments && showHospSubTabWalkin;

console.log('======================================================');
console.log('OVERALL SUBTAB & ROUTER VERIFICATION:', allPassed ? '100% ALL CHECKS PASSED' : 'SOME CHECKS FAILED');
console.log('======================================================');
process.exit(allPassed ? 0 : 1);
