import { useState, useEffect, useCallback, useRef } from 'react';

const STORAGE_KEY = 'study_track_db_v2';
const SYNC_CONFIG_KEY = 'study_track_gist_config';
const GIST_FILENAME = 'study_db.json';

export function useStudyStorage() {
  const [db, setDb] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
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
        setDb(parsed);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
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

  // Auto-pull on initial load if configured
  useEffect(() => {
    if (syncConfig.token && syncConfig.gistId) {
      pullFromGist();
    }
  }, []);

  // Auto-save to localStorage & push to Gist on db change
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

  return {
    db,
    saveStatus,
    syncConfig,
    saveSyncConfig,
    pullFromGist,
    getDayData,
    updateNote,
    addTask,
    toggleTask,
    deleteTask,
    getAllTasks,
  };
}
