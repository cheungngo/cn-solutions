import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TransactionalStore } from '../../api/src/database/store.mjs';
import { processDueReminders } from './reminders/reminder-worker.mjs';
import { runInventoryReconciliationAndExpiryScan } from './inventory/inventory-worker.mjs';
import { verifyFinancialReconciliation } from './reports/report-worker.mjs';
import { processTransactionalOutboxBatch } from '../../../packages/transactions/src/index.mjs';
import { rebuildIncrementalReportProjections } from '../../../packages/algorithms/src/reporting-projections.mjs';
import { runFullIntegritySuite } from '../../../packages/integrity/src/reconciliation-engine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export async function runWorkerCycle(store, now = new Date()) {
  const reminders = await processDueReminders(store, now);
  const outbox = await processTransactionalOutboxBatch(
    store,
    {
      '*': async (_, st) => {
        await st.runInTransaction((state) => {
          state.reportProjections = rebuildIncrementalReportProjections(state);
        });
      }
    },
    { now }
  );
  const inventory = await runInventoryReconciliationAndExpiryScan(store);
  const finance = await verifyFinancialReconciliation(store);
  const integrity = store.read((state) => runFullIntegritySuite(state));

  await store.runInTransaction((state) => {
    state.reconciliationRuns = state.reconciliationRuns || [];
    state.reconciliationRuns.unshift({
      id: `rec-${Date.now()}`,
      runType: 'WORKER_FULL_RECONCILIATION',
      healthy: integrity.healthy && finance.reconciled,
      summaryJson: { passedInvariants: integrity.passedInvariants, totalInvariants: integrity.totalInvariants },
      executedAt: now.toISOString()
    });
    if (state.reconciliationRuns.length > 50) state.reconciliationRuns.length = 50;
  });

  return { reminders, outbox, inventory, finance, integrity };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const store = new TransactionalStore({
    filePath: process.env.CNS_DATA_FILE || path.resolve(__dirname, '../../api/data/cns-store.json')
  });
  const summary = await runWorkerCycle(store);
  console.log('CN Solutions v2.0.0 background worker cycle completed:', JSON.stringify(summary, null, 2));
}
