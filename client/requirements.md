## Packages
date-fns | Date manipulation for Gregorian calendar
framer-motion | Smooth animations for modal and page transitions
lucide-react | Icons (already in base, but listing for completeness)

## Notes
- Font 'Cinzel' and 'Cormorant Garamond' will be loaded from Google Fonts in index.css
- Calendar logic: 13 months * 28 days = 364 days.
- Day 365 is "Year Day" (outside any month).
- Leap years have "Leap Day" (outside any month, typically after June).
- We will focus on a 13-month view where every month is a perfect 4x7 grid.
- Events API available at /api/events
