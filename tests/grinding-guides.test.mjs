import test from 'node:test';
import assert from 'node:assert/strict';
import { SKILL_GUIDES } from '../src/data/skillsAndStats.ts';
import { SKILL_DEEP_DETAILS } from '../src/data/skillDeepDetails.ts';
import { COLLECTION_SPEED_GUIDES } from '../src/data/fastUpgradeGuides.ts';
import { COLLECTION_DEEP_DETAILS } from '../src/data/collectionDeepDetails.ts';
import { SLAYER_GLOBAL_TIPS, SLAYER_GUIDES } from '../src/data/slayerGuides.ts';
import {
  AUTOPET_RULES_PRESETS,
  PET_GUIDES,
  PET_LEVELING_METHODS,
  PET_SCORE_MILESTONES,
  SB_LEVEL_MILESTONES,
  SB_XP_CATEGORIES,
} from '../src/data/petAndLevelGuides.ts';
import {
  ZONE_CATEGORIES,
  ZONE_COMPLETION_GUIDES,
} from '../src/data/zoneCompletionGuides.ts';

test('12 Skills có đầy đủ trường chi tiết mới và 3 chặng roadmap', () => {
  assert.equal(SKILL_GUIDES.length, 12);
  const keys = new Set();
  for (const s of SKILL_GUIDES) {
    assert.ok(!keys.has(s.key), `Trùng key skill: ${s.key}`);
    keys.add(s.key);
    assert.ok(s.iconName.length > 0);
    assert.ok(s.mayorSynergy.length > 0);
    assert.ok(s.recommendedPet.main.length > 0);
    assert.ok(s.equipmentAndEnchants.weaponOrTool.length > 0);
    assert.ok(s.commonMistakes.length >= 1);
    assert.equal(s.stageRoadmap.length, 3);
    for (const st of s.stageRoadmap) {
      assert.ok(st.location.length > 0);
      assert.ok(st.gear.length > 0);
      assert.ok(st.xpRate.length > 0);
    }
  }
});

test('24 Collections có apiKey, không trùng ID và có tierMilestones', () => {
  assert.ok(COLLECTION_SPEED_GUIDES.length >= 24);
  const ids = new Set();
  for (const c of COLLECTION_SPEED_GUIDES) {
    assert.ok(!ids.has(c.id), `Trùng id collection: ${c.id}`);
    ids.add(c.id);
    assert.ok(c.apiKey.length > 0);
    assert.ok(c.targetTierNum > 0);
    assert.ok(c.targetAmount > 0);
    assert.ok(c.tierMilestones.length >= 3);
    assert.ok(c.commonMistake.length > 0);
  }
});

test('6 Slayer Bosses có đủ tiers, gearTiers, levelUnlocks và rngDrops', () => {
  assert.ok(SLAYER_GLOBAL_TIPS.length >= 5);
  assert.equal(SLAYER_GUIDES.length, 6);
  const expectedKeys = new Set(['zombie', 'spider', 'wolf', 'enderman', 'blaze', 'vampire']);
  for (const sl of SLAYER_GUIDES) {
    assert.ok(expectedKeys.has(sl.key), `Key slayer lạ: ${sl.key}`);
    assert.ok(sl.tiers.length >= 4);
    assert.equal(sl.gearTiers.length, 3);
    assert.ok(sl.levelUnlocks.length >= 3);
    assert.ok(sl.rngDrops.length >= 3);
  }
});

test('Pet Meta, Pet Leveling, Pet Score, Autopet và SkyBlock Level đầy đủ dữ liệu', () => {
  assert.ok(PET_GUIDES.length >= 18);
  const petIds = new Set();
  for (const p of PET_GUIDES) {
    assert.ok(!petIds.has(p.id), `Trùng pet id: ${p.id}`);
    petIds.add(p.id);
    assert.ok(p.keyStatsAndPerks.length >= 2);
  }
  assert.ok(PET_LEVELING_METHODS.length >= 6);
  assert.ok(PET_SCORE_MILESTONES.length >= 10);
  assert.ok(AUTOPET_RULES_PRESETS.length >= 5);

  assert.ok(SB_LEVEL_MILESTONES.length >= 10);
  assert.equal(SB_XP_CATEGORIES.length, 10);
  const sbIds = new Set();
  for (const cat of SB_XP_CATEGORIES) {
    assert.ok(!sbIds.has(cat.id), `Trùng sb cat id: ${cat.id}`);
    sbIds.add(cat.id);
    assert.ok(cat.cheapWins.length >= 2);
    assert.ok(cat.fastestSteps.length >= 2);
  }
});

