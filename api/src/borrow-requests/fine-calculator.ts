const MS_PER_DAY = 1000 * 60 * 60 * 24;

/**
 * Computes the overdue fine amount for a returned book.
 * Returns 0 if returned on or before the due date or if ratePerDay <= 0.
 */
export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay = 1.0,
): number {
  if (ratePerDay <= 0) {
    return 0;
  }

  const dueMs = dueDate.getTime();
  const returnMs = returnDate.getTime();

  if (returnMs <= dueMs) {
    return 0;
  }

  const daysLate = Math.ceil((returnMs - dueMs) / MS_PER_DAY);
  return Math.round(daysLate * ratePerDay * 100) / 100;
}
