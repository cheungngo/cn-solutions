export function createClinicContextState(availableClinics = [], availableDoctors = []) {
  const defaultClinic = availableClinics.find((c) => c.code === 'PH303A') || availableClinics[0] || null;
  return {
    activeClinicId: defaultClinic ? defaultClinic.id : null,
    activeDoctorId: 'ALL',
    availableClinics,
    availableDoctors,
    selectedPatient: null,
    selectedQueueEntry: null,
    hasUnsavedWork: false
  };
}

export function switchActiveClinic(ctx, nextClinicId, allDoctors = []) {
  const allowed = ctx.availableClinics.some((c) => c.id === nextClinicId);
  if (!allowed) {
    throw new Error('Clinic is not available for current user.');
  }
  ctx.activeClinicId = nextClinicId;
  ctx.activeDoctorId = 'ALL';
  // Section 27.1: Clear current patient & queue selection when changing clinic
  ctx.selectedPatient = null;
  ctx.selectedQueueEntry = null;
  ctx.hasUnsavedWork = false;
  ctx.availableDoctors = allDoctors.filter(
    (d) => !Array.isArray(d.clinicIds) || d.clinicIds.includes(nextClinicId)
  );
  return ctx;
}
