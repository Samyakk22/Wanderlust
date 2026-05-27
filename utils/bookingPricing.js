const CLEANING_FEE = 200;
const SERVICE_RATE = 0.12;
const TAX_RATE = 0.05;

function nightsBetween(checkIn, checkOut) {
  const a = new Date(checkIn);
  const b = new Date(checkOut);
  const ms = b - a;
  if (ms <= 0) return 0;
  return Math.max(1, Math.ceil(ms / (1000 * 60 * 60 * 24)));
}

function computeBookingTotals(pricePerNight, checkIn, checkOut) {
  const nights = nightsBetween(checkIn, checkOut);
  const baseAmount = Math.round(Number(pricePerNight) * nights);
  const cleaningFee = CLEANING_FEE;
  const serviceFee = Math.round(baseAmount * SERVICE_RATE);
  const subBeforeTax = baseAmount + cleaningFee + serviceFee;
  const taxes = Math.round(subBeforeTax * TAX_RATE);
  const totalAmount = subBeforeTax + taxes;
  return {
    nights,
    baseAmount,
    cleaningFee,
    serviceFee,
    taxes,
    totalAmount,
  };
}

module.exports = {
  CLEANING_FEE,
  SERVICE_RATE,
  TAX_RATE,
  nightsBetween,
  computeBookingTotals,
};
