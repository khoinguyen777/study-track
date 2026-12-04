import { useState, useEffect } from 'react';
import { formatDateKey } from './utils/dateUtils';
import { useStudyStorage } from './hooks/useStudyStorage';
import CalendarHeader from './components/CalendarHeader';
import CalendarGrid from './components/CalendarGrid';
import Workspace from './components/Workspace';

export default function App() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState(() => formatDateKey(today));
  const [theme, setTheme] = useState(() => localStorage.getItem('study_track_theme') || 'dark');

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('study_track_theme', theme);
  }, [theme]);

  const {
    db,
    trashTasks,
    saveStatus,
    syncConfig,
    saveSyncConfig,
    pullFromGist,
    getDayData,
    updateNote,
    addTask,
    batchAddTasks,
    toggleTask,
    deleteTask,
    restoreFromTrash,
    permanentDeleteTrash,
    emptyTrash,
    getAllTasks,
  } = useStudyStorage();

  const handlePrevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const handleToday = () => {
    const now = new Date();
    setYear(now.getFullYear());
    setMonth(now.getMonth());
    setSelectedDate(formatDateKey(now));
  };

  return (
    <div className="min-h-screen py-6 px-4">
      <div className="max-w-4xl mx-auto">
        <CalendarHeader
          year={year}
          month={month}
          onPrevMonth={handlePrevMonth}
          onNextMonth={handleNextMonth}
          onToday={handleToday}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          syncConfig={syncConfig}
          onSaveSyncConfig={saveSyncConfig}
          onPullSync={pullFromGist}
          saveStatus={saveStatus}
        />
        <CalendarGrid
          year={year}
          month={month}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          db={db}
        />
        <Workspace
          selectedDate={selectedDate}
          dayData={getDayData(selectedDate)}
          allTasks={getAllTasks()}
          trashTasks={trashTasks}
          saveStatus={saveStatus}
          onUpdateNote={updateNote}
          onAddTask={addTask}
          onBatchAddTasks={batchAddTasks}
          onToggleTask={toggleTask}
          onDeleteTask={deleteTask}
          onRestoreTrash={restoreFromTrash}
          onPermanentDeleteTrash={permanentDeleteTrash}
          onEmptyTrash={emptyTrash}
        />
      </div>
    </div>
  );
}
