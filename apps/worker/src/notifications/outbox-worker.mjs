export async function drainOutboxEvents(store) {
  return store.runInTransaction((state) => {
    let processed = 0;
    const nowIso = new Date().toISOString();
    for (const ev of state.outboxEvents) {
      if (!ev.processedAt) {
        ev.processedAt = nowIso;
        processed += 1;
      }
    }
    return { processed };
  });
}
