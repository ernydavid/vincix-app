import { useState } from 'react';
import { 
  format, 
  addMonths, 
  subMonths, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  isToday 
} from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

interface CalendarProps {
  selected?: Date;
  onSelect: (date: Date) => void;
  className?: string;
}

export function Calendar({ selected, onSelect, className }: CalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  
  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(currentMonth)),
    end: endOfWeek(endOfMonth(currentMonth))
  });

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  return (
    <div className={cn("p-4 w-[300px] bg-popover border border-border rounded-xl shadow-xl", className)}>
      <div className="flex items-center justify-between mb-4">
        <button 
          onClick={prevMonth}
          className="p-1 hover:bg-muted rounded-full transition-colors"
        >
          <ChevronLeft className="h-4 w-4 text-muted-foreground" />
        </button>
        <div className="font-semibold text-foreground">
          {format(currentMonth, 'MMMM yyyy')}
        </div>
        <button 
          onClick={nextMonth}
          className="p-1 hover:bg-muted rounded-full transition-colors"
        >
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
          <div key={day} className="text-center text-xs text-muted-foreground font-medium w-8">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        <AnimatePresence mode="popLayout" custom={currentMonth}>
          {days.map((day) => (
            <motion.button
              layout
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              key={day.toString()}
              onClick={() => onSelect(day)}
              className={cn(
                "w-8 h-8 flex items-center justify-center text-sm rounded-full transition-all relative z-10",
                !isSameMonth(day, currentMonth) && "text-muted-foreground/30",
                isSameMonth(day, currentMonth) && "text-foreground hover:bg-muted",
                isToday(day) && "text-primary font-bold",
                selected && isSameDay(day, selected) && "bg-primary text-primary-foreground hover:bg-primary"
              )}
            >
              {format(day, 'd')}
              {isToday(day) && !isSameDay(day, selected ?? new Date(0)) && (
                <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-primary rounded-full" />
              )}
            </motion.button>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
