import { useState, useMemo } from "react";
import { format, addMonths, subMonths, isSameDay } from "date-fns";
import { ChevronLeft, ChevronRight, Sparkles, Calendar, Search } from "lucide-react";
import { to13MonthDate, getMonth13Details, WEEKDAY_NAMES, MONTH_NAMES_13, Date13 } from "@/utils/calendar13";
import { useEvents, useDeleteEvent } from "@/hooks/use-events";
import { OrnamentalBorder } from "@/components/OrnamentalBorder";
import { EventModal } from "@/components/EventModal";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

export default function Home() {
  // State for Gregorian Navigation
  // We navigate by 13-month months, but we track a reference Gregorian date
  // to know which "month index" we are on.
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date13 | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Get current 13-month date details
  const current13 = to13MonthDate(currentDate);
  const currentMonthIndex = current13.month - 1; // 0-based for array
  
  // Calculate the view based on current 13-month month
  // If we are on Year Day or Leap Day, we might want to just show the nearest month
  // or handle them as special views. For simplicity, we stick to the month view.
  const displayMonthIndex = Math.max(0, Math.min(12, currentMonthIndex === -1 ? 0 : currentMonthIndex));
  const monthData = getMonth13Details(displayMonthIndex, current13.year);
  
  // Fetch events
  const { data: events, isLoading } = useEvents();
  const { mutate: deleteEvent } = useDeleteEvent();

  const handlePrevMonth = () => {
    // Subtract 28 days to go to previous month roughly, but logic is tricky.
    // Better: decrement month index.
    const prevIndex = displayMonthIndex - 1;
    if (prevIndex < 0) {
      // Go to previous year's last month (December)
      const prevYear = current13.year - 1;
      // December starts approx (12 * 28) days into year
      // Let's just set the date to Dec 1st of prev year in 13-cal
      const prevYearDecStart = getMonth13Details(12, prevYear).startDate;
      setCurrentDate(prevYearDecStart);
    } else {
      const prevMonthStart = getMonth13Details(prevIndex, current13.year).startDate;
      setCurrentDate(prevMonthStart);
    }
  };

  const handleNextMonth = () => {
    const nextIndex = displayMonthIndex + 1;
    if (nextIndex > 12) {
      // Go to next year Jan
      const nextYear = current13.year + 1;
      const nextYearStart = getMonth13Details(0, nextYear).startDate;
      setCurrentDate(nextYearStart);
    } else {
      const nextMonthStart = getMonth13Details(nextIndex, current13.year).startDate;
      setCurrentDate(nextMonthStart);
    }
  };

  const handleDayClick = (day13: Date13) => {
    setSelectedDate(day13);
    setIsModalOpen(true);
  };

  // Get events for specific day
  const getEventsForDay = (date: Date) => {
    if (!events) return [];
    return events.filter(e => isSameDay(new Date(e.startDate), date));
  };

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 flex flex-col items-center">
      
      {/* Header Section */}
      <header className="text-center mb-12 relative max-w-4xl w-full">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="flex items-center justify-center gap-4 mb-2">
            <div className="h-px bg-gradient-to-r from-transparent via-accent to-transparent w-24 opacity-50" />
            <Sparkles className="text-accent w-6 h-6 animate-pulse" />
            <div className="h-px bg-gradient-to-r from-transparent via-accent to-transparent w-24 opacity-50" />
          </div>
          <h1 className="text-5xl md:text-6xl font-display text-primary drop-shadow-sm mb-4">
            The Solstice Chronicle
          </h1>
          <p className="text-xl text-muted-foreground font-body italic">
            Reclaiming the natural rhythm of time
          </p>
        </motion.div>
        
        {/* Today's Dual Date Display */}
        <div className="mt-8 bg-card/60 backdrop-blur-sm border border-accent/20 rounded-2xl p-6 inline-block shadow-lg">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center divide-y md:divide-y-0 md:divide-x divide-accent/20">
            <div className="px-6 text-center">
              <span className="block text-xs uppercase tracking-widest text-muted-foreground mb-1 font-sans">Gregorian</span>
              <div className="text-2xl font-bold font-display text-foreground">
                {format(new Date(), "MMMM d, yyyy")}
              </div>
            </div>
            <div className="px-6 text-center">
              <span className="block text-xs uppercase tracking-widest text-accent mb-1 font-sans font-bold">13-Month</span>
              <div className="text-2xl font-bold font-display text-primary">
                {to13MonthDate(new Date()).monthName} {to13MonthDate(new Date()).day}, {to13MonthDate(new Date()).year}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Calendar Interface */}
      <main className="w-full max-w-5xl">
        <OrnamentalBorder variant="full" className="mb-8">
          
          {/* Calendar Controls */}
          <div className="flex items-center justify-between mb-8 px-4">
            <button 
              onClick={handlePrevMonth}
              className="p-2 hover:bg-accent/10 rounded-full text-primary transition-colors group"
            >
              <ChevronLeft className="w-8 h-8 group-hover:-translate-x-1 transition-transform" />
            </button>
            
            <div className="text-center">
              <h2 className="text-4xl font-display text-primary font-bold">
                {monthData.name}
              </h2>
              <div className="text-lg text-muted-foreground font-body mt-1">
                {monthData.year}
              </div>
            </div>
            
            <button 
              onClick={handleNextMonth}
              className="p-2 hover:bg-accent/10 rounded-full text-primary transition-colors group"
            >
              <ChevronRight className="w-8 h-8 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-px bg-border/30 rounded-lg overflow-hidden border border-border/50 shadow-inner">
            {/* Weekday Headers */}
            {WEEKDAY_NAMES.map((day) => (
              <div key={day} className="bg-primary/5 p-3 text-center">
                <span className="font-display font-bold text-primary text-sm uppercase tracking-wider">
                  {day.substring(0, 3)}
                </span>
              </div>
            ))}

            {/* Days */}
            {monthData.days.map((day13, idx) => {
              const isToday = isSameDay(day13.gregorianDate, new Date());
              const dayEvents = getEventsForDay(day13.gregorianDate);
              
              return (
                <motion.div
                  key={`${day13.month}-${day13.day}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: idx * 0.01 }}
                  onClick={() => handleDayClick(day13)}
                  className={cn(
                    "min-h-[120px] bg-background/80 p-3 relative cursor-pointer group transition-all duration-300 hover:bg-white hover:z-10",
                    isToday && "bg-accent/10 shadow-[inset_0_0_0_2px_rgba(218,165,32,0.5)]"
                  )}
                >
                  <div className="flex justify-between items-start">
                    <span className={cn(
                      "font-display text-lg font-bold w-8 h-8 flex items-center justify-center rounded-full transition-colors",
                      isToday ? "bg-accent text-accent-foreground shadow-sm" : "text-muted-foreground group-hover:text-primary group-hover:bg-primary/5"
                    )}>
                      {day13.day}
                    </span>
                    {/* Gregorian hint */}
                    <span className="text-[10px] text-muted-foreground/50 font-sans group-hover:text-muted-foreground transition-colors">
                      {format(day13.gregorianDate, "MMM d")}
                    </span>
                  </div>

                  {/* Events List */}
                  <div className="mt-2 space-y-1">
                    {dayEvents.map(event => (
                      <div 
                        key={event.id}
                        className="text-xs px-2 py-1 rounded bg-primary/10 text-primary-foreground font-medium truncate border-l-2 border-primary group-hover:bg-primary/20 transition-colors"
                        title={event.title}
                      >
                        {event.title}
                      </div>
                    ))}
                  </div>
                  
                  {/* Hover Add Hint */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 pointer-events-none">
                    <PlusIcon className="w-6 h-6 text-accent/50" />
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Footer Info */}
          <div className="mt-4 text-center text-sm text-muted-foreground font-body italic">
            Every month in this calendar has exactly 28 days, creating a perfect rhythm of 4 weeks.
          </div>
        </OrnamentalBorder>

        {/* Special Days Alert */}
        {(monthData.leap && monthData.name === "June") && (
          <div className="mt-4 p-4 bg-accent/20 border border-accent rounded-lg text-center font-display text-accent-foreground">
            <Sparkles className="inline-block w-4 h-4 mr-2" />
            Prepare for <strong>Leap Day</strong> following this month!
          </div>
        )}
        {(monthData.name === "December") && (
          <div className="mt-4 p-4 bg-accent/20 border border-accent rounded-lg text-center font-display text-accent-foreground">
            <Sparkles className="inline-block w-4 h-4 mr-2" />
            Prepare for <strong>Year Day</strong> following this month!
          </div>
        )}

      </main>

      <EventModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        selectedDate={selectedDate}
      />
    </div>
  );
}

function PlusIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg 
      {...props}
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </svg>
  );
}
