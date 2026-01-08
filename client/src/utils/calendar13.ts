/**
 * 13-Month Calendar Logic (International Fixed Calendar variant)
 * 13 months of 28 days = 364 days.
 * +1 Year Day (end of year)
 * +1 Leap Day (in leap years, typically after June)
 * 
 * Months:
 * 1. January
 * 2. February
 * 3. March
 * 4. April
 * 5. May
 * 6. June
 * 7. Sol (The extra month)
 * 8. July
 * 9. August
 * 10. September
 * 11. October
 * 12. November
 * 13. December
 */

import { isLeapYear, getDayOfYear, startOfYear, addDays, getYear, format } from "date-fns";

export interface Date13 {
  day: number;      // 1-28
  month: number;    // 1-13
  monthName: string;
  year: number;
  isYearDay?: boolean;
  isLeapDay?: boolean;
  gregorianDate: Date;
}

export const MONTH_NAMES_13 = [
  "January", "February", "March", "April", "May", "June", 
  "Sol", 
  "July", "August", "September", "October", "November", "December"
];

export const WEEKDAY_NAMES = [
  "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"
];

export function to13MonthDate(date: Date): Date13 {
  const year = getYear(date);
  const leap = isLeapYear(date);
  const dayOfYear = getDayOfYear(date); // 1-365 or 1-366
  
  // Handling Leap Day (Day 169 in leap years - inserted after June 28)
  // June ends on day 168 (6 * 28 = 168)
  // So Day 169 in a leap year is Leap Day.
  // All subsequent days are shifted by 1.
  
  let adjustedDayOfYear = dayOfYear;
  let isLeapDay = false;
  
  if (leap) {
    if (dayOfYear === 169) {
      return {
        day: 0,
        month: 0,
        monthName: "Leap Day",
        year,
        isLeapDay: true,
        gregorianDate: date
      };
    }
    if (dayOfYear > 169) {
      adjustedDayOfYear = dayOfYear - 1;
    }
  }
  
  // Handling Year Day (Last day of year)
  // Standard year: 365 days. 13 * 28 = 364. Day 365 is Year Day.
  // Leap year: 366 days. Day 169 was skipped. Adjusted 365 is Year Day.
  if (adjustedDayOfYear === 365) {
    return {
      day: 0,
      month: 0,
      monthName: "Year Day",
      year,
      isYearDay: true,
      gregorianDate: date
    };
  }
  
  // Regular 13-month calculation
  const monthIndex = Math.floor((adjustedDayOfYear - 1) / 28);
  const dayOfMonth = ((adjustedDayOfYear - 1) % 28) + 1;
  
  return {
    day: dayOfMonth,
    month: monthIndex + 1, // 1-based
    monthName: MONTH_NAMES_13[monthIndex],
    year,
    gregorianDate: date
  };
}

export function getMonth13Details(monthIndex: number, year: number) {
  // Returns start date of this 13-month month in Gregorian
  // We need to reverse calculate.
  // monthIndex is 0-12
  
  // Start of year
  const yearStart = startOfYear(new Date(year, 0, 1));
  const leap = isLeapYear(yearStart);
  
  // Days before this month starts
  let daysBefore = monthIndex * 28;
  
  // If we are past June (index 5) in a leap year, add 1 day for Leap Day
  if (leap && monthIndex > 5) {
    daysBefore += 1;
  }
  
  const startDate = addDays(yearStart, daysBefore);
  
  // Generate all 28 days
  const days: Date13[] = [];
  for (let i = 0; i < 28; i++) {
    const currentG = addDays(startDate, i);
    days.push(to13MonthDate(currentG));
  }
  
  return {
    name: MONTH_NAMES_13[monthIndex],
    year,
    days,
    startDate,
    leap,
  };
}
