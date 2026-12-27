export class ValidationError extends Error {
  constructor(message, fieldErrors = {}) {
    super(message);
    this.name = 'ValidationError';
    this.statusCode = 400;
    this.fieldErrors = fieldErrors;
  }
}

export function validatePatientPayload(dto, { isUpdate = false } = {}) {
  const errors = {};
  if (!isUpdate && !dto.englishName && !dto.chineseName) {
    errors.name = 'Either English name or Chinese name is required.';
  }
  if (dto.gender && !['MALE', 'FEMALE', 'UNKNOWN'].includes(dto.gender)) {
    errors.gender = 'Gender must be MALE, FEMALE, or UNKNOWN.';
  }
  if (dto.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dto.email)) {
    errors.email = 'Invalid email format.';
  }
  if (dto.dateOfBirth && !/^\d{4}-\d{2}-\d{2}$/.test(dto.dateOfBirth)) {
    errors.dateOfBirth = 'Date of birth must be YYYY-MM-DD.';
  }
  if (Object.keys(errors).length > 0) {
    throw new ValidationError('Patient validation failed', errors);
  }
  return true;
}

export function validateAppointmentPayload(dto) {
  const errors = {};
  if (!dto.clinicId) errors.clinicId = 'Clinic is required.';
  if (!dto.doctorId) errors.doctorId = 'Doctor is required.';
  if (!dto.patientId) errors.patientId = 'Patient is required.';
  if (!dto.startAt || Number.isNaN(Date.parse(dto.startAt))) {
    errors.startAt = 'Valid startAt ISO timestamp is required.';
  }
  if (Object.keys(errors).length > 0) {
    throw new ValidationError('Appointment validation failed', errors);
  }
  return true;
}
