import { Check, X } from 'lucide-react';
import { getDeadlineMeta } from '../utils/dateUtils';

const BUCKETS = [
  { id: 'chill', label: 'Chill', badge: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
  { id: 'medium', label: 'Medium', badge: 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20' },
  { id: 'urgent', label: 'Urgent', badge: 'text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/20' },
];

export default function TrackTab({ allTasks, onToggleTask, onDeleteTask }) {
  const categorized = allTasks.map((task) => ({
    ...task,
    meta: getDeadlineMeta(task.deadline),
  }));

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
      {BUCKETS.map((bucket) => {
        const items = categorized
          .filter((t) => t.meta.category === bucket.id)
          .sort((a, b) => {
            if (a.completed !== b.completed) return a.completed ? 1 : -1;
            return a.deadline.localeCompare(b.deadline);
          });

        return (
          <div
            key={bucket.id}
            className="bg-zinc-50/70 dark:bg-zinc-950/50 border border-zinc-200/80 dark:border-zinc-800/80 rounded-lg p-3 flex flex-col min-h-[140px] md:min-h-[260px]"
          >
            <div className="flex items-center justify-between mb-3">
              <span className={`text-xs font-medium px-2 py-0.5 rounded border ${bucket.badge}`}>
                {bucket.label}
              </span>
              <span className="text-xs text-zinc-400 dark:text-zinc-600">{items.length}</span>
            </div>

            <div className="space-y-2 flex-1">
              {items.map((task) => (
                <div
                  key={task.id}
                  className={`group flex items-start justify-between gap-2 p-2.5 rounded-md border transition-opacity ${
                    task.completed
                      ? 'bg-zinc-100/50 dark:bg-zinc-900/30 border-zinc-200/40 dark:border-zinc-800/30 opacity-60'
                      : 'bg-white dark:bg-zinc-900/80 hover:bg-zinc-100/80 dark:hover:bg-zinc-900 border-zinc-200/70 dark:border-zinc-800/60 shadow-2xs dark:shadow-none'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onToggleTask(task.assignedDate, task.id)}
                    className="flex items-start gap-2.5 text-left flex-1 min-w-0"
                  >
                    <span
                      className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center border shrink-0 transition-colors ${
                        task.completed
                          ? 'bg-indigo-600 border-indigo-600 text-white'
                          : 'border-zinc-300 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-500'
                      }`}
                    >
                      {task.completed && <Check className="w-3 h-3" />}
                    </span>
                    <div className="space-y-1 min-w-0">
                      <p
                        className={`text-xs leading-snug break-words ${
                          task.completed ? 'line-through text-zinc-400 dark:text-zinc-500' : 'text-zinc-800 dark:text-zinc-200'
                        }`}
                      >
                        {task.text}
                      </p>
                      <div className="flex items-center gap-1.5 text-[10px] font-mono text-zinc-400 dark:text-zinc-500">
                        <span>{task.deadline}</span>
                        <span>•</span>
                        <span className={!task.completed && task.meta.diffDays < 0 ? 'text-rose-500 dark:text-rose-400' : ''}>
                          {task.meta.badgeText}
                        </span>
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTask(task.assignedDate, task.id)}
                    aria-label="Delete"
                    className="p-1 text-zinc-400 dark:text-zinc-500 hover:text-rose-500 dark:hover:text-rose-400 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
