import type { VoiceLanguage } from '@/types';

export const isSpeechSupported = (): boolean =>
  typeof window !== 'undefined' && 'speechSynthesis' in window;

/**
 * Speak a phrase using the Web Speech Synthesis API. Cancels any
 * in-progress utterance first so announcements never overlap.
 */
export function speak(text: string, language: VoiceLanguage, volume = 1): void {
  if (!isSpeechSupported()) return;

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = language;
  utterance.volume = Math.min(1, Math.max(0, volume));
  utterance.rate = 0.95;
  utterance.pitch = 1;

  const voices = window.speechSynthesis.getVoices();
  const match = voices.find((v) => v.lang === language) ?? voices.find((v) => v.lang.startsWith(language.split('-')[0]));
  if (match) utterance.voice = match;

  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking(): void {
  if (isSpeechSupported()) window.speechSynthesis.cancel();
}

/** Pre-warm the voices list — some browsers load it asynchronously. */
export function primeVoices(): void {
  if (!isSpeechSupported()) return;
  window.speechSynthesis.getVoices();
  window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
}
