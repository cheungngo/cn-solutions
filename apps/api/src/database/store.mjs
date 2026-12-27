import fs from 'node:fs';
import path from 'node:path';
import { EventEmitter } from 'node:events';
import { createInitialSeedState } from '../../../../database/prisma/seed.mjs';

export class TransactionalStore {
  constructor({ filePath = null, inMemory = false, initialDate = undefined } = {}) {
    this.filePath = filePath;
    this.inMemory = inMemory;
    this.events = new EventEmitter();
    this.events.setMaxListeners(100);
    this._queue = Promise.resolve();

    if (!inMemory && filePath && fs.existsSync(filePath)) {
      this.state = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    } else {
      this.state = createInitialSeedState(initialDate);
      this._persist();
    }
  }

  _persist() {
    if (this.inMemory || !this.filePath) return;
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    const tmp = `${this.filePath}.tmp-${process.pid}`;
    fs.writeFileSync(tmp, JSON.stringify(this.state, null, 2), 'utf8');
    fs.renameSync(tmp, this.filePath);
  }

  read(readerFn) {
    return readerFn(this.state);
  }

  // Serializes concurrent write transactions and atomically rolls back on any thrown error
  runInTransaction(mutatorFn) {
    const task = this._queue.then(async () => {
      const snapshot = structuredClone(this.state);
      const emittedEvents = [];
      const emit = (eventType, clinicId, payload = {}) => {
        emittedEvents.push({ eventType, clinicId, payload, emittedAt: new Date().toISOString() });
      };
      try {
        const result = await mutatorFn(snapshot, emit);
        for (const ev of emittedEvents) {
          snapshot.outboxEvents.push({
            id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            eventType: ev.eventType,
            clinicId: ev.clinicId || null,
            payloadJson: ev.payload,
            processedAt: null,
            createdAt: ev.emittedAt
          });
        }
        this.state = snapshot;
        this._persist();
        for (const ev of emittedEvents) {
          this.events.emit('clinic-event', ev);
        }
        return result;
      } catch (err) {
        // Automatic rollback: this.state remains untouched
        throw err;
      }
    });
    // Keep queue alive even after rejected transactions
    this._queue = task.catch(() => {});
    return task;
  }
}
