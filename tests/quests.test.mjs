import test from 'node:test';
import assert from 'node:assert/strict';
import { QUESTLINES } from '../src/data/quests.ts';

test('QUESTLINES phủ đầy đủ cả Nhiệm Vụ Chính & Nhiệm Vụ Phụ với dữ liệu chi tiết', () => {
  assert.ok(QUESTLINES.length >= 25, `Mong đợi >= 25 chuỗi quest, thực tế ${QUESTLINES.length}`);

  const ids = new Set();
  const stepIds = new Set();
  let mainCount = 0;
  let sideCount = 0;

  for (const ql of QUESTLINES) {
    assert.ok(!ids.has(ql.id), `Trùng id questline: ${ql.id}`);
    ids.add(ql.id);

    if (ql.questType === 'Nhiệm Vụ Chính') mainCount += 1;
    else if (ql.questType === 'Nhiệm Vụ Phụ') sideCount += 1;
    else assert.fail(`questType không hợp lệ: ${ql.questType}`);

    assert.ok(ql.unlockCondition.length > 0, `Thiếu unlockCondition cho ${ql.id}`);
    assert.ok(ql.startCoords.length > 0, `Thiếu startCoords cho ${ql.id}`);
    assert.ok(ql.finalReward.length > 0, `Thiếu finalReward cho ${ql.id}`);
    assert.ok(ql.steps.length >= 2, `Questline ${ql.id} phải có >= 2 bước`);

    for (const st of ql.steps) {
      assert.ok(!stepIds.has(st.id), `Trùng step.id: ${st.id}`);
      stepIds.add(st.id);
      assert.ok(st.objective.length > 0, `Thiếu objective cho ${st.id}`);
      assert.ok(Array.isArray(st.subSteps) && st.subSteps.length >= 2, `Bước ${st.id} thiếu subSteps chi tiết`);
    }
  }

  assert.ok(mainCount >= 15, `Cần >= 15 Nhiệm Vụ Chính, thực tế ${mainCount}`);
  assert.ok(sideCount >= 8, `Cần >= 8 Nhiệm Vụ Phụ, thực tế ${sideCount}`);
});
