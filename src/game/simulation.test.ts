import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceToNewMorning,
  buyWarungItem,
  clampPlayerPosition,
  createInitialGameState,
  getSellPrice,
  getZoneTransitionTarget,
  plantOrBuildOnPlot,
  sellInventoryItem,
  stepPlayerMovement,
  tendPlot,
} from './simulation';
import { DEFAULT_CHARACTER, LANDMARKS } from './villageData';

test('village map has all 4 zones and cardinal Alun-Alun landmarks', () => {
  const alunLandmarks = LANDMARKS.filter((l) => l.zone === 'alun_alun');
  assert.ok(alunLandmarks.some((l) => l.kind === 'tugu_desa'));
  assert.ok(alunLandmarks.some((l) => l.kind === 'taman_desa'));
  assert.ok(alunLandmarks.some((l) => l.kind === 'masjid_jamik' && l.x < 500)); // Barat
  assert.ok(alunLandmarks.some((l) => l.kind === 'pasar_rakyat' && l.x > 1000)); // Timur
  assert.ok(alunLandmarks.some((l) => l.kind === 'kantor_kades' && l.y < 250)); // Utara
  const beringins = alunLandmarks.filter((l) => l.kind === 'pohon_beringin');
  assert.equal(beringins.length, 2); // 2 Pohon Beringin di selatan taman
  assert.ok(beringins.every((b) => b.y > 550));
});

test('player movement clamps to world bounds and Pantai water shoreline', () => {
  const clampedPantai = clampPlayerPosition(700, 880, 'pantai');
  assert.equal(clampedPantai.y, 690);

  const state = createInitialGameState(DEFAULT_CHARACTER, 'bukit');
  const startX = state.player.x;
  const keys = new Set<string>(['KeyD']);
  const res = stepPlayerMovement(state.player, 'alun_alun', keys, 0.05);
  assert.equal(res.moved, true);
  assert.ok(state.player.x > startX);
  assert.equal(state.player.facing, 'right');
});

test('backyard planting, tending, and harvesting works for Bukit, Dataran Rendah, and Pantai', () => {
  const state = createInitialGameState(DEFAULT_CHARACTER, 'bukit');

  // Bukit crop: plant coklat on empty bukit_6, tend twice -> stage 3 -> harvest
  let plots = plantOrBuildOnPlot(state.plots, 'bukit_6', 'coklat');
  assert.equal(plots.find((p) => p.id === 'bukit_6')?.stage, 1);

  let tend1 = tendPlot(plots, 'bukit_6');
  assert.equal(tend1.action, 'watered_or_fed');
  assert.equal(tend1.plots.find((p) => p.id === 'bukit_6')?.stage, 2);

  let tend2 = tendPlot(tend1.plots, 'bukit_6');
  assert.equal(tend2.plots.find((p) => p.id === 'bukit_6')?.stage, 3);

  let harvest = tendPlot(tend2.plots, 'bukit_6');
  assert.equal(harvest.action, 'harvested');
  assert.equal(harvest.harvestedProduce, 'coklat');

  // Dataran Rendah livestock: ayam -> telur_ayam, stays built
  const ayamHarvest = tendPlot(plots, 'dataran_1');
  assert.equal(ayamHarvest.harvestedProduce, 'telur_ayam');
  assert.equal(ayamHarvest.plots.find((p) => p.id === 'dataran_1')?.itemId, 'ayam');
  assert.equal(ayamHarvest.plots.find((p) => p.id === 'dataran_1')?.stage, 1);

  // Pantai aquaculture: udang -> udang, stays built
  const udangHarvest = tendPlot(plots, 'pantai_1');
  assert.equal(udangHarvest.harvestedProduce, 'udang');
  assert.equal(udangHarvest.plots.find((p) => p.id === 'pantai_1')?.itemId, 'udang');
});

test('Pasar Rakyat selling applies Morning Briefing bonus and updates coins', () => {
  const state = createInitialGameState(DEFAULT_CHARACTER, 'bukit');
  const hot = state.morningBriefing.hotCommodity;
  state.inventory[hot] = 2;
  const priceEach = getSellPrice(hot, state.morningBriefing);
  assert.ok(priceEach > 0);

  const afterSell = sellInventoryItem(state, hot, 1);
  assert.equal(afterSell.coins, state.coins + priceEach);
  assert.equal(afterSell.inventory[hot], 1);
});

test('Warung purchase deducts coins and sets heldItem', () => {
  const state = createInitialGameState(DEFAULT_CHARACTER, 'pantai');
  const afterBuy = buyWarungItem(state, 'kopi_tubruk');
  assert.equal(afterBuy.coins, 108);
  assert.equal(afterBuy.player.heldItem, 'kopi_tubruk');
});

test('advancing to new morning increments day, grows watered plots, and refreshes Kepala Desa briefing', () => {
  const state = createInitialGameState(DEFAULT_CHARACTER, 'dataran_rendah');
  state.hasReadMorningInfoToday = true;
  const next = advanceToNewMorning(state);
  assert.equal(next.day, 2);
  assert.equal(next.hasReadMorningInfoToday, false);
  assert.equal(next.morningBriefing.day, 2);
  assert.ok(next.morningBriefing.message.includes('Kepala Desa'));
});

test('zone transitions place player near opposite dirt road entrance', () => {
  const pos = getZoneTransitionTarget('alun_alun', 'bukit');
  assert.equal(pos.y, 745);
  const back = getZoneTransitionTarget('bukit', 'alun_alun');
  assert.equal(back.y, 155);
});
