import {
  BackyardPlot,
  CharacterAppearance,
  GameState,
  HouseLocation,
  MorningBriefing,
  ProduceId,
  ZoneId,
} from './types';
import {
  createInitialPlots,
  DEFAULT_CHARACTER,
  PRODUCE_CATALOG,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from './villageData';

const HOT_COMMODITIES_BY_HOME: Record<HouseLocation, ProduceId[]> = {
  bukit: ['kopi', 'mangga', 'strawberry', 'padi', 'coklat', 'jagung', 'apel', 'melon'],
  dataran_rendah: ['telur_ayam', 'susu_kambing', 'susu_sapi'],
  pantai: ['udang', 'lele', 'nila', 'gurame'],
};

const WEATHER_OPTIONS: MorningBriefing['weather'][] = [
  'Cerah Berembun',
  'Pagi Hangat',
  'Angin Sepoi Pantai',
  'Sejuk Pegunungan',
];

export function generateMorningBriefing(
  day: number,
  homeLocation: HouseLocation,
  playerName: string
): MorningBriefing {
  const allCommodities: ProduceId[] = [
    ...HOT_COMMODITIES_BY_HOME[homeLocation],
    'kopi',
    'padi',
    'udang',
    'susu_sapi',
  ];
  const hotCommodity = allCommodities[(day - 1) % allCommodities.length];
  const commodityName = PRODUCE_CATALOG[hotCommodity].name;
  const weather = WEATHER_OPTIONS[(day - 1) % WEATHER_OPTIONS.length];

  const homeHints: Record<HouseLocation, string> = {
    bukit:
      'Tanah perbukitan utara sedang lembap alami. Kebun kopi, buah-buahan, dan sawah padi/jagung sangat bagus dirawat pagi ini.',
    dataran_rendah:
      'Rumput di dataran rendah barat tumbuh hijau subur. Ayam, kambing, dan sapi siap diberi pakan agar hasil ternak melimpah.',
    pantai:
      'Air laut pasang tenang di pantai selatan. Tambak udang, kolam lele, nila, dan gurame siap ditebar pakan pagi.',
  };

  const headlines = [
    `Pasar Rakyat Ramai: Permintaan ${commodityName} Meningkat!`,
    `Gotong Royong Pagi & Harga Tinggi untuk ${commodityName}`,
    `Kabar Desa Hari Ke-${day}: Waktunya Panen ${commodityName}`,
  ];

  return {
    day,
    weather,
    headline: headlines[(day - 1) % headlines.length],
    message: `Selamat pagi, ${playerName}! Saya Kepala Desa Berkarya. Desa kita tetap asri tanpa kendaraan bermotor—hanya jalan tanah tradisional dan udara segar. Hari ini Pasar Rakyat di sebelah timur Alun-Alun memberi harga ekstra (+50%) untuk ${commodityName}.`,
    hotCommodity,
    bonusMultiplier: 1.5,
    tip: homeHints[homeLocation],
  };
}

export function createInitialGameState(
  character: CharacterAppearance = DEFAULT_CHARACTER,
  homeLocation: HouseLocation = 'bukit'
): GameState {
  const day = 1;
  return {
    phase: 'title',
    day,
    timeOfDay: 'pagi',
    coins: 120,
    currentZone: 'alun_alun',
    homeLocation,
    character,
    player: {
      x: 605,
      y: 365,
      targetX: null,
      targetY: null,
      facing: 'right',
      walkCycle: 0,
      isDragging: false,
      dragOffsetY: 0,
      squashX: 1,
      squashY: 1,
      emote: null,
      emoteTimer: 0,
      heldItem: null,
    },
    plots: createInitialPlots(),
    inventory: {
      kopi: 1,
      telur_ayam: 1,
    },
    morningBriefing: generateMorningBriefing(day, homeLocation, character.name),
    hasReadMorningInfoToday: false,
    activeModal: null,
    soundMuted: false,
    totalHarvested: 0,
  };
}

export function clampPlayerPosition(x: number, y: number, zone: ZoneId): { x: number; y: number } {
  const minX = 56;
  const maxX = WORLD_WIDTH - 56;
  const minY = 76;
  // In Pantai, water starts around y = 685; keep player on sandy shore & shallow edge
  const maxY = zone === 'pantai' ? 690 : WORLD_HEIGHT - 54;
  return {
    x: Math.max(minX, Math.min(maxX, x)),
    y: Math.max(minY, Math.min(maxY, y)),
  };
}

export function stepPlayerMovement(
  player: GameState['player'],
  zone: ZoneId,
  keysHeld: Set<string>,
  dt: number
): { moved: boolean; distance: number } {
  const clampedDt = Math.min(dt, 0.05);

  // Relax squash & stretch smoothly back to 1
  player.squashX += (1 - player.squashX) * Math.min(1, clampedDt * 14);
  player.squashY += (1 - player.squashY) * Math.min(1, clampedDt * 14);

  if (player.emoteTimer > 0) {
    player.emoteTimer = Math.max(0, player.emoteTimer - clampedDt);
    if (player.emoteTimer === 0) {
      player.emote = null;
    }
  }

  if (player.isDragging) {
    player.targetX = null;
    player.targetY = null;
    player.dragOffsetY += (16 - player.dragOffsetY) * Math.min(1, clampedDt * 16);
    return { moved: false, distance: 0 };
  }

  player.dragOffsetY += (0 - player.dragOffsetY) * Math.min(1, clampedDt * 18);

  const speed = 295; // px/sec comfortable Toca Boca trot
  let dx = 0;
  let dy = 0;

  const up = keysHeld.has('KeyW') || keysHeld.has('ArrowUp');
  const down = keysHeld.has('KeyS') || keysHeld.has('ArrowDown');
  const left = keysHeld.has('KeyA') || keysHeld.has('ArrowLeft');
  const right = keysHeld.has('KeyD') || keysHeld.has('ArrowRight');

  if (up || down || left || right) {
    // Keyboard overrides click-to-move target
    player.targetX = null;
    player.targetY = null;
    if (left) dx -= 1;
    if (right) dx += 1;
    if (up) dy -= 1;
    if (down) dy += 1;
    const len = Math.hypot(dx, dy);
    if (len > 0) {
      dx /= len;
      dy /= len;
    }
    const stepDist = speed * clampedDt;
    const nextPos = clampPlayerPosition(player.x + dx * stepDist, player.y + dy * stepDist, zone);
    const actualDist = Math.hypot(nextPos.x - player.x, nextPos.y - player.y);
    player.x = nextPos.x;
    player.y = nextPos.y;
    if (dx < -0.1) player.facing = 'left';
    if (dx > 0.1) player.facing = 'right';
    player.walkCycle += actualDist * 0.085;
    return { moved: actualDist > 0.01, distance: actualDist };
  }

  if (player.targetX !== null && player.targetY !== null) {
    const tdx = player.targetX - player.x;
    const tdy = player.targetY - player.y;
    const dist = Math.hypot(tdx, tdy);
    if (dist <= 6) {
      player.x = player.targetX;
      player.y = player.targetY;
      player.targetX = null;
      player.targetY = null;
      return { moved: false, distance: 0 };
    }
    const stepDist = Math.min(dist, speed * clampedDt);
    const nx = player.x + (tdx / dist) * stepDist;
    const ny = player.y + (tdy / dist) * stepDist;
    const clamped = clampPlayerPosition(nx, ny, zone);
    const actualDist = Math.hypot(clamped.x - player.x, clamped.y - player.y);
    player.x = clamped.x;
    player.y = clamped.y;
    if (tdx < -2) player.facing = 'left';
    if (tdx > 2) player.facing = 'right';
    player.walkCycle += actualDist * 0.085;
    return { moved: true, distance: actualDist };
  }

  return { moved: false, distance: 0 };
}

export function getZoneTransitionTarget(
  currentZone: ZoneId,
  targetZone: ZoneId
): { x: number; y: number } {
  if (currentZone === 'alun_alun' && targetZone === 'bukit') return { x: 700, y: 745 };
  if (currentZone === 'alun_alun' && targetZone === 'pantai') return { x: 700, y: 155 };
  if (currentZone === 'alun_alun' && targetZone === 'dataran_rendah') return { x: 1185, y: 465 };

  if (currentZone === 'bukit' && targetZone === 'alun_alun') return { x: 700, y: 155 };
  if (currentZone === 'pantai' && targetZone === 'alun_alun') return { x: 700, y: 740 };
  if (currentZone === 'dataran_rendah' && targetZone === 'alun_alun') return { x: 185, y: 465 };

  // Direct compass jump
  if (targetZone === 'alun_alun') return { x: 605, y: 365 };
  if (targetZone === 'bukit') return { x: 340, y: 455 };
  if (targetZone === 'pantai') return { x: 330, y: 445 };
  return { x: 340, y: 455 };
}

export function plantOrBuildOnPlot(
  plots: BackyardPlot[],
  plotId: string,
  itemId: string
): BackyardPlot[] {
  return plots.map((p) =>
    p.id === plotId
      ? {
          ...p,
          itemId,
          stage: 1,
          wateredOrFed: false,
        }
      : p
  );
}

export function tendPlot(plots: BackyardPlot[], plotId: string): {
  plots: BackyardPlot[];
  harvestedProduce: ProduceId | null;
  action: 'watered_or_fed' | 'harvested' | 'none';
} {
  const target = plots.find((p) => p.id === plotId);
  if (!target || !target.itemId) {
    return { plots, harvestedProduce: null, action: 'none' };
  }

  if (target.stage >= 3) {
    // Harvest!
    const produce = resolveHarvestProduce(target.itemId);
    const updated = plots.map((p) => {
      if (p.id !== plotId) return p;
      // Livestock & aquaculture stay built and cycle back to stage 1; crops clear or regrow
      if (p.category === 'livestock' || p.category === 'aquaculture') {
        return { ...p, stage: 1, wateredOrFed: false };
      }
      return { ...p, itemId: null, stage: 0, wateredOrFed: false };
    });
    return { plots: updated, harvestedProduce: produce, action: 'harvested' };
  }

  // Watering / Feeding advances stage immediately by 1 (cozy responsive Toca loop!)
  const updated = plots.map((p) =>
    p.id === plotId
      ? {
          ...p,
          wateredOrFed: true,
          stage: Math.min(3, p.stage + 1),
        }
      : p
  );
  return { plots: updated, harvestedProduce: null, action: 'watered_or_fed' };
}

export function resolveHarvestProduce(itemId: string): ProduceId {
  if (itemId === 'ayam') return 'telur_ayam';
  if (itemId === 'kambing') return 'susu_kambing';
  if (itemId === 'sapi') return 'susu_sapi';
  return itemId as ProduceId;
}

export function getSellPrice(produceId: ProduceId, briefing: MorningBriefing): number {
  const base = PRODUCE_CATALOG[produceId]?.sellPrice ?? 15;
  if (briefing.hotCommodity === produceId) {
    return Math.round(base * briefing.bonusMultiplier);
  }
  return base;
}

export function sellInventoryItem(
  state: GameState,
  produceId: ProduceId,
  amount = 1
): GameState {
  const currentCount = state.inventory[produceId] ?? 0;
  if (currentCount <= 0) return state;
  const qty = Math.min(currentCount, amount);
  const priceEach = getSellPrice(produceId, state.morningBriefing);
  const nextInventory = { ...state.inventory };
  const remaining = currentCount - qty;
  if (remaining <= 0) {
    delete nextInventory[produceId];
  } else {
    nextInventory[produceId] = remaining;
  }

  return {
    ...state,
    coins: state.coins + priceEach * qty,
    inventory: nextInventory,
  };
}

export function buyWarungItem(state: GameState, itemId: ProduceId): GameState {
  const item = PRODUCE_CATALOG[itemId];
  const price = item?.buyPrice ?? 12;
  if (state.coins < price) return state;

  return {
    ...state,
    coins: state.coins - price,
    inventory: {
      ...state.inventory,
      [itemId]: (state.inventory[itemId] ?? 0) + 1,
    },
    player: {
      ...state.player,
      heldItem: itemId,
      emote: `Enak! ${item.name}`,
      emoteTimer: 2.5,
    },
  };
}

export function advanceToNewMorning(state: GameState): GameState {
  const nextDay = state.day + 1;
  const grownPlots = state.plots.map((plot) => {
    if (!plot.itemId || plot.stage === 0) return plot;
    const growthBonus = plot.wateredOrFed ? 2 : 1;
    return {
      ...plot,
      stage: Math.min(3, plot.stage + growthBonus),
      wateredOrFed: false,
    };
  });

  return {
    ...state,
    day: nextDay,
    timeOfDay: 'pagi',
    plots: grownPlots,
    morningBriefing: generateMorningBriefing(nextDay, state.homeLocation, state.character.name),
    hasReadMorningInfoToday: false,
  };
}
