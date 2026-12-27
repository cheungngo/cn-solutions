export const API_V1_PREFIX = '/api/v1';

export const API_ENDPOINTS = Object.freeze({
  AUTH_LOGIN: '/api/v1/auth/login',
  AUTH_MFA_VERIFY: '/api/v1/auth/mfa/verify',
  AUTH_LOGOUT: '/api/v1/auth/logout',
  AUTH_ME: '/api/v1/auth/me',
  AUTH_CHANGE_PASSWORD: '/api/v1/auth/change-password',
  AUTH_FORGOT_PASSWORD: '/api/v1/auth/forgot-password',
  AUTH_PERMISSIONS: '/api/v1/auth/permissions',
  PATIENTS_SEARCH: '/api/v1/patients/search',
  PATIENTS: '/api/v1/patients',
  APPOINTMENTS: '/api/v1/appointments',
  QUEUE: '/api/v1/queue',
  CONSULTATIONS: '/api/v1/consultations',
  INVENTORY_ITEMS: '/api/v1/inventory/items',
  DISPENSATIONS: '/api/v1/dispensations',
  INVOICES: '/api/v1/invoices',
  EXPENSES: '/api/v1/expenses',
  ACCOUNTS_PAYABLE: '/api/v1/accounts-payable',
  REPORTS_CATALOG: '/api/v1/reports/catalog',
  REPORTS_GENERATE: '/api/v1/reports/generate',
  AUDIT_LOGS: '/api/v1/audit-logs',
  SETTINGS: '/api/v1/settings',
  EVENTS_STREAM: '/api/v1/events'
});
