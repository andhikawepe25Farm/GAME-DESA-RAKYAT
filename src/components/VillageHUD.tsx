import React from 'react';
import {
  Coins,
  Compass,
  Megaphone,
  Pause,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GameState, ProduceId, ZoneId } from '../game/types';
import { PRODUCE_CATALOG, ZONE_METADATA } from '../game/villageData';

interface Props {
  state: GameState;
  onOpenMap: () => void;
  onOpenKadesInfo: () => void;
  onNewMorning: () => void;
  onToggleMute: () => void;
  onPause: () => void;
  onSelectHeldItem: (itemId: ProduceId | null) => void;
}

export const VillageHUD: React.FC<Props> = ({
  state,
  onOpenMap,
  onOpenKadesInfo,
  onNewMorning,
  onToggleMute,
  onPause,
  onSelectHeldItem,
}) => {
  const zoneMeta = ZONE_METADATA[state.currentZone];
  const inventoryEntries = Object.entries(state.inventory).filter(
    ([, count]) => (count ?? 0) > 0
  ) as [ProduceId, number][];

  const zoneOrder: ZoneId[] = ['alun_alun', 'bukit', 'dataran_rendah', 'pantai'];

  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-3 md:p-4">
      {/* Top Perimeter Row */}
      <div className="flex items-start justify-between gap-2 md:gap-3">
        {/* Top-Left: Village Zone & Morning Bulletin Cluster */}
        <div className="pointer-events-auto flex flex-col gap-1.5 md:gap-2 min-w-0">
          <div className="bg-[#FFFDF6]/95 border-2 border-[#8C643B] rounded-2xl px-3 py-1.5 md:px-4 md:py-2 shadow-md flex items-center gap-2">
            <div className="min-w-0">
              <div className="text-[10px] md:text-[11px] font-bold uppercase tracking-wider text-[#6E563B] truncate">
                Hari {state.day} · {zoneMeta.cardinalHint}
              </div>
              <div className="font-display text-sm md:text-lg font-bold text-[#2D2014] leading-tight truncate">
                <span className="md:hidden">{zoneMeta.shortName}</span>
                <span className="hidden md:inline">{zoneMeta.name}</span>
              </div>
            </div>
          </div>

          {!state.hasReadMorningInfoToday && (
            <button
              type="button"
              onClick={onOpenKadesInfo}
              className="self-start flex items-center gap-1.5 px-3 py-1.5 md:px-3.5 md:py-2 rounded-xl bg-[#F4C430] hover:bg-[#E5B522] text-[#2D2014] border-2 border-[#6E4722] text-xs font-extrabold shadow-md cursor-pointer transition-transform active:scale-95 whitespace-nowrap"
            >
              <Megaphone className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0" />
              <span className="sm:hidden">Info Pagi Kades</span>
              <span className="hidden sm:inline">Simak Info Pagi Pak Kepala Desa</span>
            </button>
          )}
        </div>

        {/* Top-Right: Coins + Quick Actions */}
        <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-2">
          <div
            className="bg-[#FFFDF6]/95 border-2 border-[#8C643B] rounded-xl px-3.5 py-2 shadow-md flex items-center gap-2"
            aria-label={`Koin Desa ${state.coins}`}
          >
            <Coins className="w-4 h-4 text-[#D99B26]" />
            <span className="font-extrabold text-sm md:text-base text-[#2D2014] tabular-nums">
              {Math.round(state.coins)} Koin
            </span>
          </div>

          <button
            type="button"
            onClick={onNewMorning}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FFFDF6]/95 hover:bg-[#F5E9CE] text-[#2D2014] border-2 border-[#8C643B] text-xs md:text-sm font-bold shadow-md cursor-pointer whitespace-nowrap"
            title="Lanjut ke Pagi Hari Berikutnya (tanaman & ternak tumbuh)"
          >
            <Sun className="w-4 h-4 text-[#D9822B]" />
            <span>Pagi Baru</span>
          </button>

          <button
            type="button"
            onClick={onOpenMap}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#4E7A46] hover:bg-[#3F6638] text-white border-2 border-[#2A4725] text-xs md:text-sm font-bold shadow-md cursor-pointer whitespace-nowrap"
          >
            <Compass className="w-4 h-4" />
            <span>Peta 4 Zona</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            tabIndex={-1}
            aria-label={state.soundMuted ? 'Nyalakan Suara' : 'Bisukan Suara'}
            className="p-2.5 rounded-xl bg-[#FFFDF6]/95 hover:bg-[#F5E9CE] text-[#2D2014] border-2 border-[#8C643B] shadow-md cursor-pointer"
          >
            {state.soundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onPause}
            tabIndex={-1}
            aria-label="Jeda Permainan"
            className="p-2.5 rounded-xl bg-[#FFFDF6]/95 hover:bg-[#F5E9CE] text-[#2D2014] border-2 border-[#8C643B] shadow-md cursor-pointer"
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Bottom Perimeter: Toca-style Harvest Backpack Tray */}
      <div className="flex items-end justify-between gap-3">
        <div className="pointer-events-auto bg-[#FFFDF6]/95 border-2 border-[#8C643B] rounded-2xl px-3.5 py-2 shadow-md flex items-center gap-2.5 max-w-[78vw] overflow-x-auto">
          <span className="text-xs font-extrabold text-[#5E4932] whitespace-nowrap shrink-0">
            Tas {state.character.name}:
          </span>
          {inventoryEntries.length === 0 ? (
            <span className="text-xs text-[#7D6A54] whitespace-nowrap">
              Belum ada panen · Rawat kebun/ternak/tambak!
            </span>
          ) : (
            inventoryEntries.map(([itemId, count]) => {
              const info = PRODUCE_CATALOG[itemId];
              const isHeld = state.player.heldItem === itemId;
              return (
                <button
                  key={itemId}
                  type="button"
                  onClick={() => onSelectHeldItem(isHeld ? null : itemId)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                    isHeld
                      ? 'bg-[#4E7A46] text-white border-[#2A4725]'
                      : 'bg-[#F7EFE0] text-[#2D2014] border-[#C9B38C] hover:bg-[#EDE0C4]'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full border border-[#362316]/50 shrink-0"
                    style={{ backgroundColor: info?.color ?? '#888' }}
                  />
                  <span>{info?.shortName ?? itemId}</span>
                  <span className="tabular-nums opacity-80">×{count}</span>
                </button>
              );
            })
          )}
        </div>

        {/* Compact Zone Quick Indicator */}
        <div className="hidden md:flex pointer-events-auto items-center gap-1.5 bg-[#FFFDF6]/95 border-2 border-[#8C643B] rounded-xl px-3 py-2 text-xs font-semibold text-[#5E4932] shadow-md">
          <span>Zona ({zoneOrder.indexOf(state.currentZone) + 1}/4)</span>
          <span>·</span>
          <span>Jalan Tanah Bebas Kendaraan</span>
        </div>
      </div>
    </div>
  );
};
