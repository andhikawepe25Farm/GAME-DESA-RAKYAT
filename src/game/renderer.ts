import {
  BackyardPlot,
  CharacterAppearance,
  GameState,
  HouseLocation,
  NpcEntity,
  PlayerEntity,
  WorldLandmark,
  ZoneId,
} from './types';
import {
  LANDMARKS,
  PRODUCE_CATALOG,
  SKIN_TONES,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  ZONE_METADATA,
} from './villageData';

const OUTLINE = '#362316';

export interface ParticleDot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export function renderVillageFrame(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  npcs: NpcEntity[],
  particles: ParticleDot[],
  timeSec: number,
  hoverTargetId: string | null,
  isTitlePreview = false
) {
  ctx.save();
  const zone = isTitlePreview ? 'alun_alun' : state.currentZone;
  const meta = ZONE_METADATA[zone];

  // 1. Base Sky & Ground
  const skyGrad = ctx.createLinearGradient(0, 0, 0, 145);
  skyGrad.addColorStop(0, meta.skyTop);
  skyGrad.addColorStop(1, meta.skyBottom);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

  // Main Ground
  ctx.fillStyle = meta.groundBase;
  ctx.fillRect(0, 95, WORLD_WIDTH, WORLD_HEIGHT - 95);

  // Zone-specific terrain & dirt roads (zero vehicles!)
  if (zone === 'alun_alun') {
    drawAlunAlunTerrain(ctx, timeSec);
  } else if (zone === 'bukit') {
    drawBukitTerrain(ctx, timeSec);
  } else if (zone === 'dataran_rendah') {
    drawDataranRendahTerrain(ctx, timeSec);
  } else if (zone === 'pantai') {
    drawPantaiTerrain(ctx, timeSec);
  }

  // 2. Depth-sorted world drawables (Landmarks, Plots, NPCs, Player)
  interface Drawable {
    sortY: number;
    draw: () => void;
  }
  const drawables: Drawable[] = [];

  // Landmarks in current zone
  const zoneLandmarks = LANDMARKS.filter((l) => l.zone === zone);
  for (const lm of zoneLandmarks) {
    // Taman Desa & Sawah are flat ground layers, draw early
    const sortY =
      lm.kind === 'taman_desa' || lm.kind === 'sawah_barat' || lm.kind === 'portal'
        ? 0
        : lm.y + lm.height * 0.35;
    drawables.push({
      sortY,
      draw: () =>
        drawLandmark(
          ctx,
          lm,
          timeSec,
          hoverTargetId === lm.id,
          state.homeLocation,
          state.character.name
        ),
    });
  }

  // Backyard Plots in current zone
  const zonePlots = state.plots.filter((p) => p.zone === zone);
  for (const plot of zonePlots) {
    drawables.push({
      sortY: plot.y + 38,
      draw: () => drawBackyardPlot(ctx, plot, timeSec, hoverTargetId === plot.id),
    });
  }

  // NPCs in current zone
  const zoneNpcs = npcs.filter((n) => n.zone === zone);
  for (const npc of zoneNpcs) {
    drawables.push({
      sortY: npc.y,
      draw: () =>
        drawNpc(
          ctx,
          npc,
          timeSec,
          hoverTargetId === npc.id,
          npc.isKepalaDesa && !state.hasReadMorningInfoToday
        ),
    });
  }

  // Player (hidden on pure title screen pan or shown strolling)
  if (!isTitlePreview) {
    drawables.push({
      sortY: state.player.isDragging ? state.player.y + 1000 : state.player.y,
      draw: () => drawPlayer(ctx, state.player, state.character, timeSec),
    });
  }

  drawables.sort((a, b) => a.sortY - b.sortY);
  for (const d of drawables) {
    d.draw();
  }

  // 3. Particles (dust puffs, water drops, sparkles)
  for (const p of particles) {
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // 4. Morning Golden Warmth Overlay (subtle)
  if (state.timeOfDay === 'pagi') {
    ctx.fillStyle = 'rgba(255, 232, 175, 0.08)';
    ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  }

  ctx.restore();
}

function drawDirtRoadSegment(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius = 28
) {
  // Grass curb shadow
  ctx.fillStyle = '#5F8F40';
  roundRect(ctx, x - 6, y - 6, w + 12, h + 12, radius + 4);
  ctx.fill();

  // Packed traditional dirt road
  ctx.fillStyle = '#CBA472';
  roundRect(ctx, x, y, w, h, radius);
  ctx.fill();

  // Subtle warm inner track
  ctx.fillStyle = '#D6B383';
  roundRect(ctx, x + 10, y + 10, Math.max(8, w - 20), Math.max(8, h - 20), Math.max(6, radius - 8));
  ctx.fill();
}

function drawAlunAlunTerrain(ctx: CanvasRenderingContext2D, timeSec: number) {
  // Subtle grassy patches
  ctx.fillStyle = '#6FA04B';
  for (let i = 0; i < 12; i++) {
    const gx = 120 + ((i * 217) % 1160);
    const gy = 140 + ((i * 173) % 660);
    ctx.beginPath();
    ctx.ellipse(gx, gy, 45, 22, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Traditional Dirt Roads (North-South, East-West, Ring around Taman)
  drawDirtRoadSegment(ctx, 648, 35, 104, 835, 24); // North-South dirt road
  drawDirtRoadSegment(ctx, 35, 420, 1330, 96, 24); // East-West dirt road
  drawDirtRoadSegment(ctx, 415, 255, 570, 420, 64); // Central Alun-Alun dirt plaza ring

  // Decorative pebbles on dirt roads (purely traditional)
  ctx.fillStyle = '#A88255';
  const pebbles = [
    [680, 120], [720, 220], [670, 770], [725, 810],
    [160, 460], [320, 480], [1040, 450], [1250, 475],
  ];
  for (const [px, py] of pebbles) {
    ctx.beginPath();
    ctx.ellipse(px, py, 7, 4, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Gentle drifting clouds in top sky strip
  drawClouds(ctx, timeSec);
}

function drawBukitTerrain(ctx: CanvasRenderingContext2D, timeSec: number) {
  // Rolling layered green hills at top
  ctx.fillStyle = '#53853C';
  ctx.beginPath();
  ctx.moveTo(0, 140);
  ctx.quadraticCurveTo(280, 35, 560, 120);
  ctx.quadraticCurveTo(950, 20, 1400, 130);
  ctx.lineTo(1400, 220);
  ctx.lineTo(0, 220);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#629847';
  ctx.beginPath();
  ctx.moveTo(0, 185);
  ctx.quadraticCurveTo(420, 115, 820, 175);
  ctx.quadraticCurveTo(1140, 130, 1400, 185);
  ctx.lineTo(1400, 260);
  ctx.lineTo(0, 260);
  ctx.closePath();
  ctx.fill();

  // Dirt roads connecting house, plots, and south portal to Alun-Alun
  drawDirtRoadSegment(ctx, 648, 420, 104, 445, 24);
  drawDirtRoadSegment(ctx, 250, 380, 1030, 78, 28);
  drawDirtRoadSegment(ctx, 515, 270, 790, 310, 34);

  // Decorative Pine/Tea bushes along hill ridge
  for (let i = 0; i < 9; i++) {
    const bx = 90 + i * 155;
    const by = 152 + Math.sin(i * 1.4) * 14;
    ctx.fillStyle = '#3E6B2D';
    ctx.beginPath();
    ctx.arc(bx, by, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4E8239';
    ctx.beginPath();
    ctx.arc(bx - 12, by + 6, 18, 0, Math.PI * 2);
    ctx.arc(bx + 14, by + 5, 19, 0, Math.PI * 2);
    ctx.fill();
  }

  drawClouds(ctx, timeSec);
}

function drawDataranRendahTerrain(ctx: CanvasRenderingContext2D, timeSec: number) {
  // Distant sawah fields on the horizon
  ctx.fillStyle = '#97B848';
  ctx.fillRect(0, 95, WORLD_WIDTH, 75);
  ctx.strokeStyle = '#759633';
  ctx.lineWidth = 3;
  for (let x = 80; x < WORLD_WIDTH; x += 180) {
    ctx.beginPath();
    ctx.moveTo(x, 95);
    ctx.lineTo(x - 30, 170);
    ctx.stroke();
  }

  // Dirt roads connecting east portal (Alun-Alun) and livestock yard
  drawDirtRoadSegment(ctx, 260, 420, 1100, 92, 26);
  drawDirtRoadSegment(ctx, 520, 260, 560, 380, 36);

  // Wildflowers in meadow
  const flowers = [
    [140, 260], [180, 670], [420, 740], [1150, 240], [1220, 720],
  ];
  for (const [fx, fy] of flowers) {
    ctx.fillStyle = '#F7E06B';
    ctx.beginPath();
    ctx.arc(fx, fy, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFDF5';
    ctx.beginPath();
    ctx.arc(fx + 14, fy + 8, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  drawClouds(ctx, timeSec);
}

function drawPantaiTerrain(ctx: CanvasRenderingContext2D, timeSec: number) {
  // Warm sandy beach
  ctx.fillStyle = '#E8D09A';
  ctx.fillRect(0, 95, WORLD_WIDTH, 605);

  // Dirt path coming from North (Alun-Alun) transitioning into sand
  drawDirtRoadSegment(ctx, 648, 35, 104, 240, 24);
  drawDirtRoadSegment(ctx, 260, 220, 820, 74, 28);

  // Turquoise Sea at South (bottom)
  const seaGrad = ctx.createLinearGradient(0, 680, 0, WORLD_HEIGHT);
  seaGrad.addColorStop(0, '#4FB6C6');
  seaGrad.addColorStop(0.5, '#2E8CA3');
  seaGrad.addColorStop(1, '#1F6C82');
  ctx.fillStyle = seaGrad;
  ctx.fillRect(0, 685, WORLD_WIDTH, WORLD_HEIGHT - 685);

  // Animated foamy waves
  const waveOffset = Math.sin(timeSec * 2.1) * 7;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  for (let x = 0; x <= WORLD_WIDTH; x += 40) {
    const wy = 690 + Math.sin(x * 0.02 + timeSec * 2.2) * 5 + waveOffset * 0.4;
    if (x === 0) ctx.moveTo(x, wy);
    else ctx.lineTo(x, wy);
  }
  ctx.stroke();

  // Swaying Coconut Palms
  drawPalmTree(ctx, 125, 315, timeSec);
  drawPalmTree(ctx, 1280, 260, timeSec + 1.5);
  drawPalmTree(ctx, 1240, 595, timeSec + 0.7);

  drawClouds(ctx, timeSec);
}

function drawPalmTree(ctx: CanvasRenderingContext2D, x: number, y: number, timeSec: number) {
  const sway = Math.sin(timeSec * 1.4 + x * 0.01) * 4;
  ctx.save();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3;
  // Curved trunk
  ctx.fillStyle = '#9C6B3F';
  ctx.beginPath();
  ctx.moveTo(x - 10, y);
  ctx.quadraticCurveTo(x + 8, y - 55, x + sway, y - 105);
  ctx.lineTo(x + 14 + sway, y - 105);
  ctx.quadraticCurveTo(x + 20, y - 55, x + 8, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Fronds
  const topX = x + 7 + sway;
  const topY = y - 105;
  const angles = [-2.5, -1.7, -0.8, 0.2, 1.0];
  ctx.fillStyle = '#4B8E42';
  for (const ang of angles) {
    ctx.save();
    ctx.translate(topX, topY);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.ellipse(26, 0, 28, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  // Coconuts
  ctx.fillStyle = '#6E4725';
  ctx.beginPath();
  ctx.arc(topX - 5, topY + 6, 6, 0, Math.PI * 2);
  ctx.arc(topX + 6, topY + 7, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawClouds(ctx: CanvasRenderingContext2D, timeSec: number) {
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 380 + timeSec * 12) % (WORLD_WIDTH + 220)) - 110;
    const cy = 42 + (i % 2) * 20;
    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, Math.PI * 2);
    ctx.arc(cx + 18, cy - 6, 22, 0, Math.PI * 2);
    ctx.arc(cx + 38, cy, 17, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawLandmark(
  ctx: CanvasRenderingContext2D,
  lm: WorldLandmark,
  timeSec: number,
  isHovered: boolean,
  homeLocation: HouseLocation,
  playerName: string
) {
  ctx.save();

  if (isHovered && lm.interactiveAction) {
    ctx.shadowColor = 'rgba(255, 232, 120, 0.9)';
    ctx.shadowBlur = 18;
  }

  switch (lm.kind) {
    case 'taman_desa': {
      // Lush central Alun-Alun grass park with stone edging
      ctx.fillStyle = '#D5CCB4';
      roundRect(ctx, lm.x - lm.width / 2 - 10, lm.y - lm.height / 2 - 10, lm.width + 20, lm.height + 20, 42);
      ctx.fill();
      ctx.fillStyle = '#5B9A42';
      roundRect(ctx, lm.x - lm.width / 2, lm.y - lm.height / 2, lm.width, lm.height, 34);
      ctx.fill();
      // Flower beds
      const corners = [
        [lm.x - 100, lm.y - 50],
        [lm.x + 100, lm.y - 50],
        [lm.x - 100, lm.y + 52],
        [lm.x + 100, lm.y + 52],
      ];
      for (const [fx, fy] of corners) {
        ctx.fillStyle = '#E87352';
        ctx.beginPath();
        ctx.arc(fx, fy, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#F7C948';
        ctx.beginPath();
        ctx.arc(fx + 11, fy + 4, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'tugu_desa': {
      // Stone stepped base + traditional obelisk monument
      ctx.fillStyle = '#B8AEA0';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      roundRect(ctx, lm.x - 42, lm.y + 18, 84, 24, 6);
      ctx.fill();
      ctx.stroke();
      roundRect(ctx, lm.x - 30, lm.y + 2, 60, 18, 5);
      ctx.fill();
      ctx.stroke();
      // Pillar
      ctx.fillStyle = '#EAE2D2';
      ctx.beginPath();
      ctx.moveTo(lm.x - 18, lm.y + 2);
      ctx.lineTo(lm.x - 10, lm.y - 68);
      ctx.lineTo(lm.x + 10, lm.y - 68);
      ctx.lineTo(lm.x + 18, lm.y + 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Golden top flame ornament
      ctx.fillStyle = '#E6A92E';
      ctx.beginPath();
      ctx.arc(lm.x, lm.y - 78, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawSignPlate(ctx, lm.x, lm.y + 58, 'Tugu Desa');
      break;
    }

    case 'masjid_jamik': {
      // Indonesian Traditional Tiered-Roof Mosque (Atap Tumpang 3 tingkat)
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      // Stone veranda floor
      ctx.fillStyle = '#DED6C4';
      roundRect(ctx, lm.x - 102, lm.y + 12, 204, 64, 10);
      ctx.fill();
      ctx.stroke();
      // Main white walls
      ctx.fillStyle = '#FAF6EB';
      roundRect(ctx, lm.x - 84, lm.y - 24, 168, 72, 6);
      ctx.fill();
      ctx.stroke();
      // Arched doorway
      ctx.fillStyle = '#3C6E58';
      ctx.beginPath();
      ctx.arc(lm.x, lm.y + 24, 18, Math.PI, 0);
      ctx.lineTo(lm.x + 18, lm.y + 48);
      ctx.lineTo(lm.x - 18, lm.y + 48);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 3-Tiered Javanese Roof
      ctx.fillStyle = '#2E6B4E';
      // Tier 1
      ctx.beginPath();
      ctx.moveTo(lm.x - 105, lm.y - 20);
      ctx.lineTo(lm.x, lm.y - 62);
      ctx.lineTo(lm.x + 105, lm.y - 20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Tier 2
      ctx.beginPath();
      ctx.moveTo(lm.x - 74, lm.y - 48);
      ctx.lineTo(lm.x, lm.y - 84);
      ctx.lineTo(lm.x + 74, lm.y - 48);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Tier 3 + Mustaka finial
      ctx.beginPath();
      ctx.moveTo(lm.x - 42, lm.y - 74);
      ctx.lineTo(lm.x, lm.y - 104);
      ctx.lineTo(lm.x + 42, lm.y - 74);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#E6B238';
      ctx.beginPath();
      ctx.arc(lm.x, lm.y - 111, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Hanging Bedug drum on right veranda
      ctx.fillStyle = '#8C4D27';
      roundRect(ctx, lm.x + 50, lm.y + 18, 28, 18, 6);
      ctx.fill();
      ctx.stroke();
      drawSignPlate(ctx, lm.x, lm.y + 92, 'Masjid Jamik (Barat)');
      break;
    }

    case 'pohon_beringin': {
      // Giant Indonesian Banyan Tree with hanging aerial roots!
      const sway = Math.sin(timeSec * 1.1 + lm.x * 0.02) * 2.5;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      // Ground shadow
      ctx.fillStyle = 'rgba(35, 48, 24, 0.24)';
      ctx.beginPath();
      ctx.ellipse(lm.x, lm.y + 52, 68, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      // Trunk
      ctx.fillStyle = '#734B2D';
      roundRect(ctx, lm.x - 16, lm.y - 8, 32, 62, 10);
      ctx.fill();
      ctx.stroke();
      // Wooden bench beside trunk
      ctx.fillStyle = '#A67243';
      roundRect(ctx, lm.x - 42, lm.y + 34, 34, 12, 4);
      ctx.fill();
      ctx.stroke();
      // Hanging aerial roots
      ctx.strokeStyle = '#5E3B22';
      ctx.lineWidth = 3;
      for (const rx of [-36, -22, 24, 38]) {
        ctx.beginPath();
        ctx.moveTo(lm.x + rx + sway * 0.5, lm.y - 25);
        ctx.quadraticCurveTo(lm.x + rx + sway, lm.y + 8, lm.x + rx * 0.9, lm.y + 36);
        ctx.stroke();
      }
      // Lush billowing canopy
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      ctx.fillStyle = '#386E34';
      ctx.beginPath();
      ctx.arc(lm.x + sway, lm.y - 36, 46, 0, Math.PI * 2);
      ctx.arc(lm.x - 36 + sway, lm.y - 22, 34, 0, Math.PI * 2);
      ctx.arc(lm.x + 36 + sway, lm.y - 22, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#4E8F43';
      ctx.beginPath();
      ctx.arc(lm.x - 10 + sway, lm.y - 44, 28, 0, Math.PI * 2);
      ctx.arc(lm.x + 18 + sway, lm.y - 38, 24, 0, Math.PI * 2);
      ctx.fill();
      drawSignPlate(ctx, lm.x, lm.y + 72, 'Pohon Beringin');
      break;
    }

    case 'kantor_kades': {
      // Kantor Kepala Desa (North Alun-Alun) - Traditional Joglo Balai Desa
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      // Veranda platform
      ctx.fillStyle = '#D4C3A3';
      roundRect(ctx, lm.x - 115, lm.y + 20, 230, 50, 8);
      ctx.fill();
      ctx.stroke();
      // Building body
      ctx.fillStyle = '#F7EFE0';
      roundRect(ctx, lm.x - 95, lm.y - 24, 190, 62, 6);
      ctx.fill();
      ctx.stroke();
      // Wooden Pillars
      ctx.fillStyle = '#7D4E2D';
      for (const px of [-78, -32, 32, 78]) {
        ctx.fillRect(lm.x + px - 4, lm.y - 16, 8, 58);
      }
      // Joglo Roof
      ctx.fillStyle = '#A84B32';
      ctx.beginPath();
      ctx.moveTo(lm.x - 118, lm.y - 18);
      ctx.lineTo(lm.x - 44, lm.y - 52);
      ctx.lineTo(lm.x + 44, lm.y - 52);
      ctx.lineTo(lm.x + 118, lm.y - 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#8F3C26';
      ctx.beginPath();
      ctx.moveTo(lm.x - 46, lm.y - 52);
      ctx.lineTo(lm.x, lm.y - 84);
      ctx.lineTo(lm.x + 46, lm.y - 52);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Red & White Flagpole
      ctx.beginPath();
      ctx.moveTo(lm.x + 106, lm.y + 38);
      ctx.lineTo(lm.x + 106, lm.y - 68);
      ctx.stroke();
      const wave = Math.sin(timeSec * 3.5) * 3;
      ctx.fillStyle = '#D93829';
      ctx.fillRect(lm.x + 106, lm.y - 66, 30, 10 + wave * 0.2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(lm.x + 106, lm.y - 56, 30, 10 - wave * 0.2);
      ctx.strokeRect(lm.x + 106, lm.y - 66, 30, 20);
      drawSignPlate(ctx, lm.x, lm.y + 84, 'Kantor Kepala Desa');
      break;
    }

    case 'pasar_rakyat': {
      // Pasar Rakyat Desa (East Alun-Alun)
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      ctx.fillStyle = '#C9B38C';
      roundRect(ctx, lm.x - 114, lm.y + 18, 228, 60, 10);
      ctx.fill();
      ctx.stroke();
      // Twin Market Stalls
      const stalls = [
        { sx: lm.x - 58, roof: '#C84B31' },
        { sx: lm.x + 58, roof: '#2E7D8B' },
      ];
      for (const st of stalls) {
        ctx.fillStyle = '#B57F4C';
        roundRect(ctx, st.sx - 46, lm.y - 6, 92, 48, 6);
        ctx.fill();
        ctx.stroke();
        // Striped Awning
        ctx.fillStyle = st.roof;
        ctx.beginPath();
        ctx.moveTo(st.sx - 54, lm.y - 6);
        ctx.lineTo(st.sx - 42, lm.y - 44);
        ctx.lineTo(st.sx + 42, lm.y - 44);
        ctx.lineTo(st.sx + 54, lm.y - 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Baskets of goods
        ctx.fillStyle = '#E6B238';
        ctx.beginPath();
        ctx.arc(st.sx - 20, lm.y + 22, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#6AA84F';
        ctx.beginPath();
        ctx.arc(st.sx + 6, lm.y + 22, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#D9534F';
        ctx.beginPath();
        ctx.arc(st.sx + 28, lm.y + 22, 9, 0, Math.PI * 2);
        ctx.fill();
      }
      drawSignPlate(ctx, lm.x, lm.y + 92, 'Pasar Rakyat (Timur)');
      break;
    }

    case 'warung': {
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      // Bamboo counter
      ctx.fillStyle = '#B8844F';
      roundRect(ctx, lm.x - 54, lm.y - 8, 108, 52, 8);
      ctx.fill();
      ctx.stroke();
      // Colorful roof awning
      const awningColor =
        lm.warungId === 'warung_kopi'
          ? '#9E472A'
          : lm.warungId === 'warung_nasi'
            ? '#3B7A57'
            : lm.warungId === 'warung_dawet'
              ? '#2B7A8C'
              : '#B87E2A';
      ctx.fillStyle = awningColor;
      ctx.beginPath();
      ctx.moveTo(lm.x - 62, lm.y - 8);
      ctx.lineTo(lm.x - 48, lm.y - 38);
      ctx.lineTo(lm.x + 48, lm.y - 38);
      ctx.lineTo(lm.x + 62, lm.y - 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Display snacks/jars
      ctx.fillStyle = '#F7DF9C';
      ctx.beginPath();
      ctx.arc(lm.x - 24, lm.y + 12, 8, 0, Math.PI * 2);
      ctx.arc(lm.x + 2, lm.y + 12, 8, 0, Math.PI * 2);
      ctx.arc(lm.x + 26, lm.y + 12, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawSignPlate(ctx, lm.x, lm.y + 58, lm.name.split(' ').slice(0, 2).join(' '));
      break;
    }

    case 'sawah_barat': {
      ctx.strokeStyle = '#6A8A30';
      ctx.lineWidth = 3;
      ctx.fillStyle = '#B5C954';
      roundRect(ctx, lm.x - 70, lm.y - 45, 140, 90, 12);
      ctx.fill();
      ctx.stroke();
      for (let r = -22; r <= 22; r += 22) {
        ctx.beginPath();
        ctx.moveTo(lm.x - 58, lm.y + r);
        ctx.lineTo(lm.x + 58, lm.y + r);
        ctx.stroke();
      }
      drawSignPlate(ctx, lm.x, lm.y + 62, 'Sawah Barat');
      break;
    }

    case 'rumah_pemain': {
      const isPlayersHome =
        (lm.zone === 'bukit' && homeLocation === 'bukit') ||
        (lm.zone === 'dataran_rendah' && homeLocation === 'dataran_rendah') ||
        (lm.zone === 'pantai' && homeLocation === 'pantai');

      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      // Stilts for pantai
      if (lm.zone === 'pantai') {
        ctx.fillStyle = '#6E4725';
        ctx.fillRect(lm.x - 75, lm.y + 24, 12, 34);
        ctx.fillRect(lm.x + 63, lm.y + 24, 12, 34);
      }
      // Wooden wall
      ctx.fillStyle = isPlayersHome ? '#D99E62' : '#C89B6E';
      roundRect(ctx, lm.x - 86, lm.y - 24, 172, 66, 8);
      ctx.fill();
      ctx.stroke();
      // Door & windows
      ctx.fillStyle = '#6B4226';
      roundRect(ctx, lm.x - 16, lm.y + 4, 32, 38, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F7E7B4';
      roundRect(ctx, lm.x - 62, lm.y - 6, 26, 22, 4);
      ctx.fill();
      ctx.stroke();
      roundRect(ctx, lm.x + 36, lm.y - 6, 26, 22, 4);
      ctx.fill();
      ctx.stroke();
      // Traditional pitched roof
      ctx.fillStyle = lm.zone === 'pantai' ? '#7E5734' : '#A64632';
      ctx.beginPath();
      ctx.moveTo(lm.x - 106, lm.y - 22);
      ctx.lineTo(lm.x, lm.y - 78);
      ctx.lineTo(lm.x + 106, lm.y - 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      const label = isPlayersHome ? `Rumah ${playerName}` : lm.name;
      drawSignPlate(ctx, lm.x, lm.y + 70, label, isPlayersHome ? '#4E7A46' : undefined);
      break;
    }

    case 'perahu_nelayan': {
      const bob = Math.sin(timeSec * 2.1) * 4;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      // Traditional wooden outrigger sailboat (zero motor!)
      ctx.fillStyle = '#A66A38';
      ctx.beginPath();
      ctx.moveTo(lm.x - 62, lm.y + bob);
      ctx.quadraticCurveTo(lm.x, lm.y + 28 + bob, lm.x + 62, lm.y + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Sail mast & white triangular sail
      ctx.beginPath();
      ctx.moveTo(lm.x - 6, lm.y + bob);
      ctx.lineTo(lm.x - 6, lm.y - 74 + bob);
      ctx.stroke();
      ctx.fillStyle = '#FFF9E8';
      ctx.beginPath();
      ctx.moveTo(lm.x - 4, lm.y - 70 + bob);
      ctx.lineTo(lm.x + 42, lm.y - 12 + bob);
      ctx.lineTo(lm.x - 4, lm.y - 8 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawSignPlate(ctx, lm.x, lm.y + 42, 'Perahu Layar');
      break;
    }

    case 'portal': {
      // Wooden village signpost on dirt road
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.5;
      ctx.fillStyle = '#8F5B30';
      roundRect(ctx, lm.x - 4, lm.y - 16, 8, 34, 3);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isHovered ? '#FFF2BD' : '#E7C98E';
      roundRect(ctx, lm.x - 86, lm.y - 36, 172, 32, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#2B2118';
      ctx.font = 'bold 12px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(lm.name, lm.x, lm.y - 20);
      break;
    }
  }

  ctx.restore();
}

function drawBackyardPlot(
  ctx: CanvasRenderingContext2D,
  plot: BackyardPlot,
  timeSec: number,
  isHovered: boolean
) {
  ctx.save();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.8;

  if (isHovered) {
    ctx.strokeStyle = 'rgba(255, 224, 102, 0.95)';
    ctx.lineWidth = 6;
    roundRect(ctx, plot.x - 88, plot.y - 52, 176, 104, 16);
    ctx.stroke();
  }

  if (plot.category === 'crop') {
    const isSawah = plot.itemId === 'padi' || plot.itemId === 'jagung';
    ctx.fillStyle = isSawah ? '#6F8F3D' : '#855836';
    roundRect(ctx, plot.x - 68, plot.y - 38, 136, 76, 14);
    ctx.fill();
    ctx.stroke();

    // Inner furrow or water
    ctx.fillStyle = isSawah ? '#8AA648' : '#6B4426';
    roundRect(ctx, plot.x - 56, plot.y - 26, 112, 52, 9);
    ctx.fill();

    if (plot.itemId) {
      const cat = PRODUCE_CATALOG[plot.itemId as keyof typeof PRODUCE_CATALOG];
      const sway = Math.sin(timeSec * 2.2 + plot.x) * 2;
      // Draw 3 plants in the plot
      for (const ox of [-30, 0, 30]) {
        const px = plot.x + ox;
        const py = plot.y + 8;
        const h = plot.stage === 1 ? 14 : plot.stage === 2 ? 26 : 36;
        // Stem/bush
        ctx.fillStyle = '#4B8E42';
        ctx.beginPath();
        ctx.ellipse(px + sway * 0.4, py - h * 0.45, 11 + plot.stage * 3, h * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Fruit/Grain when stage >= 2
        if (plot.stage >= 2 && cat) {
          ctx.fillStyle = cat.color;
          ctx.beginPath();
          ctx.arc(px - 4 + sway * 0.5, py - h * 0.6, plot.stage === 3 ? 6.5 : 4, 0, Math.PI * 2);
          ctx.arc(px + 6 + sway * 0.5, py - h * 0.45, plot.stage === 3 ? 6.5 : 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      drawPlotBadge(ctx, plot.x, plot.y + 52, cat?.shortName ?? plot.itemId, plot.stage);
    } else {
      drawPlotBadge(ctx, plot.x, plot.y + 52, 'Tanam Kebun / Sawah', 0);
    }
  } else if (plot.category === 'livestock') {
    // Wooden Fenced Pen
    ctx.fillStyle = '#97BA5E';
    roundRect(ctx, plot.x - 86, plot.y - 48, 172, 96, 14);
    ctx.fill();
    ctx.strokeStyle = '#734B2D';
    ctx.lineWidth = 4;
    roundRect(ctx, plot.x - 86, plot.y - 48, 172, 96, 14);
    ctx.stroke();

    if (plot.itemId) {
      const bob = Math.abs(Math.sin(timeSec * 3 + plot.x)) * 3;
      drawLivestockAnimal(ctx, plot.x - 24, plot.y - bob, plot.itemId, plot.stage);
      drawLivestockAnimal(ctx, plot.x + 28, plot.y + 8 - bob * 0.7, plot.itemId, plot.stage);
      const label =
        plot.itemId === 'ayam'
          ? 'Ternak Ayam'
          : plot.itemId === 'kambing'
            ? 'Ternak Kambing'
            : 'Ternak Sapi';
      drawPlotBadge(ctx, plot.x, plot.y + 62, label, plot.stage);
    } else {
      drawPlotBadge(ctx, plot.x, plot.y + 62, 'Bangun Kandang Ternak', 0);
    }
  } else {
    // Coastal Aquaculture Pond (Tambak / Kolam)
    ctx.fillStyle = '#7D5B3A';
    roundRect(ctx, plot.x - 92, plot.y - 48, 184, 96, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = plot.itemId === 'lele' ? '#36757D' : '#4BA4B5';
    roundRect(ctx, plot.x - 80, plot.y - 36, 160, 72, 12);
    ctx.fill();

    // Water ripples
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 2;
    const rip = (Math.sin(timeSec * 2.4 + plot.x) + 1) * 4;
    ctx.beginPath();
    ctx.ellipse(plot.x - 25, plot.y - 6, 14 + rip, 6 + rip * 0.4, 0, 0, Math.PI * 2);
    ctx.stroke();

    if (plot.itemId) {
      const cat = PRODUCE_CATALOG[plot.itemId as keyof typeof PRODUCE_CATALOG];
      for (const offset of [-32, 26]) {
        const swimX = plot.x + offset + Math.sin(timeSec * 2 + offset) * 14;
        const swimY = plot.y + (offset > 0 ? 10 : -8);
        ctx.fillStyle = cat?.color ?? '#E67252';
        ctx.beginPath();
        ctx.ellipse(swimX, swimY, 9 + plot.stage * 2, 5 + plot.stage, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      const label =
        plot.itemId === 'udang'
          ? 'Tambak Udang'
          : plot.itemId === 'lele'
            ? 'Kolam Lele'
            : plot.itemId === 'nila'
              ? 'Kolam Nila'
              : 'Kolam Gurame';
      drawPlotBadge(ctx, plot.x, plot.y + 62, label, plot.stage);
    } else {
      drawPlotBadge(ctx, plot.x, plot.y + 62, 'Isi Bibit Ikan / Udang', 0);
    }
  }

  ctx.restore();
}

function drawLivestockAnimal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  animalId: string,
  stage: number
) {
  ctx.save();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.5;
  const s = stage === 1 ? 0.78 : stage === 2 ? 0.92 : 1.05;
  ctx.translate(x, y);
  ctx.scale(s, s);

  if (animalId === 'ayam') {
    ctx.fillStyle = '#F2AA3A';
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Red comb
    ctx.fillStyle = '#D93B2B';
    ctx.beginPath();
    ctx.arc(4, -12, 4, 0, Math.PI * 2);
    ctx.fill();
    // Beak
    ctx.fillStyle = '#F7D046';
    ctx.beginPath();
    ctx.moveTo(11, -3);
    ctx.lineTo(18, 0);
    ctx.lineTo(11, 3);
    ctx.closePath();
    ctx.fill();
  } else if (animalId === 'kambing') {
    ctx.fillStyle = '#E5D2B5';
    roundRect(ctx, -18, -12, 34, 22, 9);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(16, -8, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Little horns
    ctx.strokeStyle = '#5C442E';
    ctx.beginPath();
    ctx.moveTo(14, -17);
    ctx.lineTo(11, -24);
    ctx.moveTo(19, -17);
    ctx.lineTo(22, -24);
    ctx.stroke();
  } else {
    // Sapi
    ctx.fillStyle = '#FAF6EE';
    roundRect(ctx, -24, -16, 46, 30, 11);
    ctx.fill();
    ctx.stroke();
    // Cow spots
    ctx.fillStyle = '#3B2E1E';
    ctx.beginPath();
    ctx.arc(-6, -4, 7, 0, Math.PI * 2);
    ctx.arc(8, 3, 5, 0, Math.PI * 2);
    ctx.fill();
    // Head
    ctx.fillStyle = '#FAF6EE';
    ctx.beginPath();
    ctx.arc(22, -10, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

function drawPlotBadge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  label: string,
  stage: number
) {
  ctx.save();
  const text = stage >= 3 ? `${label} · PANEN!` : stage > 0 ? `${label} · Rawat` : label;
  ctx.font = 'bold 11.5px "Plus Jakarta Sans", sans-serif';
  const w = Math.max(96, ctx.measureText(text).width + 20);
  ctx.fillStyle = stage >= 3 ? '#F4C430' : '#FFFDF6';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2;
  roundRect(ctx, x - w / 2, y - 11, w, 22, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#2B2118';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
  ctx.restore();
}

function drawSignPlate(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  bgHex = '#FFFDF6'
) {
  ctx.save();
  ctx.font = 'bold 12px "Plus Jakarta Sans", sans-serif';
  const w = ctx.measureText(text).width + 22;
  ctx.fillStyle = bgHex;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2;
  roundRect(ctx, x - w / 2, y - 12, w, 24, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = bgHex === '#FFFDF6' ? '#2B2118' : '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
  ctx.restore();
}

function drawNpc(
  ctx: CanvasRenderingContext2D,
  npc: NpcEntity,
  timeSec: number,
  isHovered: boolean,
  showMorningAlert?: boolean
) {
  ctx.save();
  if (isHovered) {
    ctx.strokeStyle = 'rgba(255, 224, 102, 0.95)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(npc.x, npc.y + 32, 28, 11, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  const idleBob = Math.sin(timeSec * 2.5 + npc.patrolPhase) * 2;
  ctx.translate(npc.x, npc.y + idleBob);

  // Shadow
  ctx.fillStyle = 'rgba(35, 25, 15, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 32 - idleBob, npc.isKepalaDesa ? 24 : 18, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.8;

  if (npc.isKepalaDesa) {
    // PAK KEPALA DESA: Agak Gemuk, Kumis Tebal, Baju Safari, Peci Hitam!
    // Legs
    ctx.fillStyle = '#4A4338'; // Safari trousers
    roundRect(ctx, -14, 10, 11, 20, 5);
    ctx.fill();
    ctx.stroke();
    roundRect(ctx, 3, 10, 11, 20, 5);
    ctx.fill();
    ctx.stroke();

    // Arms
    ctx.fillStyle = npc.outfitColor;
    roundRect(ctx, -31, -16, 11, 24, 5);
    ctx.fill();
    ctx.stroke();
    roundRect(ctx, 20, -16, 11, 24, 5);
    ctx.fill();
    ctx.stroke();

    // Stocky/Chubby Torso (Baju Safari)
    ctx.fillStyle = npc.outfitColor;
    roundRect(ctx, -24, -20, 48, 36, 16);
    ctx.fill();
    ctx.stroke();

    // Safari chest pockets & center button placket
    ctx.fillStyle = '#8F7E54';
    ctx.lineWidth = 2;
    roundRect(ctx, -17, -9, 11, 10, 2);
    ctx.fill();
    ctx.stroke();
    roundRect(ctx, 6, -9, 11, 10, 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(0, 14);
    ctx.stroke();

    // Chubby round head
    ctx.lineWidth = 2.8;
    ctx.fillStyle = npc.skinColor;
    ctx.beginPath();
    ctx.arc(0, -34, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eyes
    ctx.fillStyle = '#231810';
    ctx.beginPath();
    ctx.arc(-7, -36, 2.8, 0, Math.PI * 2);
    ctx.arc(7, -36, 2.8, 0, Math.PI * 2);
    ctx.fill();

    // KUMIS TEBAL (Thick bushy mustache!)
    ctx.fillStyle = '#231810';
    ctx.beginPath();
    ctx.moveTo(-13, -27);
    ctx.quadraticCurveTo(-6, -33, 0, -28);
    ctx.quadraticCurveTo(6, -33, 13, -27);
    ctx.quadraticCurveTo(7, -21, 0, -24);
    ctx.quadraticCurveTo(-7, -21, -13, -27);
    ctx.closePath();
    ctx.fill();

    // Warm smile under mustache
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -24, 5, 0.2, Math.PI - 0.2);
    ctx.stroke();

    // PECI HITAM (Black Indonesian velvet cap)
    ctx.fillStyle = '#1E2022';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-17, -45);
    ctx.lineTo(-14, -60);
    ctx.quadraticCurveTo(0, -64, 14, -60);
    ctx.lineTo(17, -45);
    ctx.quadraticCurveTo(0, -49, -17, -45);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // Standard villager NPC
    ctx.fillStyle = '#4A3B31';
    roundRect(ctx, -11, 8, 9, 20, 4);
    ctx.fill();
    ctx.stroke();
    roundRect(ctx, 2, 8, 9, 20, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = npc.outfitColor;
    roundRect(ctx, -17, -18, 34, 30, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = npc.skinColor;
    ctx.beginPath();
    ctx.arc(0, -32, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#231810';
    ctx.beginPath();
    ctx.arc(-5.5, -34, 2.4, 0, Math.PI * 2);
    ctx.arc(5.5, -34, 2.4, 0, Math.PI * 2);
    ctx.fill();

    if (npc.hatType === 'caping') {
      ctx.fillStyle = '#D8B36A';
      ctx.beginPath();
      ctx.moveTo(-26, -42);
      ctx.lineTo(0, -60);
      ctx.lineTo(26, -42);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (npc.hatType === 'kerudung') {
      ctx.fillStyle = npc.outfitColor;
      ctx.beginPath();
      ctx.arc(0, -36, 17, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
    } else if (npc.hatType === 'udeng') {
      ctx.fillStyle = '#7D4E2D';
      roundRect(ctx, -16, -48, 32, 10, 4);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Morning Info Notification Bubble for Pak Kepala Desa
  if (showMorningAlert) {
    const bounce = Math.sin(timeSec * 5) * 3;
    ctx.fillStyle = '#F4C430';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.5;
    roundRect(ctx, -46, -94 + bounce, 92, 24, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2B2118';
    ctx.font = 'bold 11px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Info Pagi!', 0, -82 + bounce);
  } else if (npc.speechText && npc.speechTimer > 0) {
    ctx.fillStyle = '#FFFDF6';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
    const w = Math.min(220, ctx.measureText(npc.speechText).width + 20);
    roundRect(ctx, -w / 2, -88, w, 24, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2B2118';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(npc.speechText, 0, -76);
  }

  // Name tag
  ctx.font = 'bold 11px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = 'rgba(43, 33, 24, 0.85)';
  ctx.textAlign = 'center';
  ctx.fillText(npc.name, 0, 44 - idleBob);

  ctx.restore();
}

function drawPlayer(
  ctx: CanvasRenderingContext2D,
  player: PlayerEntity,
  appearance: CharacterAppearance,
  timeSec: number
) {
  ctx.save();
  const skinHex = SKIN_TONES.find((s) => s.id === appearance.skinTone)?.hex ?? '#C68B59';

  // Ground shadow stays on ground even while lifted/dragged!
  ctx.fillStyle = 'rgba(30, 22, 12, 0.25)';
  const shadowScale = player.isDragging ? 0.8 : 1;
  ctx.beginPath();
  ctx.ellipse(player.x, player.y + 32, 20 * shadowScale, 7 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  const walkBob = player.targetX !== null && !player.isDragging ? Math.abs(Math.sin(player.walkCycle)) * 5 : 0;
  const dangleAngle = player.isDragging ? Math.sin(timeSec * 12) * 0.24 : 0;

  ctx.translate(player.x, player.y - player.dragOffsetY - walkBob);
  ctx.scale(player.squashX, player.squashY);

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.8;

  // Legs with walk swing or Toca-style dangle
  const legSwing = player.isDragging
    ? dangleAngle * 20
    : player.targetX !== null
      ? Math.sin(player.walkCycle) * 6
      : 0;

  ctx.fillStyle = skinHex;
  roundRect(ctx, -12, 10 + legSwing * 0.4, 9, 20, 4);
  ctx.fill();
  ctx.stroke();
  roundRect(ctx, 3, 10 - legSwing * 0.4, 9, 20, 4);
  ctx.fill();
  ctx.stroke();

  // Footwear
  if (appearance.footwear !== 'nyeker') {
    ctx.fillStyle = appearance.footwear === 'bakiak_kayu' ? '#9E5E32' : '#2E7D8B';
    roundRect(ctx, -14, 26 + legSwing * 0.4, 13, 6, 3);
    ctx.fill();
    ctx.stroke();
    roundRect(ctx, 1, 26 - legSwing * 0.4, 13, 6, 3);
    ctx.fill();
    ctx.stroke();
  }

  // Arms
  ctx.save();
  ctx.translate(-19, -14);
  ctx.rotate(player.isDragging ? -0.5 + dangleAngle : 0.15);
  ctx.fillStyle = appearance.outfitColor;
  roundRect(ctx, -5, 0, 10, 22, 5);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(19, -14);
  ctx.rotate(player.isDragging ? 0.5 - dangleAngle : -0.15);
  ctx.fillStyle = appearance.outfitColor;
  roundRect(ctx, -5, 0, 10, 22, 5);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Torso
  ctx.fillStyle = appearance.outfitColor;
  roundRect(ctx, -18, -19, 36, 32, 13);
  ctx.fill();
  ctx.stroke();

  // Held Item in hand!
  if (player.heldItem) {
    const item = PRODUCE_CATALOG[player.heldItem];
    if (item) {
      ctx.fillStyle = item.color;
      ctx.beginPath();
      ctx.arc(player.facing === 'right' ? 24 : -24, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Head
  if (appearance.headwear === 'kerudung_desa') {
    ctx.fillStyle = appearance.outfitColor;
    ctx.beginPath();
    ctx.arc(0, -34, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = skinHex;
  ctx.beginPath();
  ctx.arc(0, -34, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Eyes
  const lookShift = player.facing === 'right' ? 2 : -2;
  ctx.fillStyle = '#231810';
  ctx.beginPath();
  ctx.arc(-6 + lookShift, -35, 2.7, 0, Math.PI * 2);
  ctx.arc(6 + lookShift, -35, 2.7, 0, Math.PI * 2);
  ctx.fill();

  // Smile
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(lookShift, -29, 5, 0.15, Math.PI - 0.15);
  ctx.stroke();

  // Headwear
  ctx.lineWidth = 2.6;
  if (appearance.headwear === 'caping') {
    ctx.fillStyle = '#D8B36A';
    ctx.beginPath();
    ctx.moveTo(-28, -44);
    ctx.lineTo(0, -64);
    ctx.lineTo(28, -44);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (appearance.headwear === 'peci_santai') {
    ctx.fillStyle = '#232528';
    roundRect(ctx, -15, -56, 30, 14, 4);
    ctx.fill();
    ctx.stroke();
  } else if (appearance.headwear === 'udeng_jawa') {
    ctx.fillStyle = '#7D4E2D';
    roundRect(ctx, -18, -50, 36, 10, 4);
    ctx.fill();
    ctx.stroke();
  } else if (appearance.headwear === 'sanggul_konde') {
    ctx.fillStyle = '#2B2118';
    ctx.beginPath();
    ctx.arc(0, -54, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (appearance.headwear !== 'kerudung_desa') {
    ctx.fillStyle = appearance.hairColor;
    ctx.beginPath();
    ctx.arc(0, -40, 17, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
  }

  // Emote bubble
  if (player.emote && player.emoteTimer > 0) {
    ctx.fillStyle = '#FFFDF6';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.font = 'bold 11.5px "Plus Jakarta Sans", sans-serif';
    const w = ctx.measureText(player.emote).width + 20;
    roundRect(ctx, -w / 2, -92, w, 24, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2B2118';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(player.emote, 0, -80);
  }

  ctx.restore();
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}
