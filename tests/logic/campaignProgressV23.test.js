import { afterEach, describe, expect, it, vi } from 'vitest';
import { clearResumeStageV23, loadResumeStageV23, saveResumeStageV23 } from '../../src/logic/CampaignProgressV23.js';

describe('V23 campaign resume checkpoint', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('saves the next locked level without storing wallet secrets', () => {
    const values = new Map();
    vi.stubGlobal('window', {
      localStorage: {
        setItem: (key, value) => values.set(key, value),
        getItem: (key) => values.get(key) ?? null,
        removeItem: (key) => values.delete(key),
      },
    });
    saveResumeStageV23(2);
    expect(loadResumeStageV23()).toBe(2);
    expect([...values.values()]).toEqual(['2']);
    clearResumeStageV23();
    expect(loadResumeStageV23()).toBe(0);
  });
});

