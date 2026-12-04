import { useState } from 'react';
import { Sparkles, X, Check, KeyRound, Calendar, ArrowRight } from 'lucide-react';
import { parseScheduleWithAI } from '../utils/aiPlanner';
import { formatDateKey, getDeadlineMeta } from '../utils/dateUtils';

const AI_KEY_STORAGE = 'study_track_ai_key';

export default function PlanTab({ onBatchAddTasks }) {
  const [apiKey, setApiKey] = useState(() => localStorage.getItem(AI_KEY_STORAGE) || '');
  const [showKeyInput, setShowKeyInput] = useState(() => !localStorage.getItem(AI_KEY_STORAGE));
  const [promptText, setPromptText] = useState('');
  const [draftTasks, setDraftTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [addedSuccess, setAddedSuccess] = useState(false);

  const handleSaveKey = (val) => {
    setApiKey(val);
    localStorage.setItem(AI_KEY_STORAGE, val.trim());
  };

  const handleExtract = async (e) => {
    e.preventDefault();
    if (!promptText.trim()) return;
    if (!apiKey.trim()) {
      setShowKeyInput(true);
      setError('Enter Gemini or Groq API Key first.');
      return;
    }

    setLoading(true);
    setError('');
    setAddedSuccess(false);
    try {
      const todayKey = formatDateKey(new Date());
      const items = await parseScheduleWithAI(promptText, apiKey, todayKey);
      setDraftTasks(items);
    } catch (err) {
      setError('Failed to parse schedule. Check API key or try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveDraft = (tempId) => {
    setDraftTasks((prev) => prev.filter((item) => item.tempId !== tempId));
  };

  const handleUpdateDraftDate = (tempId, field, value) => {
    setDraftTasks((prev) =>
      prev.map((item) => (item.tempId === tempId ? { ...item, [field]: value } : item))
    );
  };

  const handleConfirmAll = () => {
    if (draftTasks.length === 0) return;
    onBatchAddTasks(draftTasks);
    setDraftTasks([]);
    setPromptText('');
    setAddedSuccess(true);
    setTimeout(() => setAddedSuccess(false), 2500);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-end">
        <button
          type="button"
          onClick={() => setShowKeyInput((s) => !s)}
          className="flex items-center gap-1 text-[11px] font-medium text-zinc-500 hover:text-indigo-500 transition-colors"
        >
          <KeyRound className="w-3 h-3" />
          <span>{apiKey ? 'API Key' : 'Set Key'}</span>
        </button>
      </div>

      {showKeyInput && (
        <div className="p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg flex items-center gap-2">
          <input
            type="password"
            value={apiKey}
            onChange={(e) => handleSaveKey(e.target.value)}
            placeholder="Gemini (AIza...) or Groq (gsk_...) API Key"
            className="flex-1 bg-transparent text-xs text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setShowKeyInput(false)}
            className="px-2.5 py-1 text-[11px] font-medium bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded"
          >
            Done
          </button>
        </div>
      )}

      <form onSubmit={handleExtract} className="space-y-2.5">
        <textarea
          value={promptText}
          onChange={(e) => setPromptText(e.target.value)}
          placeholder="e.g. Thứ 2 nộp bài tập Lý, tối mai học 30 từ vựng IELTS, chủ nhật tuần sau thi thử ĐGNL..."
          className="w-full h-28 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 rounded-lg p-3 text-sm text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none focus:border-indigo-500/60 resize-none leading-relaxed"
        />

        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-rose-500">{error}</span>
          {addedSuccess && (
            <span className="text-xs text-emerald-500 font-medium">Added to calendar!</span>
          )}
          <button
            type="submit"
            disabled={loading || !promptText.trim()}
            className="ml-auto flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-medium rounded-lg transition-colors"
          >
            <Sparkles className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Parsing...' : 'Generate'}</span>
          </button>
        </div>
      </form>

      {draftTasks.length > 0 && (
        <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              Preview ({draftTasks.length})
            </span>
            <button
              type="button"
              onClick={() => setDraftTasks([])}
              className="text-[11px] text-zinc-400 hover:text-rose-400"
            >
              Clear all
            </button>
          </div>

          <div className="space-y-2">
            {draftTasks.map((item) => {
              const meta = getDeadlineMeta(item.deadline);
              return (
                <div
                  key={item.tempId}
                  className="p-2.5 rounded-lg bg-zinc-50 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <p className="text-xs font-medium text-zinc-800 dark:text-zinc-200 break-words">
                      {item.text}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-500 font-mono">
                      <label className="flex items-center gap-1">
                        <span>Do:</span>
                        <input
                          type="date"
                          value={item.assignedDate}
                          onChange={(e) =>
                            handleUpdateDraftDate(item.tempId, 'assignedDate', e.target.value)
                          }
                          className="bg-transparent border-b border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 focus:outline-none dark:[color-scheme:dark]"
                        />
                      </label>
                      <ArrowRight className="w-3 h-3 text-zinc-400" />
                      <label className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>Due:</span>
                        <input
                          type="date"
                          value={item.deadline}
                          onChange={(e) =>
                            handleUpdateDraftDate(item.tempId, 'deadline', e.target.value)
                          }
                          className="bg-transparent border-b border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 focus:outline-none dark:[color-scheme:dark]"
                        />
                      </label>
                      <span className="px-1.5 py-0.5 rounded bg-zinc-200/70 dark:bg-zinc-800 text-[10px]">
                        {meta.badgeText}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveDraft(item.tempId)}
                    aria-label="Discard"
                    className="self-end sm:self-center p-1.5 text-zinc-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-md transition-colors shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleConfirmAll}
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors"
          >
            <Check className="w-4 h-4" />
            <span>Approve & Add {draftTasks.length} Tasks</span>
          </button>
        </div>
      )}
    </div>
  );
}

