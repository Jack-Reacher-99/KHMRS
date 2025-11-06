const { RatePlan } = require('../Constants/enums');

const calculateTotalAmount = (room, checkInDate, checkOutDate) => {
  const checkIn = new Date(checkInDate);
  const checkOut = new Date(checkOutDate);
  const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));

  if (nights <= 0) {
    throw new Error('Check-out date must be after check-in date');
  }

  if (room.rate_plan === RatePlan.MONTHLY && room.monthly_rate && nights >= 30) {
    const months = Math.floor(nights / 30);
    const extraDays = nights % 30;
    return (months * room.monthly_rate) + (extraDays * room.base_rate);
  }

  if (room.rate_plan === RatePlan.WEEKLY && room.weekly_rate && nights >= 7) {
    const weeks = Math.floor(nights / 7);
    const extraDays = nights % 7;
    return (weeks * room.weekly_rate) + (extraDays * room.base_rate);
  }

  return nights * room.base_rate;
};

const calculateNights = (checkInDate, checkOutDate) => {
  const checkIn = new Date(checkInDate);
  const checkOut = new Date(checkOutDate);
  return Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
};

const calculateTax = (amount, taxRate = 0.12) => {
  return amount * taxRate;
};

module.exports = {
  calculateTotalAmount,
  calculateNights,
  calculateTax
};
