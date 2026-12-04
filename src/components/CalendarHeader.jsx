import { ChevronLeft, ChevronRight, Sun, Moon } from 'lucide-react';
import { MONTHS } from '../utils/dateUtils';

export default function CalendarHeader({
  year,
  month,
  onPrevMonth,
  onNextMonth,
  onToday,
  theme,
  onToggleTheme,
}) {
  return (
    <div className="flex items-center justify-between mb-4">
      <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
        {MONTHS[month]} <span className="text-zinc-400 dark:text-zinc-500 font-normal">{year}</span>
      </h1>
      <div className="flex items-center gap-1.5">
        <button
          onClick={onToggleTheme}
          aria-label="Theme"
          className="p-1.5 bg-white hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-md transition-colors text-zinc-700 dark:text-zinc-300"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
        <button
          onClick={onToday}
          className="px-3 py-1.5 text-xs font-medium bg-white hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-md transition-colors text-zinc-700 dark:text-zinc-200"
        >
          Today
        </button>
        <button
          onClick={onPrevMonth}
          aria-label="Prev"
          className="p-1.5 bg-white hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-md transition-colors text-zinc-700 dark:text-zinc-300"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          onClick={onNextMonth}
          aria-label="Next"
          className="p-1.5 bg-white hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-md transition-colors text-zinc-700 dark:text-zinc-300"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
