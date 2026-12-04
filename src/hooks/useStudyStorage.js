import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'study_track_db_v2';

export function useStudyStorage() {
  const [db, setDb] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [saveStatus, setSaveStatus] = useState('Saved');

  useEffect(() => {
    setSaveStatus('Saving...');
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
        setSaveStatus('Saved');
      } catch {
        setSaveStatus('Error');
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [db]);

  const getDayData = useCallback(
    (dateKey) => db[dateKey] || { note: '', tasks: [] },
    [db]
  );

  const updateNote = useCallback((dateKey, note) => {
    setDb((prev) => {
      const current = prev[dateKey] || { note: '', tasks: [] };
      return { ...prev, [dateKey]: { ...current, note } };
    });
  }, []);

  const addTask = useCallback((dateKey, text, deadline) => {
    const newTask = {
      id: Date.now().toString(),
      text: text.trim(),
      deadline,
      completed: false,
    };
    setDb((prev) => {
      const current = prev[dateKey] || { note: '', tasks: [] };
      return { ...prev, [dateKey]: { ...current, tasks: [...current.tasks, newTask] } };
    });
  }, []);

  const toggleTask = useCallback((dateKey, taskId) => {
    setDb((prev) => {
      const current = prev[dateKey];
      if (!current) return prev;
      return {
        ...prev,
        [dateKey]: {
          ...current,
          tasks: current.tasks.map((t) =>
            t.id === taskId ? { ...t, completed: !t.completed } : t
          ),
        },
      };
    });
  }, []);

  const deleteTask = useCallback((dateKey, taskId) => {
    setDb((prev) => {
      const current = prev[dateKey];
      if (!current) return prev;
      return {
        ...prev,
        [dateKey]: {
          ...current,
          tasks: current.tasks.filter((t) => t.id !== taskId),
        },
      };
    });
  }, []);

  const getAllTasks = useCallback(() => {
    const all = [];
    Object.entries(db).forEach(([dateKey, data]) => {
      (data.tasks || []).forEach((task) => {
        all.push({ ...task, assignedDate: dateKey });
      });
    });
    return all.sort((a, b) => a.deadline.localeCompare(b.deadline));
  }, [db]);

  return { db, saveStatus, getDayData, updateNote, addTask, toggleTask, deleteTask, getAllTasks };
}
