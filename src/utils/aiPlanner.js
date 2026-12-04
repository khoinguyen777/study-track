const GEMINI_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];
const GROQ_MODELS = ['qwen/qwen3.8-27b', 'openai/gpt-oss-120b'];

export async function parseScheduleWithAI(rawText, apiKey, referenceDate) {
  const cleanKey = apiKey.trim();
  if (!cleanKey) throw new Error('Missing API Key');

  const todayObj = new Date(referenceDate + 'T00:00:00');
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const todayDayName = dayNames[todayObj.getDay()];

  const systemPrompt = `You are a strict schedule parser. Today is ${referenceDate} (${todayDayName}).
Extract ALL actionable study tasks or events from the user's Vietnamese or English text without skipping any item.
Rules:
1. Resolve relative dates accurately based on today (${referenceDate}, ${todayDayName}).
2. "assignedDate" (YYYY-MM-DD) is the day the user plans to do the task (defaults to today ${referenceDate} if unspecified).
3. "deadline" (YYYY-MM-DD) is the due date (if only one date is mentioned, set both assignedDate and deadline to that date).
4. Keep "text" concise, clear, and action-oriented (preserve user's language).
5. Return ONLY a valid JSON object containing a "tasks" array, no markdown fences, no extra explanation:
{"tasks": [{"text": "...", "assignedDate": "YYYY-MM-DD", "deadline": "YYYY-MM-DD"}]}`;

  let rawResponse = '';

  if (cleanKey.startsWith('gsk_')) {
    let lastErr;
    for (const model of GROQ_MODELS) {
      try {
        const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${cleanKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: rawText },
            ],
            temperature: 0.1,
            max_tokens: 32768,
            response_format: { type: 'json_object' },
          }),
        });
        if (!res.ok) throw new Error(`Groq ${res.status}`);
        const data = await res.json();
        rawResponse = data.choices?.[0]?.message?.content || '';
        if (rawResponse) break;
      } catch (err) {
        lastErr = err;
      }
    }
    if (!rawResponse) throw lastErr || new Error('AI request failed');
  } else {
    let lastErr;
    for (const model of GEMINI_MODELS) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${cleanKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: `${systemPrompt}\n\nUser input:\n${rawText}` }] }],
              generationConfig: {
                temperature: 0.1,
                maxOutputTokens: 65536,
                responseMimeType: 'application/json',
              },
            }),
          }
        );
        if (!res.ok) throw new Error(`Gemini ${res.status}`);
        const data = await res.json();
        rawResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
        if (rawResponse) break;
      } catch (err) {
        lastErr = err;
      }
    }
    if (!rawResponse) throw lastErr || new Error('AI request failed');
  }

  const cleaned = rawResponse.replace(/```json|```/g, '').trim();
  const parsed = JSON.parse(cleaned);
  const list = Array.isArray(parsed) ? parsed : parsed.tasks;
  if (!Array.isArray(list)) throw new Error('Invalid AI format');

  return list.map((item, idx) => ({
    tempId: `${Date.now()}-${idx}`,
    text: String(item.text || '').trim(),
    assignedDate: /^\d{4}-\d{2}-\d{2}$/.test(item.assignedDate) ? item.assignedDate : referenceDate,
    deadline: /^\d{4}-\d{2}-\d{2}$/.test(item.deadline) ? item.deadline : referenceDate,
  })).filter((t) => t.text.length > 0);
}
