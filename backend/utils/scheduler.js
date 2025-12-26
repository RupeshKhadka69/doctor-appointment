const { sortAppointmentRequests } = require("./priority");

// Parse HH:MM into hours and minutes
function parseTimeHM(str) {
  const [hh, mm] = (str || "").split(":").map((s) => parseInt(s, 10));
  return { hh: Number.isNaN(hh) ? 0 : hh, mm: Number.isNaN(mm) ? 0 : mm };
}

// Generate slots for a given doctor on a specific date.
// doctor: { startTime: '09:00', endTime: '17:00', slotDuration: 30 }
// date: Date or date string (the day to generate slots for)
// returns array of { start: Date, end: Date }
function generateSlotsForDay(doctor, date) {
  if (!doctor || !doctor.startTime || !doctor.endTime || !doctor.slotDuration)
    return [];
  const d = new Date(date);
  // normalize to local midnight of the date (preserve timezone)
  const year = d.getFullYear();
  const month = d.getMonth();
  const day = d.getDate();

  const { hh: sh, mm: sm } = parseTimeHM(doctor.startTime);
  const { hh: eh, mm: em } = parseTimeHM(doctor.endTime);

  const slots = [];
  let cursor = new Date(year, month, day, sh, sm, 0, 0);
  const endTime = new Date(year, month, day, eh, em, 0, 0);

  const durationMs = doctor.slotDuration * 60 * 1000;

  while (cursor.getTime() + durationMs <= endTime.getTime()) {
    const start = new Date(cursor);
    const end = new Date(cursor.getTime() + durationMs);
    slots.push({ start, end });
    cursor = new Date(cursor.getTime() + durationMs);
  }

  return slots;
}

// Check overlap between two intervals [aStart,aEnd) and [bStart,bEnd)
function overlaps(aStart, aEnd, bStart, bEnd) {
  return aStart < bEnd && bStart < aEnd;
}

// Assign slots to requests greedily.
// requests: array of appointment request objects (must include _id, isEmergency, requestedAt)
// existingAppointments: array of existing appointments (must include start and end as Dates)
// doctor: doctor object with slot info
// date: Date or string - the day to schedule
// returns array of assignments: { requestId, slot: { start, end } }
function assignSlotsToRequests(requests, existingAppointments, doctor, date) {
  // sort requests by priority (emergency first, then FCFS)
  const queue = sortAppointmentRequests(requests || []);

  // generate slots for the day
  const slots = generateSlotsForDay(doctor, date);

  // build occupied intervals from existing appointments (for that doctor and day)
  const occupied = [];
  const dayStart = new Date(date);
  dayStart.setHours(0, 0, 0, 0);
  const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);

  (existingAppointments || []).forEach((a) => {
    const s = new Date(a.start);
    const e = new Date(a.end);
    // only consider appointments that intersect the day
    if (e > dayStart && s < dayEnd) occupied.push({ start: s, end: e });
  });

  const assignments = [];

  // For each request (ordered by priority), assign earliest slot that does not overlap occupied or already assigned
  for (const req of queue) {
    let assigned = false;
    for (const slot of slots) {
      // check overlap with occupied and previously assigned slots
      const conflict = occupied.some((o) =>
        overlaps(
          o.start.getTime(),
          o.end.getTime(),
          slot.start.getTime(),
          slot.end.getTime()
        )
      );
      if (!conflict) {
        // assign this slot
        assignments.push({
          requestId: req._id,
          slot: { start: slot.start, end: slot.end },
          request: req,
        });
        // mark slot as occupied
        occupied.push({ start: slot.start, end: slot.end });
        assigned = true;
        break;
      }
    }
    // if not assigned, the request remains pending (no slot available)
  }

  return assignments;
}

module.exports = { generateSlotsForDay, assignSlotsToRequests };
