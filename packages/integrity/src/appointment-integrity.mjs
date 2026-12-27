import { appointmentsOverlap } from '../../utilities/src/index.mjs';

export function checkAppointmentIntegrity(state) {
  const issues = [];
  // INT-009: Confirmed mutually exclusive appointments must not overlap per doctor
  const active = (state.appointments || []).filter((a) => ['SCHEDULED', 'CONFIRMED', 'CHECKED_IN'].includes(a.status));
  for (let i = 0; i < active.length; i++) {
    for (let j = i + 1; j < active.length; j++) {
      if (active[i].doctorId === active[j].doctorId && appointmentsOverlap(active[i].startAt, active[i].endAt, active[j].startAt, active[j].endAt)) {
        issues.push({ id: 'INT-009', message: `Overlapping appointments ${active[i].id} and ${active[j].id}` });
      }
    }
  }
  return issues;
}
