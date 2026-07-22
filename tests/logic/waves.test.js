import { describe, it, expect } from 'vitest';
import { createProgress, waveCleared, currentWave, isStageComplete } from '../../src/logic/waves.js';

const stage = {
  sections: [
    { scrollX: 0, waves: [[{ kind: 'bully', count: 2 }], [{ kind: 'bully', count: 3 }]] },
    { scrollX: 1280, waves: [[{ kind: 'bruiser', count: 1 }, { kind: 'bully', count: 2 }]] },
  ],
};

describe('wave progression', () => {
  it('starts at section 0 wave 0', () => {
    const p = createProgress();
    expect(currentWave(stage, p)).toEqual([{ kind: 'bully', count: 2 }]);
  });
  it('advances waves within a section, then signals scroll', () => {
    let p = waveCleared(stage, createProgress());
    expect(p.scrollPending).toBe(false);
    expect(currentWave(stage, p)).toEqual([{ kind: 'bully', count: 3 }]);
    p = waveCleared(stage, p);
    expect(p.scrollPending).toBe(true);
    expect(p.section).toBe(1);
  });
  it('completes the stage after the last wave', () => {
    let p = createProgress();
    p = waveCleared(stage, p);
    p = waveCleared(stage, p);
    p = waveCleared(stage, p);
    expect(isStageComplete(stage, p)).toBe(true);
    expect(currentWave(stage, p)).toBe(null);
  });
});
