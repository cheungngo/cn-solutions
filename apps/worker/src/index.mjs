import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TransactionalStore } from '../../api/src/database/store.mjs';
import { processDueReminders } from './reminders/reminder-worker.mjs';
import { runInventoryReconciliationAndExpiryScan } from './inventory/inventory-worker.mjs';
import { drainOutboxEvents } from './notifications/outbox-worker.mjs';
import { verifyFinancialReconciliation } from './reports/report-worker.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export async function runWorkerCycle(store, now = new Date()) {
  const reminders = await processDueReminders(store, now);
  const inventory = await runInventoryReconciliationAndExpiryScan(store);
  const outbox = await drainOutboxEvents(store);
  const finance = await verifyFinancialReconciliation(store);
  return { reminders, inventory, outbox, finance };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const store = new TransactionalStore({
    filePath: process.env.CNS_DATA_FILE || path.resolve(__dirname, '../../api/data/cns-store.json')
  });
  const summary = await runWorkerCycle(store);
  console.log('CN Solutions background worker cycle completed:', JSON.stringify(summary, null, 2));
}
