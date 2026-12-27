export const APP_MODULES = Object.freeze([
  {
    id: '01',
    key: 'appointments',
    titleKey: 'modules.appointments',
    zh: '預約資料',
    en: 'Appointments',
    shortcut: 'A',
    hashRoute: '#/Appointment/CurrentQueue?fromFirst=true',
    cleanRoute: '/appointments',
    permission: 'queue.read'
  },
  {
    id: '02',
    key: 'consultations',
    titleKey: 'modules.consultations',
    zh: '診症',
    en: 'Consultation',
    shortcut: 'C',
    hashRoute: '#/Consultation',
    cleanRoute: '/consultations',
    permission: 'consultations.read',
    medicalRecordScoped: true
  },
  {
    id: '03',
    key: 'pharmacy',
    titleKey: 'modules.pharmacy',
    zh: '藥庫資料',
    en: 'Pharmacy',
    shortcut: 'D',
    hashRoute: '#/DrugBook?fromFirst=true',
    cleanRoute: '/pharmacy',
    permission: 'pharmacy.read'
  },
  {
    id: '04',
    key: 'reports',
    titleKey: 'modules.reports',
    zh: '報告',
    en: 'Reports',
    shortcut: 'R',
    hashRoute: '#/Report/ClinicDayReport',
    cleanRoute: '/reports',
    permission: 'reports.read'
  },
  {
    id: '05',
    key: 'patients',
    titleKey: 'modules.patients',
    zh: '病人資料',
    en: 'Patients',
    shortcut: 'P',
    hashRoute: '#/PatientInformation?fromFirst=true',
    cleanRoute: '/patients',
    permission: 'patients.read'
  },
  {
    id: '06',
    key: 'expenses',
    titleKey: 'modules.expenses',
    zh: '支出資料',
    en: 'Expenses',
    shortcut: 'E',
    hashRoute: '#/Expenses/ExpensesPanel',
    cleanRoute: '/expenses',
    permission: 'expenses.read'
  },
  {
    id: '07',
    key: 'warehouse',
    titleKey: 'modules.warehouse',
    zh: '倉庫資料',
    en: 'Warehouse',
    shortcut: 'I',
    hashRoute: '#/WareHouseBook?fromFirst=true',
    cleanRoute: '/warehouse',
    permission: 'warehouse.read'
  },
  {
    id: '08',
    key: 'settings',
    titleKey: 'modules.settings',
    zh: '管理設定',
    en: 'Administration',
    shortcut: 'G',
    hashRoute: '#/ManagementSettings/ClinicInformation',
    cleanRoute: '/settings',
    permission: 'settings.read'
  }
]);
