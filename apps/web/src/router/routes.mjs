// Complete Route Registry supporting all 35+ verified CSX hash routes & clean aliases
export const ROUTE_REGISTRY = Object.freeze([
  { pattern: '/login', view: 'auth.login' },
  { pattern: '/', view: 'dashboard.home' },
  { pattern: '/forbidden', view: 'system.forbidden' },

  // Module 1: Appointments (11 sub-tabs)
  { pattern: '/Appointment/CurrentQueue', view: 'appointments', tab: '1' },
  { pattern: '/appointments', view: 'appointments', tab: '1' },
  { pattern: '/appointments/queue', view: 'appointments', tab: '1' },
  { pattern: '/Appointment/TodayAppointment', view: 'appointments', tab: '2' },
  { pattern: '/Appointment/AppointmentLog', view: 'appointments', tab: '3' },
  { pattern: '/Appointment/WeeklyView', view: 'appointments', tab: '4' },
  { pattern: '/appointment/newpatient/newpatient', view: 'appointments', tab: '5' },
  { pattern: '/Appointment/Preapproval', view: 'appointments', tab: '6' },
  { pattern: '/Appointment/VoiceMessage', view: 'appointments', tab: '7' },
  { pattern: '/Appointment/PublicHoliday', view: 'appointments', tab: '8' },
  { pattern: '/Appointment/Recall', view: 'appointments', tab: '9' },
  { pattern: '/Appointment/Laboratory', view: 'appointments', tab: '0' },
  { pattern: '/Appointment/AppointReminder', view: 'appointments', tab: '-' },

  // Module 2: Consultation & EMR
  { pattern: '/Consultation', view: 'consultation' },
  { pattern: '/consultations', view: 'consultation' },

  // Module 3: Pharmacy
  { pattern: '/DrugBook', view: 'pharmacy' },
  { pattern: '/pharmacy', view: 'pharmacy' },

  // Module 4: Reports (9 sub-tabs)
  { pattern: '/Report/ClinicDayReport', view: 'reports', tab: '1' },
  { pattern: '/reports', view: 'reports', tab: '1' },
  { pattern: '/Report/ClinicMonthReport', view: 'reports', tab: '2' },
  { pattern: '/Report/ClinicTimeReport', view: 'reports', tab: '3' },
  { pattern: '/Report/DoctorDayReport', view: 'reports', tab: '4' },
  { pattern: '/Report/DoctorMonthReport', view: 'reports', tab: '5' },
  { pattern: '/Report/DoctorTimeReport', view: 'reports', tab: '6' },
  { pattern: '/Report/ManagementReport', view: 'reports', tab: '7' },
  { pattern: '/Report/AuditTrailReport', view: 'reports', tab: '8' },
  { pattern: '/Report/PosReport', view: 'reports', tab: '9' },

  // Module 5: Patients
  { pattern: '/PatientInformation', view: 'patients.directory' },
  { pattern: '/patients', view: 'patients.directory' },
  { pattern: '/patient/index/addpatient', view: 'patients.form' },
  { pattern: '/patients/new', view: 'patients.form' },

  // Module 6: Expenses & Accounts Payable
  { pattern: '/Expenses/ExpensesPanel', view: 'expenses', tab: 'X' },
  { pattern: '/expenses', view: 'expenses', tab: 'X' },
  { pattern: '/Expenses/AccountPayable', view: 'expenses', tab: 'U' },

  // Module 7: Warehouse
  { pattern: '/WareHouseBook', view: 'warehouse' },
  { pattern: '/warehouse', view: 'warehouse' },

  // Module 8: Administration (14 leaf pages)
  { pattern: '/ManagementSettings/ClinicInformation', view: 'settings', page: 'clinic' },
  { pattern: '/settings', view: 'settings', page: 'clinic' },
  { pattern: '/ManagementSettings/DoctorInformation', view: 'settings', page: 'doctor' },
  { pattern: '/ManagementSettings/UserInformation/UserManagement', view: 'settings', page: 'userManagement' },
  { pattern: '/ManagementSettings/UserInformation/RoleManagement', view: 'settings', page: 'roleManagement' },
  { pattern: '/ManagementSettings/PrinterTemplate', view: 'settings', page: 'printers' },
  { pattern: '/ManagementSettings/ChargeAccount', view: 'settings', page: 'chargeAccounts' },
  { pattern: '/ManagementSettings/ChargeProject', view: 'settings', page: 'chargeItems' },
  { pattern: '/ManagementSettings/AppointmentNotes', view: 'settings', page: 'appointmentNotes' },
  { pattern: '/ManagementSettings/analysis', view: 'settings', page: 'laboratoryCatalog' },
  { pattern: '/ManagementSettings/DoctorMedicalThesaurus', view: 'settings', page: 'doctorThesaurus' },
  { pattern: '/ManagementSettings/AddressBook', view: 'settings', page: 'addressBook' },
  { pattern: '/ManagementSettings/MedicalThesaurus', view: 'settings', page: 'medicalThesaurus' },
  { pattern: '/ManagementSettings/FileTemplate', view: 'settings', page: 'fileTemplates' },
  { pattern: '/ManagementSettings/ProgramSettings', view: 'settings', page: 'programSettings' },
  { pattern: '/ManagementSettings/OperationalIntegrity', view: 'settings', page: 'operationalIntegrity' }
]);

export function resolveHashRoute(rawHash) {
  const cleaned = String(rawHash || '#/').replace(/^#/, '') || '/';
  const [pathPart, queryString = ''] = cleaned.split('?');
  const params = Object.fromEntries(new URLSearchParams(queryString).entries());
  const normalizedPath = pathPart.toLowerCase();
  const matched = ROUTE_REGISTRY.find((r) => r.pattern.toLowerCase() === normalizedPath);
  return matched
    ? { ...matched, path: pathPart, query: params }
    : { pattern: '/', view: 'dashboard.home', path: '/', query: params };
}
