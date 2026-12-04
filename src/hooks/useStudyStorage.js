import { useState, useEffect, useCallback, useRef } from 'react';
import { formatDateKey } from '../utils/dateUtils';

const STORAGE_KEY = 'study_track_db_v2';
const SYNC_CONFIG_KEY = 'study_track_gist_config';
const GIST_FILENAME = 'study_db.json';
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

function runLifecycleCleanup(rawDb) {
  const todayKey = formatDateKey(new Date());
  const now = Date.now();
  let changed = false;

  const nextDb = { ...rawDb };
  const existingTrash = Array.isArray(nextDb._trash) ? nextDb._trash : [];

  // 1. Permanently delete trash items older than 30 days
  const validTrash = existingTrash.filter((item) => {
    const expired = now - (item.deletedAt || now) >= THIRTY_DAYS_MS;
    if (expired) changed = true;
    return !expired;
  });

  // 2. Move completed tasks whose deadline has passed (> 24h of that day) into _trash
  Object.keys(nextDb).forEach((key) => {
    if (key.startsWith('_')) return;
    const dayEntry = nextDb[key];
    if (!dayEntry || !Array.isArray(dayEntry.tasks)) return;

    const remainingTasks = [];
    dayEntry.tasks.forEach((task) => {
      const expireRefDate = task.deadline || key;
      if (task.completed && expireRefDate < todayKey) {
        validTrash.unshift({
          ...task,
          assignedDate: key,
          deletedAt: now,
        });
        changed = true;
      } else {
        remainingTasks.push(task);
      }
    });

    if (remainingTasks.length !== dayEntry.tasks.length) {
      nextDb[key] = { ...dayEntry, tasks: remainingTasks };
    }
  });

  if (changed || !Array.isArray(nextDb._trash)) {
    nextDb._trash = validTrash;
  }

  return { cleanedDb: nextDb, changed };
}

export function useStudyStorage() {
  const [db, setDb] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : {};
      return runLifecycleCleanup(parsed).cleanedDb;
    } catch {
      return { _trash: [] };
    }
  });

  const [syncConfig, setSyncConfig] = useState(() => {
    try {
      const saved = localStorage.getItem(SYNC_CONFIG_KEY);
      return saved ? JSON.parse(saved) : { token: '', gistId: '' };
    } catch {
      return { token: '', gistId: '' };
    }
  });

  const [saveStatus, setSaveStatus] = useState('Saved');
  const isPullingRef = useRef(false);

  // Run periodic check every minute in case midnight passes while app stays open
  useEffect(() => {
    const interval = setInterval(() => {
      setDb((prev) => {
        const { cleanedDb, changed } = runLifecycleCleanup(prev);
        return changed ? cleanedDb : prev;
      });
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const saveSyncConfig = useCallback((token, gistId) => {
    const clean = { token: token.trim(), gistId: gistId.trim() };
    setSyncConfig(clean);
    localStorage.setItem(SYNC_CONFIG_KEY, JSON.stringify(clean));
  }, []);

  const pullFromGist = useCallback(async (overrideConfig) => {
    const cfg = overrideConfig || syncConfig;
    if (!cfg.token || !cfg.gistId) return false;

    setSaveStatus('Syncing...');
    isPullingRef.current = true;
    try {
      const res = await fetch(`https://api.github.com/gists/${cfg.gistId}`, {
        headers: {
          Authorization: `Bearer ${cfg.token}`,
          Accept: 'application/vnd.github+json',
        },
      });
      if (!res.ok) throw new Error('Pull failed');
      const data = await res.json();
      const content = data.files?.[GIST_FILENAME]?.content;
      if (content) {
        const parsed = JSON.parse(content);
        const { cleanedDb } = runLifecycleCleanup(parsed);
        setDb(cleanedDb);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cleanedDb));
      }
      setSaveStatus('Synced');
      return true;
    } catch {
      setSaveStatus('Sync Error');
      return false;
    } finally {
      setTimeout(() => {
        isPullingRef.current = false;
      }, 300);
    }
  }, [syncConfig]);

  useEffect(() => {
    if (syncConfig.token && syncConfig.gistId) {
      pullFromGist();
    }
  }, []);

  useEffect(() => {
    if (isPullingRef.current) return;

    setSaveStatus('Saving...');
    const timer = setTimeout(async () => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(db));

        if (syncConfig.token && syncConfig.gistId) {
          setSaveStatus('Syncing...');
          const res = await fetch(`https://api.github.com/gists/${syncConfig.gistId}`, {
            method: 'PATCH',
            headers: {
              Authorization: `Bearer ${syncConfig.token}`,
              Accept: 'application/vnd.github+json',
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              files: {
                [GIST_FILENAME]: {
                  content: JSON.stringify(db, null, 2),
                },
              },
            }),
          });
          if (!res.ok) throw new Error('Push failed');
          setSaveStatus('Synced');
        } else {
          setSaveStatus('Saved');
        }
      } catch {
        setSaveStatus('Sync Error');
      }
    }, 600);

    return () => clearTimeout(timer);
  }, [db, syncConfig]);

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

  const batchAddTasks = useCallback((items) => {
    setDb((prev) => {
      const next = { ...prev };
      items.forEach((item, index) => {
        const current = next[item.assignedDate] || { note: '', tasks: [] };
        const newTask = {
          id: `${Date.now()}-${index}`,
          text: item.text.trim(),
          deadline: item.deadline,
          completed: false,
        };
        next[item.assignedDate] = {
          ...current,
          tasks: [...current.tasks, newTask],
        };
      });
      return next;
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

  const restoreFromTrash = useCallback((trashItemId) => {
    setDb((prev) => {
      const trashList = prev._trash || [];
      const target = trashList.find((t) => t.id === trashItemId);
      if (!target) return prev;

      const { assignedDate, deletedAt, ...restoredTask } = target;
      const targetDate = assignedDate || formatDateKey(new Date());
      const currentDay = prev[targetDate] || { note: '', tasks: [] };

      return {
        ...prev,
        _trash: trashList.filter((t) => t.id !== trashItemId),
        [targetDate]: {
          ...currentDay,
          tasks: [...currentDay.tasks, { ...restoredTask, completed: false }],
        },
      };
    });
  }, []);

  const permanentDeleteTrash = useCallback((trashItemId) => {
    setDb((prev) => ({
      ...prev,
      _trash: (prev._trash || []).filter((t) => t.id !== trashItemId),
    }));
  }, []);

  const emptyTrash = useCallback(() => {
    setDb((prev) => ({
      ...prev,
      _trash: [],
    }));
  }, []);

  const getAllTasks = useCallback(() => {
    const all = [];
    Object.entries(db).forEach(([dateKey, data]) => {
      if (dateKey.startsWith('_') || !data?.tasks) return;
      data.tasks.forEach((task) => {
        all.push({ ...task, assignedDate: dateKey });
      });
    });
    return all.sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return a.deadline.localeCompare(b.deadline);
    });
  }, [db]);

  return {
    db,
    trashTasks: db._trash || [],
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
  };
}
