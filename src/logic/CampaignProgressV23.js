const RESUME_KEY_V23 = 'wildcards-resume-stage-v23';

export function saveResumeStageV23(stageIndex) {
  if (typeof window === 'undefined') return;
  try { window.localStorage.setItem(RESUME_KEY_V23, String(Math.max(0, Number(stageIndex) || 0))); } catch { /* optional */ }
}

export function loadResumeStageV23() {
  if (typeof window === 'undefined') return 0;
  try { return Math.max(0, Number(window.localStorage.getItem(RESUME_KEY_V23)) || 0); } catch { return 0; }
}

export function clearResumeStageV23() {
  if (typeof window === 'undefined') return;
  try { window.localStorage.removeItem(RESUME_KEY_V23); } catch { /* optional */ }
}

