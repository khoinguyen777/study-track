import { DAYS_OF_WEEK, generateCalendarCells, formatDateKey, getDeadlineMeta } from '../utils/dateUtils';

export default function CalendarGrid({ year, month, selectedDate, onSelectDate, db }) {
  const cells = generateCalendarCells(year, month);
  const todayKey = formatDateKey(new Date());

  return (
    <div className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800/80 rounded-xl p-2 sm:p-3 shadow-sm dark:shadow-none">
      <div className="grid grid-cols-7 gap-1 sm:gap-1.5 mb-1.5 sm:mb-2">
        {DAYS_OF_WEEK.map((day) => (
          <div
            key={day}
            className="text-center text-[10px] sm:text-[11px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500 py-1"
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
        {cells.map((cell) => {
          if (cell.type === 'empty') {
            return (
              <div
                key={cell.key}
                className="h-12 sm:h-14 rounded-lg bg-zinc-100/70 dark:bg-zinc-950/30"
              />
            );
          }

          const isSelected = cell.dateKey === selectedDate;
          const isToday = cell.dateKey === todayKey;
          const data = db[cell.dateKey];
          const hasNote = data?.note?.trim().length > 0;
          const activeTasks = (data?.tasks || []).filter((t) => !t.completed);

          const hasUrgent = activeTasks.some(
            (t) => getDeadlineMeta(t.deadline).category === 'urgent'
          );
          const hasTasks = activeTasks.length > 0;

          return (
            <button
              key={cell.dateKey}
              onClick={() => onSelectDate(cell.dateKey)}
              className={`h-12 sm:h-14 p-1.5 sm:p-2 rounded-lg border text-left flex flex-col justify-between transition-all active:scale-95 ${
                isSelected
                  ? 'bg-indigo-50 dark:bg-indigo-600/20 border-indigo-500 text-indigo-950 dark:text-white'
                  : 'bg-zinc-50/70 dark:bg-zinc-900/80 border-zinc-200/80 dark:border-zinc-800/70 hover:border-zinc-300 dark:hover:border-zinc-700 text-zinc-700 dark:text-zinc-300'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span
                  className={`text-xs sm:text-sm font-semibold leading-none ${
                    isToday
                      ? 'bg-indigo-600 dark:bg-indigo-500 text-white px-1.5 py-0.5 rounded text-[11px] sm:text-xs'
                      : ''
                  }`}
                >
                  {cell.day}
                </span>
                <span className="hidden sm:inline text-[10px] text-zinc-400 dark:text-zinc-500">
                  {cell.dayOfWeek}
                </span>
              </div>

              <div className="flex items-center gap-1">
                {hasUrgent && <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />}
                {!hasUrgent && hasTasks && (
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                )}
                {hasNote && <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
