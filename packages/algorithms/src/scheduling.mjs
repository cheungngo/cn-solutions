// Section 6: Half-Open Interval Scheduling, 288-Bit Availability Bitmap & Explainable Slot Scoring

export function mergeHalfOpenIntervals(intervals) {
  const valid = intervals
    .filter((iv) => iv && iv.end > iv.start)
    .sort((a, b) => a.start - b.start || a.end - b.end);
  if (valid.length === 0) return [];
  const merged = [{ start: valid[0].start, end: valid[0].end }];
  for (let i = 1; i < valid.length; i++) {
    const cur = valid[i];
    const last = merged[merged.length - 1];
    if (cur.start <= last.end) {
      last.end = Math.max(last.end, cur.end);
    } else {
      merged.push({ start: cur.start, end: cur.end });
    }
  }
  return merged;
}

// O(n) subtraction of sorted occupied intervals from working intervals
export function subtractOccupiedIntervals(workingIntervals, occupiedIntervals) {
  const work = mergeHalfOpenIntervals(workingIntervals);
  const busy = mergeHalfOpenIntervals(occupiedIntervals);
  if (busy.length === 0) return work;

  const free = [];
  let bIdx = 0;
  for (const w of work) {
    let cursor = w.start;
    while (bIdx < busy.length && busy[bIdx].end <= cursor) bIdx++;
    let scan = bIdx;
    while (scan < busy.length && busy[scan].start < w.end) {
      if (busy[scan].start > cursor) {
        free.push({ start: cursor, end: Math.min(w.end, busy[scan].start) });
      }
      cursor = Math.max(cursor, busy[scan].end);
      if (cursor >= w.end) break;
      scan++;
    }
    if (cursor < w.end) {
      free.push({ start: cursor, end: w.end });
    }
  }
  return free;
}

// Section 6.2: 288 five-minute slots = 36 bytes per doctor per day (0 = Available, 1 = Unavailable)
export class AvailabilityBitmap {
  constructor(openMinute = 9 * 60, closeMinute = 21 * 60) {
    this.bytes = new Uint8Array(36); // 36 * 8 = 288 bits
    // Mark all 288 slots unavailable (1) initially, then open working hours (0)
    this.bytes.fill(0xff);
    this.markRangeAvailable(openMinute, closeMinute);
  }

  _setBit(slotIdx, unavailable) {
    if (slotIdx < 0 || slotIdx >= 288) return;
    const byteIdx = slotIdx >> 3;
    const bitMask = 1 << (slotIdx & 7);
    if (unavailable) this.bytes[byteIdx] |= bitMask;
    else this.bytes[byteIdx] &= ~bitMask;
  }

  isSlotUnavailable(slotIdx) {
    if (slotIdx < 0 || slotIdx >= 288) return true;
    return (this.bytes[slotIdx >> 3] & (1 << (slotIdx & 7))) !== 0;
  }

  markRangeAvailable(startMinute, endMinute) {
    const s = Math.max(0, Math.floor(startMinute / 5));
    const e = Math.min(288, Math.ceil(endMinute / 5));
    for (let i = s; i < e; i++) this._setBit(i, false);
  }

  markRangeUnavailable(startMinute, endMinute) {
    const s = Math.max(0, Math.floor(startMinute / 5));
    const e = Math.min(288, Math.ceil(endMinute / 5));
    for (let i = s; i < e; i++) this._setBit(i, true);
  }

  hasContiguousFreeMinutes(startMinute, durationMinutes) {
    const startSlot = Math.floor(startMinute / 5);
    const neededSlots = Math.ceil(durationMinutes / 5);
    if (startSlot < 0 || startSlot + neededSlots > 288) return false;
    for (let i = 0; i < neededSlots; i++) {
      if (this.isSlotUnavailable(startSlot + i)) return false;
    }
    return true;
  }

  findAvailableSlots(durationMinutes = 15, stepMinutes = 15) {
    const slots = [];
    for (let m = 0; m + durationMinutes <= 24 * 60; m += stepMinutes) {
      if (this.hasContiguousFreeMinutes(m, durationMinutes)) {
        const hh = String(Math.floor(m / 60)).padStart(2, '0');
        const mm = String(m % 60).padStart(2, '0');
        slots.push({ minuteOfDay: m, time: `${hh}:${mm}` });
      }
    }
    return slots;
  }

  byteLength() {
    return this.bytes.byteLength; // Strictly 36 bytes
  }
}

// Section 6.3: Explainable Slot Recommendation Scoring
export function recommendAppointmentSlots({
  bitmap,
  durationMinutes = 15,
  stepMinutes = 15,
  preferredMinute = 10 * 60,
  clinicPreferred = true,
  expectedWaitMinutes = 15,
  topK = 5
}) {
  const candidates = bitmap.findAvailableSlots(durationMinutes, stepMinutes);

  const scored = candidates.map((slot) => {
    const m = slot.minuteOfDay;
    const distanceHours = Math.abs(m - preferredMinute) / 60;
    const patientTimePref = Math.max(0, 1 - distanceHours / 8);

    // Adjacent to an unavailable slot reduces calendar fragmentation!
    const prevSlot = Math.floor(m / 5) - 1;
    const nextSlot = Math.floor((m + durationMinutes) / 5);
    const touchesPrev = prevSlot >= 0 && bitmap.isSlotUnavailable(prevSlot);
    const touchesNext = nextSlot < 288 && bitmap.isSlotUnavailable(nextSlot);
    const reducedFragmentation = touchesPrev && touchesNext ? 1.0 : (touchesPrev || touchesNext ? 0.8 : 0.35);

    // Earlier / packed blocks improve schedule efficiency
    const doctorEfficiency = m >= 9 * 60 && m <= 18 * 60 ? 0.9 : 0.65;
    const waitScore = Math.max(0.2, 1 - Math.min(60, expectedWaitMinutes) / 75);
    const clinicScore = clinicPreferred ? 1.0 : 0.5;

    const totalScore = Number(
      (
        0.35 * patientTimePref +
        0.25 * doctorEfficiency +
        0.20 * reducedFragmentation +
        0.10 * waitScore +
        0.10 * clinicScore
      ).toFixed(4)
    );

    return {
      time: slot.time,
      minuteOfDay: m,
      durationMinutes,
      score: totalScore,
      breakdown: {
        patientTimePreference: Number(patientTimePref.toFixed(3)),
        doctorScheduleEfficiency: doctorEfficiency,
        reducedCalendarFragmentation: reducedFragmentation,
        expectedWaitingTimeScore: Number(waitScore.toFixed(3)),
        clinicPreference: clinicScore
      }
    };
  });

  return scored.sort((a, b) => b.score - a.score || a.minuteOfDay - b.minuteOfDay).slice(0, topK);
}
