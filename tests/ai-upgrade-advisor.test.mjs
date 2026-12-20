import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzePlayerUpgrades,
  answerUpgradeQuestion,
  STAGE_PRESETS,
} from '../src/lib/aiUpgradeAdvisor.ts';
import { SKILL_GUIDES } from '../src/data/skillsAndStats.ts';
import {
  COLLECTION_SPEED_GUIDES,
  CORE_UPGRADE_GUIDES,
} from '../src/data/fastUpgradeGuides.ts';

test('analyzePlayerUpgrades phát hiện nút cổ chai MP và ưu tiên S cho tài khoản thiếu MP', () => {
  const analysis = analyzePlayerUpgrades({
    ...STAGE_PRESETS[2].state,
    magicalPower: 180,
    focusGoal: 'combat_dungeon',
  });

  const mpRec = analysis.recommendations.find((r) => r.id === 'mp-upgrade');
  assert.ok(mpRec);
  assert.equal(mpRec.priority, 'S');
  assert.ok(analysis.bottlenecks.some((b) => b.includes('Magical Power')));
});

test('Mayor Derpy tự động đẩy Alchemy 50 lên ưu tiên S', () => {
  const baseState = {
    ...STAGE_PRESETS[2].state,
    focusGoal: 'balanced',
  };
  const withoutDerpy = analyzePlayerUpgrades(baseState, null);
  const withDerpy = analyzePlayerUpgrades(baseState, {
    year: 1,
    mayorName: 'Derpy',
    mayorKey: 'derpy',
    mayorPerks: [],
  });

  const alchNormal = withoutDerpy.recommendations.find((r) => r.id === 'alchemy-50');
  const alchDerpy = withDerpy.recommendations.find((r) => r.id === 'alchemy-50');
  assert.equal(alchNormal.priority, 'B');
  assert.equal(alchDerpy.priority, 'S');
  assert.ok(alchDerpy.roiScore > alchNormal.roiScore);
});

test('answerUpgradeQuestion khớp tiếng Việt không dấu và trả về kết quả liên quan', () => {
  const state = { ...STAGE_PRESETS[1].state, focusGoal: 'balanced' };
  const analysis = analyzePlayerUpgrades(state);

  const redstoneHits = answerUpgradeQuestion('redstone collection', state, analysis);
  assert.ok(redstoneHits.length > 0);
  assert.ok(redstoneHits.some((m) => m.title.toLowerCase().includes('redstone')));

  const combatHits = answerUpgradeQuestion('len combat nhanh nhat', state, analysis);
  assert.ok(combatHits.length > 0);
});

test('SKILL_GUIDES, COLLECTION_SPEED_GUIDES và CORE_UPGRADE_GUIDES đầy đủ dữ liệu và không trùng ID', () => {
  assert.equal(SKILL_GUIDES.length, 12);
  for (const s of SKILL_GUIDES) {
    assert.ok(s.xpPerHour.length > 0, `Thiếu xpPerHour cho ${s.key}`);
    assert.ok(s.maxWisdomStack.length >= 2, `Thiếu maxWisdomStack cho ${s.key}`);
    assert.equal(s.stageRoadmap.length, 3, `stageRoadmap phải có 3 chặng cho ${s.key}`);
  }

  const colIds = new Set(COLLECTION_SPEED_GUIDES.map((c) => c.id));
  assert.equal(colIds.size, COLLECTION_SPEED_GUIDES.length);
  assert.ok(COLLECTION_SPEED_GUIDES.length >= 18);

  const coreIds = new Set(CORE_UPGRADE_GUIDES.map((c) => c.id));
  assert.equal(coreIds.size, CORE_UPGRADE_GUIDES.length);
  assert.equal(CORE_UPGRADE_GUIDES.length, 8);
});
