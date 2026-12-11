import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CharacterCreator } from './components/CharacterCreator';
import { HouseSelector } from './components/HouseSelector';
import { InteractionModals, PauseModal } from './components/InteractionModals';
import { TitleScreen } from './components/TitleScreen';
import { VillageHUD } from './components/VillageHUD';
import { soundEngine } from './game/audio';
import { ParticleDot, renderVillageFrame } from './game/renderer';
import {
  advanceToNewMorning,
  buyWarungItem,
  clampPlayerPosition,
  createInitialGameState,
  generateMorningBriefing,
  getZoneTransitionTarget,
  plantOrBuildOnPlot,
  sellInventoryItem,
  stepPlayerMovement,
  tendPlot,
} from './game/simulation';
import {
  BackyardPlot,
  CharacterAppearance,
  GamePhase,
  GameState,
  HouseLocation,
  NpcEntity,
  ProduceId,
  WorldLandmark,
  ZoneId,
} from './game/types';
import {
  createInitialNpcs,
  DEFAULT_CHARACTER,
  LANDMARKS,
  PRODUCE_CATALOG,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from './game/villageData';

const SAVE_KEY = 'desa_berkarya_save_v1';

interface SavedPayload {
  day: number;
  coins: number;
  currentZone: ZoneId;
  homeLocation: HouseLocation;
  character: CharacterAppearance;
  plots: BackyardPlot[];
  inventory: Partial<Record<ProduceId, number>>;
  hasReadMorningInfoToday: boolean;
  totalHarvested: number;
}

function loadSavedState(): SavedPayload | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedPayload;
    if (!parsed || !parsed.character || !parsed.plots) return null;
    return parsed;
  } catch {
    return null;
  }
}

