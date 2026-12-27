// Section 26: Patient Context Consistency Guard
// Discards stale asynchronous responses if the clinician switches from Patient A to Patient B mid-flight.

export class PatientContextGuard {
  constructor() {
    this.activePatientId = null;
    this.generation = 0;
    this.abortController = null;
  }

  switchPatient(nextPatientId) {
    if (this.abortController) {
      try { this.abortController.abort(); } catch {}
    }
    this.activePatientId = nextPatientId || null;
    this.generation += 1;
    this.abortController = typeof AbortController !== 'undefined' ? new AbortController() : null;
    return {
      patientId: this.activePatientId,
      generation: this.generation,
      signal: this.abortController?.signal
    };
  }

  isCurrent(ticket) {
    return Boolean(ticket && ticket.generation === this.generation && ticket.patientId === this.activePatientId);
  }
}

export function computeVirtualWindow(items = [], { scrollTop = 0, rowHeight = 40, viewportHeight = 480, overscan = 5 } = {}) {
  const total = items.length;
  const startIndex = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
  const visibleCount = Math.ceil(viewportHeight / rowHeight) + overscan * 2;
  const endIndex = Math.min(total, startIndex + visibleCount);
  return {
    visibleItems: items.slice(startIndex, endIndex),
    startIndex,
    endIndex,
    topPaddingPx: startIndex * rowHeight,
    bottomPaddingPx: Math.max(0, (total - endIndex) * rowHeight),
    totalHeightPx: total * rowHeight
  };
}

export function createDebouncer(fn, delayMs = 1500) {
  let timer = null;
  return {
    schedule(...args) {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        timer = null;
        fn(...args);
      }, delayMs);
    },
    cancel() {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
    }
  };
}
