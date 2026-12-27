// Section 25.2: Cursor Pagination & Batch Lookup Map (Eliminates N+1 Query Loops)
export function indexById(records = []) {
  const map = new Map();
  for (const r of records) {
    if (r && r.id) map.set(r.id, r);
  }
  return map;
}

export function paginateByCursor(sortedRecords, { cursor = null, limit = 25, idSelector = (r) => r.id } = {}) {
  const boundedLimit = Math.min(200, Math.max(1, Number(limit || 25)));
  let startIdx = 0;
  if (cursor) {
    const found = sortedRecords.findIndex((r) => String(idSelector(r)) === String(cursor));
    if (found >= 0) startIdx = found + 1;
  }
  const slice = sortedRecords.slice(startIdx, startIdx + boundedLimit);
  const hasMore = startIdx + boundedLimit < sortedRecords.length;
  const nextCursor = hasMore && slice.length > 0 ? idSelector(slice[slice.length - 1]) : null;
  return { items: slice, nextCursor, hasMore, totalCount: sortedRecords.length };
}
