import { format, startOfMonth, endOfMonth, isWithinInterval, parseISO } from 'date-fns';

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

export const formatDate = (date: string): string => {
  return format(parseISO(date), 'MMM dd, yyyy');
};

export const getCurrentMonth = (): string => {
  return format(new Date(), 'yyyy-MM');
};

export const getMonthName = (monthStr: string): string => {
  const [year, month] = monthStr.split('-');
  return format(new Date(parseInt(year), parseInt(month) - 1), 'MMMM yyyy');
};

export const isInCurrentMonth = (date: string): boolean => {
  const expenseDate = parseISO(date);
  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);
  
  return isWithinInterval(expenseDate, {
    start: monthStart,
    end: monthEnd,
  });
};