test('SKILL_DEEP_DETAILS phủ đủ 12 Skills và COLLECTION_DEEP_DETAILS phủ đủ 24 Collections', () => {
  for (const s of SKILL_GUIDES) {
    const deep = SKILL_DEEP_DETAILS[s.key];
    assert.ok(deep, `Thiếu deep detail cho skill: ${s.key}`);
    assert.ok(deep.overview.length > 0);
    assert.ok(deep.detailedRoadmap.length >= 2, `Thiếu detailedRoadmap cho ${s.key}`);
    assert.ok(deep.requiredItems.length >= 1, `Thiếu requiredItems cho ${s.key}`);
    assert.ok(deep.farmTargets.length >= 1, `Thiếu farmTargets cho ${s.key}`);
    assert.ok(deep.collectibleMaterials.length >= 1, `Thiếu collectibleMaterials cho ${s.key}`);
  }
  for (const mainSkill of ['combat', 'mining', 'farming', 'foraging', 'fishing', 'hunting']) {
    assert.ok(
      SKILL_DEEP_DETAILS[mainSkill].detailedRoadmap.length >= 5,
      `Skill chính ${mainSkill} phải có >= 5 chặng chi tiết`
    );
  }

  for (const c of COLLECTION_SPEED_GUIDES) {
    const deep = COLLECTION_DEEP_DETAILS[c.id];
    assert.ok(deep, `Thiếu deep detail cho collection: ${c.id}`);
    assert.ok(deep.overview.length > 0);
    assert.ok(deep.roadmapSteps.length >= 3, `Thiếu roadmapSteps cho ${c.id}`);
    assert.ok(deep.requiredItems.length >= 3, `Thiếu requiredItems cho ${c.id}`);
    assert.ok(deep.farmSources.length >= 2, `Thiếu farmSources cho ${c.id}`);
    assert.ok(deep.craftUsage.length >= 2, `Thiếu craftUsage cho ${c.id}`);
  }
});

test('ZONE_COMPLETION_GUIDES có đủ 15 khu vực, 6 thể loại và nội dung chi tiết', () => {
  assert.ok(ZONE_COMPLETION_GUIDES.length >= 15);
  const ids = new Set();
  const cats = new Set();
  for (const z of ZONE_COMPLETION_GUIDES) {
    assert.ok(!ids.has(z.id), `Trùng zone id: ${z.id}`);
    ids.add(z.id);
    cats.add(z.category);
    assert.ok(z.completionCriteria.length >= 3, `Thiếu completionCriteria cho ${z.id}`);
    assert.ok(z.completionSteps.length >= 3, `Thiếu completionSteps cho ${z.id}`);
    assert.ok(z.requiredItems.length >= 4, `Thiếu requiredItems cho ${z.id}`);
    assert.ok(z.activitiesAndNpcs.length >= 3, `Thiếu activitiesAndNpcs cho ${z.id}`);
    assert.ok(z.proTips.length >= 1, `Thiếu proTips cho ${z.id}`);
    assert.ok(z.commonMistakes.length >= 1, `Thiếu commonMistakes cho ${z.id}`);
  }
  for (const cat of ZONE_CATEGORIES) {
    assert.ok(cats.has(cat), `Thiếu thể loại zone: ${cat}`);
  }
  for (const requiredId of [
    'backwater-bayou',
    'lotus-atoll',
    'moonglade-marsh',
    'torrhus-canyon',
    'dwarven-mines',
    'crystal-hollows',
    'glacite-tunnels',
    'the-garden',
    'the-end',
    'crimson-isle-combat',
    'the-rift',
  ]) {
    assert.ok(ids.has(requiredId), `Thiếu zone trọng tâm: ${requiredId}`);
  }
});
