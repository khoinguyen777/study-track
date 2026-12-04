import { useState } from 'react';
import { ChevronLeft, ChevronRight, Sun, Moon, Cloud, RefreshCw } from 'lucide-react';
import { MONTHS } from '../utils/dateUtils';

export default function CalendarHeader({
  year,
  month,
  onPrevMonth,
  onNextMonth,
  onToday,
  theme,
  onToggleTheme,
  syncConfig,
  onSaveSyncConfig,
  onPullSync,
  saveStatus,
}) {
  const [showSync, setShowSync] = useState(false);
  const [token, setToken] = useState(syncConfig.token || '');
  const [gistId, setGistId] = useState(syncConfig.gistId || '');

  const isConfigured = Boolean(syncConfig.token && syncConfig.gistId);

  const handleSave = (e) => {
    e.preventDefault();
    onSaveSyncConfig(token, gistId);
    onPullSync({ token: token.trim(), gistId: gistId.trim() });
    setShowSync(false);
  };

  return (
    <div className="mb-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          {MONTHS[month]} <span className="text-zinc-400 dark:text-zinc-500 font-normal">{year}</span>
        </h1>
        <div className="flex items-center gap-1.5">
          {isConfigured && (
            <button
              onClick={() => onPullSync()}
              aria-label="Pull"
              className="p-1.5 bg-white hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-md transition-colors text-zinc-700 dark:text-zinc-300"
            >
              <RefreshCw className={`w-4 h-4 ${saveStatus === 'Syncing...' ? 'animate-spin text-indigo-500' : ''}`} />
            </button>
          )}
          <button
            onClick={() => setShowSync((s) => !s)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium border rounded-md transition-colors ${
              isConfigured
                ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-600 dark:text-indigo-400'
                : 'bg-white hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-800 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300'
            }`}
          >
            <Cloud className="w-3.5 h-3.5" />
            <span>Sync</span>
          </button>
          <button
            onClick={onToggleTheme}
            aria-label="Theme"
            className="p-1.5 bg-white hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-md transition-colors text-zinc-700 dark:text-zinc-300"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            onClick={onToday}
            className="px-3 py-1.5 text-xs font-medium bg-white hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-md transition-colors text-zinc-700 dark:text-zinc-200"
          >
            Today
          </button>
          <button
            onClick={onPrevMonth}
            aria-label="Prev"
            className="p-1.5 bg-white hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-md transition-colors text-zinc-700 dark:text-zinc-300"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={onNextMonth}
            aria-label="Next"
            className="p-1.5 bg-white hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-md transition-colors text-zinc-700 dark:text-zinc-300"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {showSync && (
        <form
          onSubmit={handleSave}
          className="mt-3 p-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl flex flex-col sm:flex-row gap-2"
        >
          <input
            type="password"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="GitHub Token (ghp_...)"
            className="flex-1 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-indigo-500"
          />
          <input
            type="text"
            value={gistId}
            onChange={(e) => setGistId(e.target.value)}
            placeholder="Gist ID"
            className="flex-1 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-lg transition-colors shrink-0"
          >
            Connect
          </button>
        </form>
      )}
    </div>
  );
}
