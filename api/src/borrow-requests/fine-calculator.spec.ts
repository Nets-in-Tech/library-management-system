import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  it('returns 0 when the book is returned on time (exact due date)', () => {
    const dueDate = new Date('2026-12-10T00:00:00.000Z');
    const returnDate = new Date('2026-12-10T00:00:00.000Z');

    expect(calculateFine(dueDate, returnDate, 1.5)).toBe(0);
  });

  it('returns 0 when the book is returned early', () => {
    const dueDate = new Date('2026-12-10T00:00:00.000Z');
    const returnDate = new Date('2026-12-07T00:00:00.000Z');

    expect(calculateFine(dueDate, returnDate, 2)).toBe(0);
  });

  it('calculates the correct fine when returned late', () => {
    const dueDate = new Date('2026-12-10T00:00:00.000Z');
    const returnDate = new Date('2026-12-14T00:00:00.000Z'); // 4 days late

    expect(calculateFine(dueDate, returnDate, 1.5)).toBe(6);
  });

  it('rounds partial overdue days up to the next full day', () => {
    const dueDate = new Date('2026-12-10T10:00:00.000Z');
    const returnDate = new Date('2026-12-11T12:00:00.000Z'); // 1 day + 2 hours -> 2 days

    expect(calculateFine(dueDate, returnDate, 1.0)).toBe(2);
  });
});
