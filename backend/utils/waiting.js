// Waiting time utilities
// waitingTime = queuePosition * durationMinutes

function attachWaitingTimes(requests, durationMinutes) {
  const dur = Number(durationMinutes) || 0;
  return requests.map((r, idx) => {
    // convert mongoose doc to plain object if needed
    const obj =
      typeof r.toObject === "function" ? r.toObject() : Object.assign({}, r);
    obj.waitingTimeMinutes = idx * dur;
    return obj;
  });
}

module.exports = { attachWaitingTimes };
