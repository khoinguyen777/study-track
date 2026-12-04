import { useState, useEffect, useCallback, useRef } from 'react';
import { formatDateKey } from '../utils/dateUtils';

const STORAGE_KEY = 'study_track_db_v2';
const SYNC_CONFIG_KEY = 'study_track_gist_config';
const DEFAULT_GIST_FILENAME = 'study_db.json';
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

function extractGistId(input) {
  return String(input || '')
    .trim()
    .replace(/\/+$/, '')
    .split('/')
    .pop();
}

function runLifecycleCleanup(rawDb) {
  const safeDb = rawDb && typeof rawDb === 'object' && !Array.isArray(rawDb) ? rawDb : {};
  const todayKey = formatDateKey(new Date());
  const now = Date.now();
  let changed = false;

  const nextDb = { ...safeDb };
  const existingTrash = Array.isArray(nextDb._trash) ? nextDb._trash : [];

  const validTrash = existingTrash.filter((item) => {
    if (!item || typeof item !== 'object') return false;
    const expired = now - (item.deletedAt || now) >= THIRTY_DAYS_MS;
    if (expired) changed = true;
    return !expired;
  });

  Object.keys(nextDb).forEach((key) => {
    if (key.startsWith('_')) return;
    const dayEntry = nextDb[key];
    if (!dayEntry || typeof dayEntry !== 'object' || !Array.isArray(dayEntry.tasks)) return;

    const remainingTasks = [];
    dayEntry.tasks.forEach((task) => {
      if (!task || typeof task !== 'object') return;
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

function hasMeaningfulData(dataObj) {
  if (!dataObj || typeof dataObj !== 'object') return false;
  return Object.keys(dataObj).some((k) => {
    if (k === '_trash') return Array.isArray(dataObj._trash) && dataObj._trash.length > 0;
    const entry = dataObj[k];
    return Boolean(entry?.note?.trim()) || (Array.isArray(entry?.tasks) && entry.tasks.length > 0);
  });
}

export function useStudyStorage() {
  const [db, setDb] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : {};
      return runLifecycleCleanup(parsed).cleanedDb;
    } catch (err) {
      return { _trash: [] };
    }
  });

  const [syncConfig, setSyncConfig] = useState(() => {
    try {
      const saved = localStorage.getItem(SYNC_CONFIG_KEY);
      return saved ? JSON.parse(saved) : { token: '', gistId: '' };
    } catch (err) {
      return { token: '', gistId: '' };
    }
  });

  const [saveStatus, setSaveStatus] = useState('Saved');
  const isPullingRef = useRef(false);
  const isFirstMountRef = useRef(true);
  const gistFilenameRef = useRef(DEFAULT_GIST_FILENAME);
  const dbRef = useRef(db);
  const syncConfigRef = useRef(syncConfig);
  dbRef.current = db;
  syncConfigRef.current = syncConfig;

  useEffect(() => {
    const interval = setInterval(() => {
      setDb((prev) => {
        const { cleanedDb, changed } = runLifecycleCleanup(prev);
        return changed ? cleanedDb : prev;
      });
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const pushToGist = useCallback(async (targetDb, cfg) => {
    if (!cfg?.token || !cfg?.gistId) return false;
    setSaveStatus('Syncing...');
    try {
      const res = await fetch(`https://api.github.com/gists/${cfg.gistId}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${cfg.token}`,
          Accept: 'application/vnd.github+json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          files: {
            [gistFilenameRef.current]: {
              content: JSON.stringify(targetDb, null, 2),
            },
          },
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setSaveStatus('Synced');
      return true;
    } catch (err) {
      console.error('Gist Push Error:', err);
      setSaveStatus('Sync Error');
      return false;
    }
  }, []);

  const pullFromGist = useCallback(async (overrideConfig) => {
    const cfg = overrideConfig || syncConfigRef.current;
    if (!cfg.token || !cfg.gistId) return false;

    setSaveStatus('Syncing...');
    isPullingRef.current = true;
    try {
      const res = await fetch(`https://api.github.com/gists/${cfg.gistId}?t=${Date.now()}`, {
        headers: {
          Authorization: `Bearer ${cfg.token}`,
          Accept: 'application/vnd.github+json',
        },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const filesObj = data.files || {};
      const fileKeys = Object.keys(filesObj);

      const targetFilename = filesObj[DEFAULT_GIST_FILENAME]
        ? DEFAULT_GIST_FILENAME
        : fileKeys[0] || DEFAULT_GIST_FILENAME;
      gistFilenameRef.current = targetFilename;

      const content = filesObj[targetFilename]?.content || '{}';
      let parsed = {};
      try {
        parsed = JSON.parse(content);
      } catch (err) {
        parsed = {};
      }

      if (!hasMeaningfulData(parsed) && hasMeaningfulData(dbRef.current)) {
        return await pushToGist(dbRef.current, cfg);
      }

      const { cleanedDb } = runLifecycleCleanup(parsed);
      setDb(cleanedDb);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cleanedDb));
      setSaveStatus('Synced');
      return true;
    } catch (err) {
      console.error('Gist Pull Error:', err);
      setSaveStatus('Sync Error');
      return false;
    } finally {
      setTimeout(() => {
        isPullingRef.current = false;
      }, 800);
    }
  }, [pushToGist]);

  const saveSyncConfig = useCallback((token, gistId) => {
    const clean = {
      token: String(token || '').trim(),
      gistId: extractGistId(gistId),
    };
    setSyncConfig(clean);
    localStorage.setItem(SYNC_CONFIG_KEY, JSON.stringify(clean));
    if (clean.token && clean.gistId) {
      pullFromGist(clean);
    } else {
      setSaveStatus('Saved');
    }
  }, [pullFromGist]);

  useEffect(() => {
    if (syncConfig.token && syncConfig.gistId) {
      pullFromGist(syncConfig);
    }
  }, []);

  useEffect(() => {
    if (isFirstMountRef.current) {
      isFirstMountRef.current = false;
      return;
    }
    if (isPullingRef.current) return;

    setSaveStatus('Saving...');
    const timer = setTimeout(async () => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(db));

        const cfg = syncConfigRef.current;
        if (cfg.token && cfg.gistId) {
          await pushToGist(db, cfg);
        } else {
          setSaveStatus('Saved');
        }
      } catch (err) {
        setSaveStatus('Sync Error');
      }
    }, 600);

    return () => clearTimeout(timer);
  }, [db, pushToGist]);

  const getDayData = useCallback(
    (dateKey) => {
      const entry = db?.[dateKey];
      return {
        note: typeof entry?.note === 'string' ? entry.note : '',
        tasks: Array.isArray(entry?.tasks) ? entry.tasks : [],
      };
    },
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
      return { ...prev, [dateKey]: { ...current, tasks: [...(current.tasks || []), newTask] } };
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
          tasks: [...(current.tasks || []), newTask],
        };
      });
      return next;
    });
  }, []);

  const toggleTask = useCallback((dateKey, taskId) => {
    setDb((prev) => {
      const current = prev[dateKey];
      if (!current || !Array.isArray(current.tasks)) return prev;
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
      if (!current || !Array.isArray(current.tasks)) return prev;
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
      const trashList = Array.isArray(prev._trash) ? prev._trash : [];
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
          tasks: [...(currentDay.tasks || []), { ...restoredTask, completed: false }],
        },
      };
    });
  }, []);

  const permanentDeleteTrash = useCallback((trashItemId) => {
    setDb((prev) => ({
      ...prev,
      _trash: (Array.isArray(prev._trash) ? prev._trash : []).filter((t) => t.id !== trashItemId),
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
    if (!db || typeof db !== 'object') return all;
    Object.entries(db).forEach(([dateKey, data]) => {
      if (dateKey.startsWith('_') || !Array.isArray(data?.tasks)) return;
      data.tasks.forEach((task) => {
        all.push({ ...task, assignedDate: dateKey });
      });
    });
    return all.sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return String(a.deadline || '').localeCompare(String(b.deadline || ''));
    });
  }, [db]);

  return {
    db,
    trashTasks: Array.isArray(db?._trash) ? db._trash : [],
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
