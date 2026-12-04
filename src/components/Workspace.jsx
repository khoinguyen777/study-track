import { useState } from 'react';
import { formatDisplayDate } from '../utils/dateUtils';
import NotesTab from './NotesTab';
import TrackTab from './TrackTab';

export default function Workspace({
  selectedDate,
  dayData,
  allTasks,
  saveStatus,
  onUpdateNote,
  onAddTask,
  onToggleTask,
  onDeleteTask,
}) {
  const [activeTab, setActiveTab] = useState('notes');

  return (
    <div className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800/80 rounded-xl p-4 mt-4 shadow-sm dark:shadow-none">
      <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3 mb-4">
        <h2 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
          {activeTab === 'notes' ? formatDisplayDate(selectedDate) : 'All Deadlines'}
        </h2>

        <div className="flex bg-zinc-100 dark:bg-zinc-950 p-1 rounded-lg border border-zinc-200 dark:border-zinc-800">
          <button
            onClick={() => setActiveTab('notes')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
              activeTab === 'notes'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs dark:shadow-none'
                : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
            }`}
          >
            Notes
          </button>
          <button
            onClick={() => setActiveTab('track')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
              activeTab === 'track'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs dark:shadow-none'
                : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
            }`}
          >
            Track
          </button>
        </div>
      </div>

      {activeTab === 'notes' ? (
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
      ) : (
        <TrackTab
          allTasks={allTasks}
          onToggleTask={onToggleTask}
          onDeleteTask={onDeleteTask}
        />
      )}
    </div>
  );
}
