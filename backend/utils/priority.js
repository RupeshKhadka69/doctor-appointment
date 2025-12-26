// Priority utilities for appointment requests
// Rules:
// - Emergency requests served before normal
// - Within same priority, earlier requestedAt served first
// - Tie-breaker: MongoDB _id (which embeds time) to ensure stable ordering

function toTimestamp(v) {
  if (v == null) return 0;
  if (typeof v === "number") return v;
  const t = new Date(v).getTime();
  return Number.isNaN(t) ? 0 : t;
}

function requestComparator(a, b) {
  // emergency first
  if (a.isEmergency && !b.isEmergency) return -1;
  if (!a.isEmergency && b.isEmergency) return 1;

  // same priority -> compare requestedAt (older first)
  const at = toTimestamp(a.requestedAt || a.requestedAt);
  const bt = toTimestamp(b.requestedAt || b.requestedAt);
  if (at < bt) return -1;
  if (at > bt) return 1;

  // final tie-breaker: use string comparison of _id (ObjectId is increasing by time)
  if (a._id && b._id) {
    if (a._id.toString() < b._id.toString()) return -1;
    if (a._id.toString() > b._id.toString()) return 1;
  }

  return 0;
}

function sortAppointmentRequests(arr) {
  return arr.slice().sort(requestComparator);
}

module.exports = { requestComparator, sortAppointmentRequests };
