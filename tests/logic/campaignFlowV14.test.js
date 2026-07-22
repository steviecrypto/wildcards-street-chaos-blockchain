import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  CAMPAIGN_FLOW_V14,
  LEVEL1_SCHOOL_V14,
  LEVEL3_TORONTO_V14,
  LEVEL4_NYSE_V14,
  LEVEL5_VEGAS_V14,
} from '../../src/config/campaignFlowV14.js';

const ROOT = process.cwd();

describe('V14 complete campaign flow', () => {
  it('contains five full levels with three camera-locked combat zones each', () => {
    expect(CAMPAIGN_FLOW_V14).toHaveLength(5);
    for (const level of CAMPAIGN_FLOW_V14) {
      expect(level.sections).toHaveLength(3);
      expect(level.sections.every((section) => section.waves.length >= 2)).toBe(true);
      expect(level.sections.at(-1).bossArena).toBe(true);
    }
  });

  it('ends the school, Toronto, NYSE, and Vegas levels with their proper bosses', () => {
    const finalKinds = (level) => level.sections.at(-1).waves.at(-1).map(({ kind }) => kind);
    expect(finalKinds(LEVEL1_SCHOOL_V14)).toEqual(['bruiser']);
    expect(finalKinds(LEVEL3_TORONTO_V14)).toEqual(['mayor']);
    expect(finalKinds(LEVEL4_NYSE_V14)).toEqual(['nyse_boss']);
    expect(finalKinds(LEVEL5_VEGAS_V14)).toEqual(['vegas_boss']);
  });

  it('uses exact one-screen camera steps for every new 3840px background strip', () => {
    for (const level of CAMPAIGN_FLOW_V14.slice(1)) {
      expect(level.worldWidth).toBe(3840);
      expect(level.sections.map(({ scrollX }) => scrollX)).toEqual([0, 1280, 2560]);
    }
  });

  it('keeps every new background and scene in separate V14 files', () => {
    const backgrounds = [
      'pier_flow_v14.jpg',
      'toronto_mayor_flow_v14.jpg',
      'nyse_flow_v14.jpg',
      'vegas_caesars_flow_v14.jpg',
    ];
    for (const background of backgrounds) {
      expect(fs.existsSync(path.join(ROOT, 'assets', 'backgrounds', background))).toBe(true);
    }
    expect(fs.existsSync(path.join(ROOT, 'src', 'scenes', 'GameSceneNewestV14.js'))).toBe(true);
    expect(fs.existsSync(path.join(ROOT, 'src', 'main-newest-v13.js'))).toBe(true);
  });
});

