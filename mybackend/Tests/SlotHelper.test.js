const { timeToMinutes, minutesToTime, calculateSlots, isFutureDate } = require('../Helper/SlotHelper');

describe('SlotHelper Utility Tests', () => {
  describe('timeToMinutes', () => {
    test('should convert HH:mm format to total minutes correctly', () => {
      expect(timeToMinutes('00:00')).toBe(0);
      expect(timeToMinutes('09:30')).toBe(570);
      expect(timeToMinutes('17:45')).toBe(1065);
      expect(timeToMinutes('23:59')).toBe(1439);
    });

    test('should throw error for invalid string format or invalid time values', () => {
      expect(() => timeToMinutes('invalid')).toThrow();
      expect(() => timeToMinutes('25:00')).toThrow();
      expect(() => timeToMinutes('10:65')).toThrow();
      expect(() => timeToMinutes(null)).toThrow();
    });
  });

  describe('minutesToTime', () => {
    test('should convert total minutes back to HH:mm string format with leading zeros', () => {
      expect(minutesToTime(0)).toBe('00:00');
      expect(minutesToTime(570)).toBe('09:30');
      expect(minutesToTime(1065)).toBe('17:45');
    });
  });

  describe('calculateSlots', () => {
    test('should calculate correct number of 30-minute time slots', () => {
      const slots = calculateSlots('09:00', '11:00', 30);
      expect(slots).toHaveLength(4);
      expect(slots[0]).toEqual({ startTime: '09:00', endTime: '09:30' });
      expect(slots[1]).toEqual({ startTime: '09:30', endTime: '10:00' });
      expect(slots[2]).toEqual({ startTime: '10:00', endTime: '10:30' });
      expect(slots[3]).toEqual({ startTime: '10:30', endTime: '11:00' });
    });

    test('should calculate correct number of 60-minute time slots', () => {
      const slots = calculateSlots('10:00', '12:00', 60);
      expect(slots).toHaveLength(2);
      expect(slots[0]).toEqual({ startTime: '10:00', endTime: '11:00' });
      expect(slots[1]).toEqual({ startTime: '11:00', endTime: '12:00' });
    });

    test('should throw error if end time is before or equal to start time', () => {
      expect(() => calculateSlots('10:00', '09:00', 30)).toThrow('End time must be strictly after start time');
      expect(() => calculateSlots('10:00', '10:00', 30)).toThrow('End time must be strictly after start time');
    });

    test('should throw error for unsupported slot durations', () => {
      expect(() => calculateSlots('09:00', '10:00', 20)).toThrow('Slot duration must be 15, 30, 45, or 60 minutes');
    });
  });

  describe('isFutureDate', () => {
    test('should return true for a date in the future', () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 10);
      const year = futureDate.getFullYear();
      const month = String(futureDate.getMonth() + 1).padStart(2, '0');
      const day = String(futureDate.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;

      expect(isFutureDate(dateStr)).toBe(true);
    });

    test('should return false for past dates and invalid date formats', () => {
      expect(isFutureDate('2020-01-01')).toBe(false);
      expect(isFutureDate('invalid-date')).toBe(false);
      expect(isFutureDate('')).toBe(false);
    });
  });
});
