import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { formatDisplayDate, formatCompactDate } from '../utils/dateUtils';
import NotesTab from './NotesTab';
import TrackTab from './TrackTab';
import PlanTab from './PlanTab';
import TrashTab from './TrashTab';

export default function Workspace({
  selectedDate,
  dayData,
  allTasks,
  trashTasks,
  saveStatus,
  onUpdateNote,
  onAddTask,
  onBatchAddTasks,
  onToggleTask,
  onDeleteTask,
  onRestoreTrash,
  onPermanentDeleteTrash,
  onEmptyTrash,
}) {
  const [activeTab, setActiveTab] = useState('notes');

  const renderHeaderTitle = () => {
    if (activeTab === 'notes') {
      return (
        <>
          <span className="sm:hidden">{formatCompactDate(selectedDate)}</span>
          <span className="hidden sm:inline">{formatDisplayDate(selectedDate)}</span>
        </>
      );
    }
    if (activeTab === 'track') return 'All Deadlines';
    if (activeTab === 'plan') return 'AI Planner';
    return `Trash (${trashTasks.length})`;
  };

  return (
    <div className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800/80 rounded-xl p-4 mt-4 shadow-sm dark:shadow-none">
      <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3 mb-4 gap-2">
        <h2 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 truncate">
          {renderHeaderTitle()}
        </h2>

        <div className="flex items-center gap-1.5 shrink-0">
          <div className="flex bg-zinc-100 dark:bg-zinc-950 p-1 rounded-lg border border-zinc-200 dark:border-zinc-800">
            <button
              onClick={() => setActiveTab('notes')}
              className={`px-2.5 sm:px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                activeTab === 'notes'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs dark:shadow-none'
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
              }`}
            >
              Notes
            </button>
            <button
              onClick={() => setActiveTab('track')}
              className={`px-2.5 sm:px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                activeTab === 'track'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs dark:shadow-none'
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
              }`}
            >
              Track
            </button>
            <button
              onClick={() => setActiveTab('plan')}
              className={`px-2.5 sm:px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                activeTab === 'plan'
                  ? 'bg-white dark:bg-zinc-800 text-indigo-600 dark:text-indigo-400 shadow-2xs dark:shadow-none'
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
              }`}
            >
              Plan
            </button>
          </div>

          <button
            onClick={() => setActiveTab((prev) => (prev === 'trash' ? 'notes' : 'trash'))}
            aria-label="Trash"
            className={`relative p-2 rounded-lg border transition-colors ${
              activeTab === 'trash'
                ? 'bg-rose-500/10 border-rose-500/30 text-rose-500'
                : 'bg-zinc-100 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
            }`}
          >
            <Trash2 className="w-3.5 h-3.5" />
            {trashTasks.length > 0 && (
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-rose-500" />
            )}
          </button>
        </div>
      </div>

      {activeTab === 'notes' && (
        <NotesTab
          selectedDate={selectedDate}
          note={dayData.note}
          tasks={dayData.tasks}
          onChangeNote={(val) => onUpdateNote(selectedDate, val)}
          onAddTask={(text, deadline) => onAddTask(selectedDate, text, deadline)}
          onToggleTask={(taskId) => onToggleTask(selectedDate, taskId)}
          onDeleteTask={(taskId) => onDeleteTask(selectedDate, taskId)}
          saveStatus={saveStatus}
        />
      )}

      {activeTab === 'track' && (
        <TrackTab
          allTasks={allTasks}
          onToggleTask={onToggleTask}
          onDeleteTask={onDeleteTask}
        />
      )}

      {activeTab === 'plan' && (
        <PlanTab onBatchAddTasks={onBatchAddTasks} />
      )}

      {activeTab === 'trash' && (
        <TrashTab
          trashTasks={trashTasks}
          onRestore={onRestoreTrash}
          onPermanentDelete={onPermanentDeleteTrash}
          onEmptyTrash={onEmptyTrash}
        />
      )}
    </div>
  );
}
