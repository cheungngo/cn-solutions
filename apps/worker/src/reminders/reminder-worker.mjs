// Section 31.2 & 31.3: Reliable Appointment Reminder Worker
// Verifies latest appointmentVersion and active status so cancelled/rescheduled reminders are skipped (Test T022).

export async function processDueReminders(store, now = new Date()) {
  return store.runInTransaction((state) => {
    const dispatched = [];
    const skipped = [];

    for (const job of state.appointmentReminders) {
      if (job.status !== 'PENDING') continue;
      if (new Date(job.scheduledAt).getTime() > now.getTime()) continue;

      const appt = state.appointments.find((a) => a.id === job.appointmentId);
      if (!appt || !['SCHEDULED', 'CONFIRMED'].includes(appt.status)) {
        job.status = 'SKIPPED_INACTIVE';
        skipped.push(job.id);
        continue;
      }

      if (appt.version !== job.appointmentVersion) {
        job.status = 'SKIPPED_SUPERSEDED_VERSION';
        skipped.push(job.id);
        continue;
      }

      const patient = state.patients.find((p) => p.id === appt.patientId);
      if (!patient || patient.active === false) {
        job.status = 'SKIPPED_NO_PATIENT';
        skipped.push(job.id);
        continue;
      }

      job.status = 'SENT';
      job.sentAt = now.toISOString();
      dispatched.push({
        reminderId: job.id,
        appointmentId: appt.id,
        channel: job.channel,
        patientCode: patient.patientCode
      });
    }

    return { dispatched, skipped };
  });
}
