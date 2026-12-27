// Section 16.1: Explicit Response Minimization Projectors
// Prevents psychiatric notes, diagnoses, full HKIDs, or emergency contacts from leaking into queue/search/billing views.

export function toPatientSearchResult(patient, matchScore = 0) {
  return {
    model: 'PatientSearchResult',
    id: patient.id,
    patientCode: patient.patientCode,
    englishName: patient.englishName || '',
    chineseName: patient.chineseName || '',
    gender: patient.gender || 'UNKNOWN',
    dateOfBirth: patient.dateOfBirth || null,
    mobile: patient.mobile || '',
    documentType: patient.documentType || 'HKID',
    documentNumberMasked: patient.documentNumberMasked || '',
    createdAt: patient.createdAt,
    matchScore
  };
}

export function toPatientQueueSummary(queueEntry, patient, doctor, appointment = null, estimatedWaitRange = null) {
  return {
    model: 'PatientQueueSummary',
    id: queueEntry.id,
    clinicId: queueEntry.clinicId,
    doctorId: queueEntry.doctorId,
    patientId: queueEntry.patientId,
    appointmentId: queueEntry.appointmentId,
    businessDate: queueEntry.businessDate,
    queueNumber: queueEntry.queueNumber,
    queueDisplay: String(queueEntry.queueNumber).padStart(3, '0'),
    urgency: queueEntry.urgency || 'ROUTINE',
    source: queueEntry.source,
    patientCode: patient?.patientCode || '',
    patientName: patient?.chineseName || patient?.englishName || '',
    patientEnglishName: patient?.englishName || '',
    patientMobile: patient?.mobile || '',
    doctorName: doctor?.nameEn || '',
    appointmentTime: appointment ? appointment.startAt : null,
    arrivedAt: queueEntry.arrivedAt,
    completedAt: queueEntry.completedAt,
    note: queueEntry.note || '',
    memo: queueEntry.memo || '',
    durationMinutes: queueEntry.durationMinutes || 15,
    voucherNumber: queueEntry.voucherNumber || '',
    status: queueEntry.status,
    lifecycleState: queueEntry.lifecycleState || queueEntry.status,
    billingStatus: queueEntry.billingStatus,
    dispensingStatus: queueEntry.dispensingStatus,
    laboratoryStatus: queueEntry.laboratoryStatus,
    estimatedWaitRange
  };
}

export function toPatientBillingSummary(invoice, patient, doctor) {
  return {
    model: 'PatientBillingSummary',
    id: invoice.id,
    invoiceNumber: invoice.invoiceNumber,
    clinicId: invoice.clinicId,
    doctorId: invoice.doctorId,
    patientId: invoice.patientId,
    queueEntryId: invoice.queueEntryId,
    patientCode: patient?.patientCode || '',
    patientName: patient?.chineseName || patient?.englishName || '',
    doctorName: doctor?.nameEn || '',
    status: invoice.status,
    items: (invoice.items || []).map((it) => ({
      id: it.id,
      category: it.category,
      description: it.description,
      quantity: it.quantity,
      unitPriceCents: it.unitPriceCents,
      lineTotalCents: it.lineTotalCents
    })),
    subtotalCents: invoice.subtotalCents,
    discountCents: invoice.discountCents,
    creditCents: invoice.creditCents,
    totalCents: invoice.totalCents,
    paidCents: invoice.paidCents,
    outstandingCents: invoice.outstandingCents,
    issuedAt: invoice.issuedAt,
    createdAt: invoice.createdAt
  };
}
