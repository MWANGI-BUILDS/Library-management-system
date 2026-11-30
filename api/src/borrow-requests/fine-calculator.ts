const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number,
): number {
  if (!Number.isFinite(ratePerDay) || ratePerDay < 0) {
    throw new RangeError("ratePerDay must be a non-negative finite number");
  }
  if (!Number.isFinite(dueDate.getTime()) || !Number.isFinite(returnDate.getTime())) {
    throw new RangeError("dueDate and returnDate must be valid dates");
  }
  const overdueMilliseconds = returnDate.getTime() - dueDate.getTime();
  if (overdueMilliseconds <= 0) return 0;
  const overdueDays = Math.ceil(overdueMilliseconds / MILLISECONDS_PER_DAY);
  return Math.round(overdueDays * ratePerDay * 100) / 100;
}
