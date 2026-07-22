// Pure wave/section progression for a stage definition:
// { sections: [{ scrollX, waves: [[{kind,count},...], ...] }, ...] }

export const createProgress = () => ({ section: 0, wave: 0, scrollPending: false, done: false });

export const currentWave = (stage, p) =>
  p.done ? null : stage.sections[p.section].waves[p.wave];

export function waveCleared(stage, p) {
  const sec = stage.sections[p.section];
  if (p.wave + 1 < sec.waves.length) {
    return { ...p, wave: p.wave + 1, scrollPending: false };
  }
  if (p.section + 1 < stage.sections.length) {
    return { ...p, section: p.section + 1, wave: 0, scrollPending: true };
  }
  return { ...p, done: true, scrollPending: false };
}

export const isStageComplete = (stage, p) => p.done;
