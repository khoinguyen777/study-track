import { useState, useEffect } from 'react';
import { Check, X, Calendar } from 'lucide-react';
import { getDeadlineMeta } from '../utils/dateUtils';

export default function NotesTab({
  selectedDate,
  note,
  tasks,
  onChangeNote,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  saveStatus,
}) {
  const [taskText, setTaskText] = useState('');
  const [deadline, setDeadline] = useState(selectedDate);

  useEffect(() => {
    setDeadline(selectedDate);
  }, [selectedDate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!taskText.trim() || !deadline) return;
    onAddTask(taskText, deadline);
    setTaskText('');
  };

  // Push completed tasks to the bottom
  const sortedTasks = [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return a.deadline.localeCompare(b.deadline);
  });

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={taskText}
          onChange={(e) => setTaskText(e.target.value)}
          placeholder="Task..."
          className="flex-1 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-2.5 sm:py-2 text-sm text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none focus:border-indigo-500/60"
        />
        <div className="flex gap-2">
          <div className="flex-1 sm:flex-initial flex items-center gap-1.5 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 rounded-lg px-2.5 py-2 sm:py-1.5">
            <Calendar className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500 shrink-0" />
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full bg-transparent text-xs text-zinc-700 dark:text-zinc-300 focus:outline-none dark:[color-scheme:dark]"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-xs font-medium rounded-lg transition-colors shrink-0"
          >
            Add
          </button>
        </div>
      </form>

      {sortedTasks.length > 0 && (
        <div className="space-y-1.5">
          {sortedTasks.map((task) => {
            const meta = getDeadlineMeta(task.deadline);
            return (
              <div
                key={task.id}
                className={`group flex items-center justify-between gap-2 p-2.5 sm:p-2 rounded-lg border transition-opacity ${
                  task.completed
                    ? 'bg-zinc-100/50 dark:bg-zinc-950/30 border-zinc-200/50 dark:border-zinc-800/40 opacity-60'
                    : 'bg-zinc-50 dark:bg-zinc-950/60 border-zinc-200/80 dark:border-zinc-800/70'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onToggleTask(task.id)}
                  className="flex items-center gap-2.5 text-left flex-1 min-w-0"
                >
                  <span
                    className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 transition-colors ${
                      task.completed
                        ? 'bg-indigo-600 border-indigo-600 text-white'
                        : 'border-zinc-300 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-500'
                    }`}
                  >
                    {task.completed && <Check className="w-3 h-3" />}
                  </span>
                  <span
                    className={`text-xs truncate ${
                      task.completed ? 'line-through text-zinc-400 dark:text-zinc-500' : 'text-zinc-800 dark:text-zinc-200'
                    }`}
                  >
                    {task.text}
                  </span>
                </button>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[10px] sm:text-[11px] text-zinc-400 dark:text-zinc-500 font-mono">
                    {meta.badgeText}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteTask(task.id)}
                    aria-label="Delete"
                    className="p-1 text-zinc-400 dark:text-zinc-500 hover:text-rose-500 dark:hover:text-rose-400 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div>
        <div className="flex justify-end mb-1.5">
          <span className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500">{saveStatus}</span>
        </div>
        <textarea
          value={note}
          onChange={(e) => onChangeNote(e.target.value)}
          placeholder="Notes..."
          className="w-full h-44 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 rounded-lg p-3.5 text-sm text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none focus:border-indigo-500/60 resize-none leading-relaxed"
        />
      </div>
    </div>
  );
}