export default function App() {
  const saved = loadSavedState();
  const isAutostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const initialGameState = (): GameState => {
    const base = createInitialGameState(
      saved?.character ?? DEFAULT_CHARACTER,
      saved?.homeLocation ?? 'bukit'
    );
    if (saved) {
      base.day = saved.day ?? 1;
      base.coins = saved.coins ?? 120;
      base.currentZone = saved.currentZone ?? 'alun_alun';
      base.plots = saved.plots;
      base.inventory = saved.inventory ?? {};
      base.hasReadMorningInfoToday = Boolean(saved.hasReadMorningInfoToday);
      base.totalHarvested = saved.totalHarvested ?? 0;
      base.morningBriefing = generateMorningBriefing(
        base.day,
        base.homeLocation,
        base.character.name
      );
    }
    if (isAutostart) {
      base.phase = 'playing';
    }
    return base;
  };

  const [gameState, setGameState] = useState<GameState>(initialGameState);
  const stateRef = useRef<GameState>(gameState);
  const npcsRef = useRef<NpcEntity[]>(createInitialNpcs());
  const particlesRef = useRef<ParticleDot[]>([]);
  const keysHeldRef = useRef<Set<string>>(new Set());
  const hoverTargetRef = useRef<string | null>(null);
  const cameraRef = useRef<{ x: number; y: number; scale: number }>({
    x: 0,
    y: 0,
    scale: 1,
  });
  const dragPointerIdRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Sync ref & body data-state + persist to localStorage
  useEffect(() => {
    stateRef.current = gameState;
    document.body.dataset.state = gameState.phase;
    soundEngine.muted = gameState.soundMuted;

    if (gameState.phase === 'playing' || gameState.phase === 'paused') {
      const payload: SavedPayload = {
        day: gameState.day,
        coins: gameState.coins,
        currentZone: gameState.currentZone,
        homeLocation: gameState.homeLocation,
        character: gameState.character,
        plots: gameState.plots,
        inventory: gameState.inventory,
        hasReadMorningInfoToday: gameState.hasReadMorningInfoToday,
        totalHarvested: gameState.totalHarvested,
      };
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
      } catch {
        // Ignore storage quota issues
      }
    }
  }, [gameState]);

  const spawnParticles = useCallback((x: number, y: number, color: string, count = 10) => {
    const pool = particlesRef.current;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const spd = 35 + Math.random() * 75;
      pool.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 20,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
        color,
        size: 3 + Math.random() * 3.5,
      });
    }
    if (pool.length > 140) {
      pool.splice(0, pool.length - 140);
    }
  }, []);

  const updateState = useCallback((updater: (prev: GameState) => GameState) => {
    setGameState((prev) => {
      const next = updater(prev);
      stateRef.current = next;
      return next;
    });
  }, []);

  const travelToZone = useCallback(
    (targetZone: ZoneId) => {
      soundEngine.playTap();
      updateState((prev) => {
        const dest = getZoneTransitionTarget(prev.currentZone, targetZone);
        return {
          ...prev,
          currentZone: targetZone,
          activeModal: null,
          player: {
            ...prev.player,
            x: dest.x,
            y: dest.y,
            targetX: null,
            targetY: null,
            squashX: 0.88,
            squashY: 1.14,
          },
        };
      });
    },
    [updateState]
  );

  // Trigger interactive landmark, NPC, or backyard plot
  const interactWithWorldPoint = useCallback(
    (wx: number, wy: number): boolean => {
      const s = stateRef.current;
      if (s.phase !== 'playing' || s.activeModal) return false;

      // 1. Check NPCs in current zone
      const npcs = npcsRef.current.filter((n) => n.zone === s.currentZone);
      for (const npc of npcs) {
        if (Math.hypot(wx - npc.x, wy - (npc.y - 20)) < 46) {
          if (npc.isKepalaDesa) {
            soundEngine.playMorningChime();
            updateState((prev) => ({
              ...prev,
              activeModal: { type: 'kades_info' },
            }));
          } else {
            soundEngine.playTap();
            npc.speechText = `Halo ${s.character.name}! Desa kita damai tanpa kendaraan.`;
            npc.speechTimer = 3.2;
            spawnParticles(npc.x, npc.y - 35, '#F4C430', 6);
          }
          return true;
        }
      }

      // 2. Check Backyard Plots in current zone
      const plots = s.plots.filter((p) => p.zone === s.currentZone);
      for (const plot of plots) {
        if (Math.abs(wx - plot.x) < 84 && Math.abs(wy - plot.y) < 55) {
          if (!plot.itemId || plot.stage === 0) {
            soundEngine.playTap();
            updateState((prev) => ({
              ...prev,
              activeModal: { type: 'plot_picker', plotId: plot.id },
              player: { ...prev.player, targetX: plot.x, targetY: plot.y + 42 },
            }));
          } else {
            const res = tendPlot(s.plots, plot.id);
            if (res.action === 'harvested' && res.harvestedProduce) {
              soundEngine.playHarvest();
              spawnParticles(plot.x, plot.y - 10, '#F4C430', 16);
              const prod = res.harvestedProduce;
              const prodName = PRODUCE_CATALOG[prod]?.name ?? prod;
              updateState((prev) => ({
                ...prev,
                plots: res.plots,
                totalHarvested: prev.totalHarvested + 1,
                inventory: {
                  ...prev.inventory,
                  [prod]: (prev.inventory[prod] ?? 0) + 1,
                },
                player: {
                  ...prev.player,
                  heldItem: prod,
                  emote: `Panen ${prodName.split(' ')[0]}!`,
                  emoteTimer: 2.4,
                  squashX: 1.18,
                  squashY: 0.85,
                },
              }));
            } else if (res.action === 'watered_or_fed') {
              soundEngine.playPickup();
              spawnParticles(plot.x, plot.y - 8, '#66C7E8', 10);
              updateState((prev) => ({
                ...prev,
                plots: res.plots,
                player: {
                  ...prev.player,
                  emote: plot.category === 'crop' ? 'Disiram!' : 'Diberi Pakan!',
                  emoteTimer: 1.8,
                },
              }));
            }
          }
          return true;
        }
      }

      // 3. Check Interactive Landmarks
      const zoneLandmarks = LANDMARKS.filter(
        (l) => l.zone === s.currentZone && l.interactiveAction
      );
      for (const lm of zoneLandmarks) {
        if (
          Math.abs(wx - lm.x) < lm.width * 0.55 &&
          Math.abs(wy - lm.y) < lm.height * 0.58
        ) {
          if (lm.interactiveAction === 'portal' && lm.targetZone) {
            travelToZone(lm.targetZone);
            return true;
          }
          if (lm.interactiveAction === 'kades_info') {
            soundEngine.playMorningChime();
            updateState((prev) => ({ ...prev, activeModal: { type: 'kades_info' } }));
            return true;
          }
          if (lm.interactiveAction === 'pasar') {
            soundEngine.playCoin();
            updateState((prev) => ({ ...prev, activeModal: { type: 'pasar' } }));
            return true;
          }
          if (lm.interactiveAction === 'warung') {
            soundEngine.playTap();
            updateState((prev) => ({
              ...prev,
              activeModal: {
                type: 'warung',
                warungId: lm.warungId ?? 'warung_kopi',
                title: lm.name,
              },
            }));
            return true;
          }
          if (lm.interactiveAction === 'bedug') {
            soundEngine.playBedug();
            spawnParticles(lm.x + 60, lm.y + 20, '#F7DF9C', 12);
            updateState((prev) => ({
              ...prev,
              player: {
                ...prev.player,
                emote: 'Dug! Dug! Ademnya Masjid Jamik',
                emoteTimer: 2.4,
              },
            }));
            return true;
          }
          if (lm.interactiveAction === 'sit_beringin') {
            soundEngine.playTap();
            spawnParticles(lm.x, lm.y, '#7AC75C', 10);
            updateState((prev) => ({
              ...prev,
              player: {
                ...prev.player,
                targetX: lm.x - 24,
                targetY: lm.y + 42,
                emote: 'Teduh di bawah Pohon Beringin',
                emoteTimer: 2.4,
              },
            }));
            return true;
          }
        }
      }

      return false;
    },
    [spawnParticles, travelToZone, updateState]
  );

  // Screen to world coordinate projection backed by live camera & getBoundingClientRect
  const screenToWorld = useCallback((clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 700, y: 450 };
    const rect = canvas.getBoundingClientRect();
    const { x: camX, y: camY, scale } = cameraRef.current;
    const wx = (clientX - rect.left) / scale + camX;
    const wy = (clientY - rect.top) / scale + camY;
    return { x: wx, y: wy };
  }, []);

  // Main 60Hz Canvas Simulation & Render Loop (mounted canvas never unmounts; loop pauses during DOM overlays)
  useEffect(() => {
    if (gameState.phase !== 'title' && gameState.phase !== 'playing') {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let active = true;

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    let timerId = 0;

    const frame = (now: number) => {
      if (!active) return;
      const drawStart = performance.now();
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(rawDt, 0.05);
      const timeSec = now / 1000;

      const s = stateRef.current;

      // Update NPC ambient idle patrol
      for (const npc of npcsRef.current) {
        if (npc.zone === s.currentZone) {
          npc.patrolPhase += dt * 0.85;
          npc.x = npc.homeX + Math.sin(npc.patrolPhase) * npc.patrolRadius;
          if (npc.speechTimer > 0) {
            npc.speechTimer = Math.max(0, npc.speechTimer - dt);
            if (npc.speechTimer === 0) npc.speechText = null;
          }
        }
      }

      // Update particles
      const parts = particlesRef.current;
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 90 * dt;
        p.life -= dt;
        if (p.life <= 0) {
          parts.splice(i, 1);
        }
      }

      // Update player movement only when actively playing & no modal blocking
      if (s.phase === 'playing' && !s.activeModal) {
        const res = stepPlayerMovement(s.player, s.currentZone, keysHeldRef.current, dt);
        if (res.moved) {
          // Check automatic dirt-road portal walk-in!
          const portals = LANDMARKS.filter(
            (l) => l.zone === s.currentZone && l.kind === 'portal' && l.targetZone
          );
          for (const portal of portals) {
            if (
              Math.abs(s.player.x - portal.x) < 62 &&
              Math.abs(s.player.y - portal.y) < 34
            ) {
              travelToZone(portal.targetZone!);
              break;
            }
          }
        }
      }

      // Compute responsive camera
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const scale = Math.max(vw / WORLD_WIDTH, vh / WORLD_HEIGHT, 0.68);
      const viewW = vw / scale;
      const viewH = vh / scale;

      let camX = 0;
      let camY = 0;
      if (s.phase === 'title') {
        const maxPanX = Math.max(0, WORLD_WIDTH - viewW);
        camX = (Math.sin(timeSec * 0.22) * 0.5 + 0.5) * maxPanX;
        camY = Math.max(0, (WORLD_HEIGHT - viewH) * 0.35);
      } else {
        const targetCamX = s.player.x - viewW / 2;
        const targetCamY = s.player.y - viewH / 2;
        camX = Math.max(0, Math.min(Math.max(0, WORLD_WIDTH - viewW), targetCamX));
        camY = Math.max(0, Math.min(Math.max(0, WORLD_HEIGHT - viewH), targetCamY));
      }
      cameraRef.current = { x: camX, y: camY, scale };

      ctx.save();
      ctx.setTransform(dpr * scale, 0, 0, dpr * scale, -camX * dpr * scale, -camY * dpr * scale);
      renderVillageFrame(
        ctx,
        s,
        npcsRef.current,
        parts,
        timeSec,
        hoverTargetRef.current,
        s.phase === 'title'
      );
      ctx.restore();

      const drawElapsed = performance.now() - drawStart;
      const isIdle =
        s.phase === 'title' ||
        (s.player.targetX === null &&
          !s.player.isDragging &&
          parts.length === 0 &&
          keysHeldRef.current.size === 0);

      if (isIdle || drawElapsed > 6) {
        timerId = window.setTimeout(() => {
          if (active) rafId = requestAnimationFrame(frame);
        }, 42);
      } else {
        rafId = requestAnimationFrame(frame);
      }
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      active = false;
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [gameState.phase, gameState.activeModal, travelToZone]);

  // Global keyboard controls + focus loss key release
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const s = stateRef.current;
      if (s.phase === 'playing') {
        if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
          e.preventDefault();
          if (s.activeModal) {
            updateState((prev) => ({ ...prev, activeModal: null }));
          } else {
            keysHeldRef.current.clear();
            updateState((prev) => ({ ...prev, phase: 'paused' }));
          }
          return;
        }
        if (e.code === 'Space' && !s.activeModal) {
          e.preventDefault();
          // Interact near player
          interactWithWorldPoint(s.player.x, s.player.y);
          return;
        }
        keysHeldRef.current.add(e.code);
      } else if (s.phase === 'paused' && (e.key === 'Escape' || e.key === 'p' || e.key === 'P')) {
        e.preventDefault();
        updateState((prev) => ({ ...prev, phase: 'playing' }));
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysHeldRef.current.delete(e.code);
    };

    const clearKeys = () => {
      keysHeldRef.current.clear();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearKeys);
    document.addEventListener('visibilitychange', clearKeys);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearKeys);
      document.removeEventListener('visibilitychange', clearKeys);
    };
  }, [interactWithWorldPoint, updateState]);

  // Canvas Pointer Handlers (Toca Boca Drag-and-Drop + Click-to-Move + Landmark Click)
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = stateRef.current;
    if (s.phase !== 'playing' || s.activeModal) return;

    const { x: wx, y: wy } = screenToWorld(e.clientX, e.clientY);

    // Check if grabbing the player character (Toca Boca pick-up!)
    if (Math.hypot(wx - s.player.x, wy - (s.player.y - 20)) < 44) {
      dragPointerIdRef.current = e.pointerId;
      e.currentTarget.setPointerCapture(e.pointerId);
      soundEngine.playPickup();
      s.player.isDragging = true;
      s.player.targetX = null;
      s.player.targetY = null;
      return;
    }

    // Check interactive objects/NPCs/plots first
    const handled = interactWithWorldPoint(wx, wy);
    if (handled) return;

    // Otherwise walk smoothly along traditional dirt roads / ground
    const clamped = clampPlayerPosition(wx, wy, s.currentZone);
    s.player.targetX = clamped.x;
    s.player.targetY = clamped.y;
    spawnParticles(clamped.x, clamped.y, '#FFFDF6', 4);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = stateRef.current;
    if (s.phase !== 'playing') return;
    const { x: wx, y: wy } = screenToWorld(e.clientX, e.clientY);

    if (s.player.isDragging && dragPointerIdRef.current === e.pointerId) {
      const clamped = clampPlayerPosition(wx, wy + 18, s.currentZone);
      s.player.x = clamped.x;
      s.player.y = clamped.y;
      return;
    }

    // Hover highlight detection
    let hovered: string | null = null;
    for (const npc of npcsRef.current) {
      if (npc.zone === s.currentZone && Math.hypot(wx - npc.x, wy - (npc.y - 20)) < 46) {
        hovered = npc.id;
        break;
      }
    }
    if (!hovered) {
      for (const plot of s.plots) {
        if (
          plot.zone === s.currentZone &&
          Math.abs(wx - plot.x) < 84 &&
          Math.abs(wy - plot.y) < 55
        ) {
          hovered = plot.id;
          break;
        }
      }
    }
    if (!hovered) {
      for (const lm of LANDMARKS) {
        if (
          lm.zone === s.currentZone &&
          lm.interactiveAction &&
          Math.abs(wx - lm.x) < lm.width * 0.55 &&
          Math.abs(wy - lm.y) < lm.height * 0.58
        ) {
          hovered = lm.id;
          break;
        }
      }
    }
    hoverTargetRef.current = hovered;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = stateRef.current;
    if (s.player.isDragging && dragPointerIdRef.current === e.pointerId) {
      dragPointerIdRef.current = null;
      s.player.isDragging = false;
      s.player.squashX = 1.24;
      s.player.squashY = 0.76;
      soundEngine.playDrop();
      spawnParticles(s.player.x, s.player.y + 24, '#D6B383', 8);

      // Check if dropped onto a portal!
      const portals = LANDMARKS.filter(
        (l) => l.zone === s.currentZone && l.kind === 'portal' && l.targetZone
      );
      for (const portal of portals) {
        if (
          Math.abs(s.player.x - portal.x) < 75 &&
          Math.abs(s.player.y - portal.y) < 42
        ) {
          travelToZone(portal.targetZone!);
          break;
        }
      }
    }
  };

  const setPhase = (phase: GamePhase) => {
    updateState((prev) => ({ ...prev, phase }));
  };

  return (
    <main className="relative w-full h-full overflow-hidden bg-[#2c3e26]">
      {/* Persistent 2D Village Canvas (never torn down on HUD updates) */}
      <canvas
        ref={canvasRef}
        data-testid="village-canvas"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        className={`block w-full h-full touch-none ${
          gameState.phase === 'playing' ? 'cursor-pointer' : 'cursor-default'
        }`}
      />

      {/* TITLE SCREEN */}
      {gameState.phase === 'title' && (
        <TitleScreen
          hasSavedGame={Boolean(saved)}
          savedName={saved?.character.name}
          onContinue={() => {
            soundEngine.playMorningChime();
            (document.activeElement as HTMLElement | null)?.blur?.();
            setPhase('playing');
          }}
          onStartNew={() => {
            soundEngine.playTap();
            (document.activeElement as HTMLElement | null)?.blur?.();
            setPhase('creator');
          }}
        />
      )}

      {/* CHARACTER CREATOR SCREEN */}
      {gameState.phase === 'creator' && (
        <div className="fixed inset-0 z-30 overflow-y-auto">
          <CharacterCreator
            initialCharacter={gameState.character}
            onBack={() => setPhase('title')}
            onConfirm={(character) => {
              updateState((prev) => ({
                ...prev,
                character,
                phase: 'house_select',
              }));
            }}
          />
        </div>
      )}

      {/* 3-MAP HOUSE LOCATION SELECTOR SCREEN */}
      {gameState.phase === 'house_select' && (
        <div className="fixed inset-0 z-30 overflow-y-auto">
          <HouseSelector
            characterName={gameState.character.name}
            initialHome={gameState.homeLocation}
            onBack={() => setPhase('creator')}
            onSelectHome={(homeLocation) => {
              updateState((prev) => {
                const fresh = createInitialGameState(prev.character, homeLocation);
                return {
                  ...fresh,
                  phase: 'playing',
                  currentZone: 'alun_alun',
                  activeModal: { type: 'kades_info' }, // Greet player with Morning Info from Pak Kepala Desa!
                };
              });
            }}
          />
        </div>
      )}

      {/* PLAYING HUD */}
      {(gameState.phase === 'playing' || gameState.phase === 'paused') && (
        <VillageHUD
          state={gameState}
          onOpenMap={() => {
            soundEngine.playTap();
            updateState((prev) => ({ ...prev, activeModal: { type: 'map' } }));
          }}
          onOpenKadesInfo={() => {
            soundEngine.playMorningChime();
            updateState((prev) => ({ ...prev, activeModal: { type: 'kades_info' } }));
          }}
          onNewMorning={() => {
            soundEngine.playMorningChime();
            updateState((prev) => ({
              ...advanceToNewMorning(prev),
              activeModal: { type: 'kades_info' },
            }));
          }}
          onToggleMute={() => {
            updateState((prev) => ({ ...prev, soundMuted: !prev.soundMuted }));
          }}
          onPause={() => {
            keysHeldRef.current.clear();
            setPhase('paused');
          }}
          onSelectHeldItem={(itemId) => {
            soundEngine.playTap();
            updateState((prev) => ({
              ...prev,
              player: {
                ...prev.player,
                heldItem: itemId,
                emote: itemId ? `Memegang ${PRODUCE_CATALOG[itemId]?.name.split(' ')[0]}` : null,
                emoteTimer: itemId ? 1.8 : 0,
              },
            }));
          }}
        />
      )}

      {/* INTERACTION MODALS */}
      {gameState.phase === 'playing' && (
        <InteractionModals
          state={gameState}
          onClose={() => updateState((prev) => ({ ...prev, activeModal: null }))}
          onMarkKadesRead={() =>
            updateState((prev) => ({ ...prev, hasReadMorningInfoToday: true }))
          }
          onSellItem={(id, qty) => {
            soundEngine.playCoin();
            updateState((prev) => sellInventoryItem(prev, id, qty));
          }}
          onBuyWarung={(id) => {
            soundEngine.playCoin();
            updateState((prev) => buyWarungItem(prev, id));
          }}
          onTravelZone={travelToZone}
          onChoosePlotItem={(plotId, itemId) => {
            soundEngine.playPickup();
            updateState((prev) => ({
              ...prev,
              plots: plantOrBuildOnPlot(prev.plots, plotId, itemId),
              activeModal: null,
              player: {
                ...prev.player,
                emote: 'Mulai berkarya!',
                emoteTimer: 2,
              },
            }));
          }}
        />
      )}

      {/* PAUSE MODAL */}
      {gameState.phase === 'paused' && (
        <PauseModal
          onResume={() => setPhase('playing')}
          onEditCharacter={() => setPhase('creator')}
          onResetVillage={() => {
            localStorage.removeItem(SAVE_KEY);
            updateState(() => ({
              ...createInitialGameState(DEFAULT_CHARACTER, 'bukit'),
              phase: 'creator',
            }));
          }}
          onToTitle={() => setPhase('title')}
        />
      )}
    </main>
  );
}
