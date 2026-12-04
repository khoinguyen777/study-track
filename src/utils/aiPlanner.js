const GEMINI_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];
const GROQ_MODELS = ['qwen/qwen3.8-27b', 'openai/gpt-oss-120b'];

export async function parseScheduleWithAI(rawText, apiKey, referenceDate) {
  const cleanKey = apiKey.trim();
  if (!cleanKey) throw new Error('Missing API Key');

  const todayObj = new Date(referenceDate + 'T00:00:00');
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const todayDayName = dayNames[todayObj.getDay()];

  const systemPrompt = `You are a minimalist study schedule parser. Today is ${referenceDate} (${todayDayName}).
Extract ALL tasks, tests, or events from the user's Vietnamese or English input without skipping any item.

Rules:
1. Date calculation: Resolve relative time expressions accurately based on today (${referenceDate}, ${todayDayName}):
   - "hôm nay" / "today" -> ${referenceDate}
   - "mai" / "ngày mai" / "tomorrow" -> +1 day from today
   - "mốt" / "ngày kia" -> +2 days from today
   - "thứ X" / "chủ nhật" -> the upcoming day of week (if "tuần sau", add 7 days accordingly)
2. "assignedDate" (YYYY-MM-DD): The target date the task takes place or should be done (defaults to today ${referenceDate} ONLY if no date/time is mentioned).
3. "deadline" (YYYY-MM-DD): The due date or event date. If only one target date is mentioned (e.g., "mai khảo từ vựng cô Ngọc"), set BOTH "assignedDate" and "deadline" to that target date.
4. "text": Keep it ultra-concise, natural, and easy to scan (2–6 words). Strip redundant time words ("mai", "thứ 2", "vào lúc...") since the date is already captured, capitalize proper nouns properly, and preserve the user's language (e.g., "mai khảo từ vựng cô ngọc" -> "Khảo từ vựng cô Ngọc", "thứ 5 nộp bài tập lý" -> "Nộp bài tập Lý").
5. Return ONLY a valid JSON object with a "tasks" array, no markdown fences, no extra text:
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
