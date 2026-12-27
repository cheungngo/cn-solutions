// Section 12: Incremental Reporting Projections & HKT Freshness Stamp
export function formatHktFreshness(date = new Date()) {
  const timeStr = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Hong_Kong',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }).format(date);
  return `Data updated: ${timeStr} HKT`;
}

export function rebuildIncrementalReportProjections(state) {
  const dailyClinic = {};
  const dailyDoctor = {};
  const dailyPayment = {};
  const dailyExpenses = {};
  const monthlyFinance = {};

  for (const inv of state.invoices || []) {
    if (inv.status === 'VOIDED' || inv.status === 'DRAFT') continue;
    const dt = (inv.issuedAt || inv.createdAt || '').slice(0, 10);
    const ym = dt.slice(0, 7);
    const net = Number(inv.totalCents || 0) - Number(inv.creditCents || 0);

    const cKey = `${inv.clinicId}|${dt}`;
    dailyClinic[cKey] = dailyClinic[cKey] || { clinicId: inv.clinicId, date: dt, invoiceCount: 0, revenueCents: 0, paidCents: 0, outstandingCents: 0 };
    dailyClinic[cKey].invoiceCount += 1;
    dailyClinic[cKey].revenueCents += net;
    dailyClinic[cKey].paidCents += Number(inv.paidCents || 0);
    dailyClinic[cKey].outstandingCents += Number(inv.outstandingCents || 0);

    if (inv.doctorId) {
      const dKey = `${inv.clinicId}|${inv.doctorId}|${dt}`;
      dailyDoctor[dKey] = dailyDoctor[dKey] || { clinicId: inv.clinicId, doctorId: inv.doctorId, date: dt, invoiceCount: 0, revenueCents: 0 };
      dailyDoctor[dKey].invoiceCount += 1;
      dailyDoctor[dKey].revenueCents += net;
    }

    const mKey = `${inv.clinicId}|${ym}`;
    monthlyFinance[mKey] = monthlyFinance[mKey] || { clinicId: inv.clinicId, month: ym, revenueCents: 0, expensesCents: 0 };
    monthlyFinance[mKey].revenueCents += net;
  }

  for (const pay of state.payments || []) {
    const dt = (pay.receivedAt || '').slice(0, 10);
    const pKey = `${pay.clinicId}|${pay.method}|${dt}`;
    dailyPayment[pKey] = dailyPayment[pKey] || { clinicId: pay.clinicId, method: pay.method, date: dt, txCount: 0, collectedCents: 0 };
    dailyPayment[pKey].txCount += 1;
    dailyPayment[pKey].collectedCents += Number(pay.amountCents || 0);
  }

  for (const exp of state.expenses || []) {
    const dt = exp.expenseDate;
    const ym = dt.slice(0, 7);
    const eKey = `${exp.clinicId}|${dt}`;
    dailyExpenses[eKey] = dailyExpenses[eKey] || { clinicId: exp.clinicId, date: dt, expenseCount: 0, amountCents: 0 };
    dailyExpenses[eKey].expenseCount += 1;
    dailyExpenses[eKey].amountCents += Number(exp.amountCents || 0);

    const mKey = `${exp.clinicId}|${ym}`;
    monthlyFinance[mKey] = monthlyFinance[mKey] || { clinicId: exp.clinicId, month: ym, revenueCents: 0, expensesCents: 0 };
    monthlyFinance[mKey].expensesCents += Number(exp.amountCents || 0);
  }

  const now = new Date();
  return {
    updatedAtIso: now.toISOString(),
    freshnessLabel: formatHktFreshness(now),
    reportDailyClinic: Object.values(dailyClinic),
    reportDailyDoctor: Object.values(dailyDoctor),
    reportDailyPayment: Object.values(dailyPayment),
    reportDailyExpenses: Object.values(dailyExpenses),
    reportMonthlyFinance: Object.values(monthlyFinance)
  };
}
