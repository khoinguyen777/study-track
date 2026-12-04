import { RotateCcw, Trash2 } from 'lucide-react';

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

export default function TrashTab({ trashTasks, onRestore, onPermanentDelete, onEmptyTrash }) {
  const now = Date.now();

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs text-zinc-500">
          Completed tasks auto-move here after due date. Purged after 30 days.
        </span>
        {trashTasks.length > 0 && (
          <button
            type="button"
            onClick={onEmptyTrash}
            className="text-xs font-medium text-rose-500 hover:text-rose-400 transition-colors shrink-0"
          >
            Empty
          </button>
        )}
      </div>

      {trashTasks.length === 0 ? (
        <div className="py-12 text-center text-xs text-zinc-400 dark:text-zinc-600 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-lg">
          Trash is empty
        </div>
      ) : (
        <div className="space-y-2">
          {trashTasks.map((item) => {
            const msLeft = Math.max(0, THIRTY_DAYS_MS - (now - (item.deletedAt || now)));
            const daysLeft = Math.ceil(msLeft / (1000 * 60 * 60 * 24));

            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/80 dark:border-zinc-800/70"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 line-through truncate">
                    {item.text}
                  </p>
                  <div className="flex items-center gap-2 text-[10px] font-mono text-zinc-400 dark:text-zinc-500">
                    <span>Due: {item.deadline}</span>
                    <span>•</span>
                    <span className="text-amber-500/80">{daysLeft}d left</span>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onRestore(item.id)}
                    title="Restore"
                    className="p-1.5 text-zinc-500 hover:text-indigo-500 hover:bg-indigo-500/10 rounded transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onPermanentDelete(item.id)}
                    title="Delete forever"
                    className="p-1.5 text-zinc-500 hover:text-rose-500 hover:bg-rose-500/10 rounded transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
