/**
 * القراءة الصوتية عبر Web Speech API — صوت الجهاز نفسه.
 * لا خدمة خارجية ولا إنترنت ولا إرسال نص لأي مكان: المتصفح ينطق النص محليًا.
 * إعداد الصوت كله (اللغة/السرعة/النغمة/اختيار الصوت) في voice.js — مكان واحد.
 */
import { VOICE, pickVoice } from './voice.js';

import { usage } from './usage.js';

export function ttsSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function';
}

export function arabicVoices() {
  if (!ttsSupported()) return [];
  const all = window.speechSynthesis.getVoices() || [];
  return all.filter(v => /^ar(\b|-|_)/i.test(v.lang || '') || /arabic|عربي/i.test(v.name || ''));
}

/** الأصوات تُحمّل بشكل غير متزامن في بعض المتصفحات؛ ننتظر أول تحديث للأصوات. */
export function whenVoicesReady(cb, timeoutMs = 1200) {
  if (!ttsSupported()) { cb([]); return; }
  const ready = () => (window.speechSynthesis.getVoices() || []).length > 0;
  if (ready()) { cb(arabicVoices()); return; }
  let done = false;
  const finish = () => { if (done) return; done = true; cb(arabicVoices()); };
  window.speechSynthesis.addEventListener('voiceschanged', finish, { once: true });
  setTimeout(finish, timeoutMs);
}

export function stop() {
  if (!ttsSupported()) return;
  try { window.speechSynthesis.cancel(); } catch (e) { /* لا شيء */ }
}

/**
 * ينطق النص بصوت عربي. يرجع { ok, reason }.
 * reason: 'unsupported' | 'no-voice' | null
 */
export function speak(text, { onEnd, onError, rate = VOICE.rate } = {}) {
  if (!ttsSupported()) return { ok: false, reason: 'unsupported' };
  const voices = arabicVoices();
  if (!voices.length) return { ok: false, reason: 'no-voice' };
  stop();
  try {
    const chosen = pickVoice(voices) || voices[0];
    const u = new window.SpeechSynthesisUtterance(text);
    u.lang = VOICE.lang || chosen.lang || 'ar-EG';
    try { u.voice = chosen; } catch (e) { /* بعض المتصفحات ترفض تعيين الصوت — نكمل باللغة */ }
    u.rate = rate;              // البصمة المعتمدة: 0.88 (−12%)
    u.pitch = VOICE.pitch;      // البصمة المعتمدة: 0.98 (≈ −2Hz)
    if (onEnd) u.onend = onEnd;
    if (onError) u.onerror = onError;
    window.speechSynthesis.speak(u);
    usage.audio();
    return { ok: true, voice: voices[0] };
  } catch (e) {
    return { ok: false, reason: 'error', error: String(e) };
  }
}

export function voiceName() {
  const v = pickVoice(arabicVoices());
  return v ? `${v.name} (${v.lang})` : '';
}
