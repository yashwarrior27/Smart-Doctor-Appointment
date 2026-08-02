function timeToMinutes(timeStr) {
  if (!timeStr || typeof timeStr !== 'string' || !timeStr.includes(':')) {
    throw new Error(`Invalid time string: "${timeStr}". Expected "HH:mm".`);
  }
  const [hours, minutes] = timeStr.split(':').map(Number);
  if (isNaN(hours) || isNaN(minutes) || hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
    throw new Error(`Invalid time values: "${timeStr}"`);
  }
  return hours * 60 + minutes;
}

function minutesToTime(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60).toString().padStart(2, '0');
  const minutes = (totalMinutes % 60).toString().padStart(2, '0');
  return `${hours}:${minutes}`;
}

function calculateSlots(startTime, endTime, durationMinutes) {
  const startMins = timeToMinutes(startTime);
  const endMins = timeToMinutes(endTime);

  if (endMins <= startMins) {
    throw new Error('End time must be strictly after start time');
  }

  if (![15, 30, 45, 60].includes(Number(durationMinutes))) {
    throw new Error('Slot duration must be 15, 30, 45, or 60 minutes');
  }

  const duration = Number(durationMinutes);
  const slots = [];
  let current = startMins;

  while (current + duration <= endMins) {
    const slotStart = minutesToTime(current);
    const slotEnd = minutesToTime(current + duration);
    slots.push({
      startTime: slotStart,
      endTime: slotEnd
    });
    current += duration;
  }

  return slots;
}

function isFutureDate(dateStr) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return false;
  }

  const [year, month, day] = dateStr.split('-').map(Number);
  const inputDate = new Date(year, month - 1, day);
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return inputDate > today;
}

module.exports = {
  timeToMinutes,
  minutesToTime,
  calculateSlots,
  isFutureDate
};
