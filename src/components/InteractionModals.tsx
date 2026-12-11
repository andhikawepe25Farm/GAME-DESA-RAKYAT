import React from 'react';
import {
  CheckCircle2,
  Coins,
  Compass,
  Home,
  Mountain,
  Play,
  RotateCcw,
  ShoppingBasket,
  Sprout,
  Store,
  UserCog,
  Waves,
  X,
} from 'lucide-react';
import { GameState, ProduceId, ZoneId } from '../game/types';
import {
  BUKIT_CROPS,
  DATARAN_LIVESTOCK,
  PANTAI_FISH,
  PRODUCE_CATALOG,
  ZONE_METADATA,
} from '../game/villageData';
import { getSellPrice } from '../game/simulation';

interface ModalProps {
  state: GameState;
  onClose: () => void;
  onMarkKadesRead: () => void;
  onSellItem: (id: ProduceId, qty: number) => void;
  onBuyWarung: (id: ProduceId) => void;
  onTravelZone: (zone: ZoneId) => void;
  onChoosePlotItem: (plotId: string, itemId: string) => void;
}

export const PakKepalaDesaPortrait: React.FC = () => (
  <svg viewBox="0 0 120 130" className="w-24 h-26 shrink-0" aria-label="Pak Kepala Desa">
    {/* Chubby Safari Shoulders */}
    <rect x="16" y="76" width="88" height="48" rx="22" fill="#A89668" stroke="#362316" strokeWidth="3.5" />
    {/* Safari Pockets */}
    <rect x="28" y="92" width="20" height="16" rx="3" fill="#8F7E54" stroke="#362316" strokeWidth="2.5" />
    <rect x="72" y="92" width="20" height="16" rx="3" fill="#8F7E54" stroke="#362316" strokeWidth="2.5" />
    <line x1="60" y1="78" x2="60" y2="124" stroke="#362316" strokeWidth="2.5" />
    {/* Chubby Round Face */}
    <circle cx="60" cy="54" r="32" fill="#C68B59" stroke="#362316" strokeWidth="3.5" />
    {/* Eyes */}
    <circle cx="49" cy="50" r="4" fill="#231810" />
    <circle cx="71" cy="50" r="4" fill="#231810" />
    <circle cx="48" cy="48.5" r="1.4" fill="#FFF" />
    <circle cx="70" cy="48.5" r="1.4" fill="#FFF" />
    {/* Thick Bushy Mustache (Kumis Tebal) */}
    <path
      d="M40 63 Q50 54 60 61 Q70 54 80 63 Q71 72 60 67 Q49 72 40 63 Z"
      fill="#231810"
      stroke="#1A110B"
      strokeWidth="1.5"
    />
    {/* Warm Smile */}
    <path d="M52 70 Q60 76 68 70" fill="none" stroke="#362316" strokeWidth="2.8" strokeLinecap="round" />
    {/* Peci Hitam */}
    <path
      d="M32 34 L36 12 Q60 7 84 12 L88 34 Q60 28 32 34 Z"
      fill="#1E2022"
      stroke="#362316"
      strokeWidth="3.5"
    />
  </svg>
);

export const InteractionModals: React.FC<ModalProps> = ({
  state,
  onClose,
  onMarkKadesRead,
  onSellItem,
  onBuyWarung,
  onTravelZone,
  onChoosePlotItem,
}) => {
  const modal = state.activeModal;
  if (!modal) return null;

  return (
    <div
      className="fixed inset-0 z-30 bg-[#1F1810]/55 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      {/* 1. PAK KEPALA DESA MORNING BRIEFING */}
      {modal.type === 'kades_info' && (
        <div className="w-full max-w-xl bg-[#FFFDF6] border-2 border-[#7A5736] rounded-3xl shadow-2xl overflow-hidden">
          <div className="bg-[#E8DEC3] px-6 py-4 border-b border-[#C8B288] flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#6E563B]">
                Kantor Kepala Desa · Utara Alun-Alun
              </p>
              <h2 className="font-display text-xl md:text-2xl font-bold text-[#2D2014]">
                Informasi Pagi Kepala Desa
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                onMarkKadesRead();
                onClose();
              }}
              aria-label="Tutup informasi pagi"
              className="p-2 rounded-xl hover:bg-[#D9CCB0] text-[#3B2E1E] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-4">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 bg-[#F7EFE0] p-4 rounded-2xl border border-[#D8C5A0]">
              <PakKepalaDesaPortrait />
              <div>
                <div className="text-sm font-extrabold text-[#3B2E1E]">
                  Pak Kepala Desa · Hari ke-{state.morningBriefing.day} ({state.morningBriefing.weather})
                </div>
                <p className="text-sm text-[#3F3122] mt-1.5 leading-relaxed">
                  {state.morningBriefing.message}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-[#EEF5E8] border border-[#B5CCA6] rounded-2xl p-3.5">
                <div className="text-xs font-bold uppercase text-[#3F6638]">
                  Komoditas Laris Pasar Rakyat
                </div>
                <div className="text-base font-extrabold text-[#223D1E] mt-1">
                  {PRODUCE_CATALOG[state.morningBriefing.hotCommodity]?.name}
                </div>
                <div className="text-xs text-[#3F6638] mt-0.5 tabular-nums">
                  Harga jual hari ini: {getSellPrice(state.morningBriefing.hotCommodity, state.morningBriefing)} Koin (+50%)
                </div>
              </div>

              <div className="bg-[#F9F2DF] border border-[#DEC99A] rounded-2xl p-3.5">
                <div className="text-xs font-bold uppercase text-[#7A5736]">
                  Saran Kepala Desa
                </div>
                <p className="text-xs text-[#473828] mt-1 leading-relaxed">
                  {state.morningBriefing.tip}
                </p>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => {
                  onMarkKadesRead();
                  onClose();
                }}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#4E7A46] hover:bg-[#3F6638] text-white font-bold cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Siap Berkarya, Pak Kades!</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. PASAR RAKYAT MODAL */}
      {modal.type === 'pasar' && (
        <div className="w-full max-w-2xl bg-[#FFFDF6] border-2 border-[#7A5736] rounded-3xl shadow-2xl overflow-hidden">
          <div className="bg-[#E8DEC3] px-6 py-4 border-b border-[#C8B288] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Store className="w-6 h-6 text-[#9E472A]" />
              <div>
                <h2 className="font-display text-xl font-bold text-[#2D2014]">
                  Pasar Rakyat Desa (Timur Alun-Alun)
                </h2>
                <p className="text-xs text-[#5E4932]">
                  Komoditas unggulan hari ini: <strong>{PRODUCE_CATALOG[state.morningBriefing.hotCommodity]?.name}</strong> (+50% Koin)
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Pasar Rakyat"
              className="p-2 rounded-xl hover:bg-[#D9CCB0] text-[#3B2E1E] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 max-h-[65vh] overflow-y-auto desa-scroll space-y-3">
            {Object.entries(state.inventory).filter(([, c]) => (c ?? 0) > 0).length === 0 ? (
              <div className="text-center py-8 bg-[#F7EFE0] rounded-2xl border border-[#DDD0B3]">
                <ShoppingBasket className="w-10 h-10 text-[#8C643B] mx-auto mb-2" />
                <p className="font-bold text-[#3B2E1E]">Tas Panenmu Masih Kosong</p>
                <p className="text-xs text-[#6B5A45] mt-1">
                  Panen kopi, buah, padi di Perbukitan, telur/susu di Dataran Rendah, atau udang/ikan di Pantai lalu jual di sini!
                </p>
              </div>
            ) : (
              (Object.entries(state.inventory).filter(([, c]) => (c ?? 0) > 0) as [ProduceId, number][]).map(
                ([id, count]) => {
                  const info = PRODUCE_CATALOG[id];
                  const unitPrice = getSellPrice(id, state.morningBriefing);
                  const isHot = id === state.morningBriefing.hotCommodity;
                  return (
                    <div
                      key={id}
                      className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl border border-[#DDD0B3] bg-white"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="w-9 h-9 rounded-xl border-2 border-[#362316] shrink-0"
                          style={{ backgroundColor: info?.color ?? '#888' }}
                        />
                        <div>
                          <div className="font-bold text-sm text-[#2D2014]">
                            {info?.name ?? id} {isHot ? '· Harga Spesial!' : ''}
                          </div>
                          <div className="text-xs text-[#6B5A45] tabular-nums">
                            Stok: {count} · {unitPrice} Koin / buah
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onSellItem(id, 1)}
                          className="px-3.5 py-2 rounded-xl bg-[#4E7A46] hover:bg-[#3F6638] text-white text-xs font-bold cursor-pointer"
                        >
                          Jual 1 (+{unitPrice})
                        </button>
                        {count > 1 && (
                          <button
                            type="button"
                            onClick={() => onSellItem(id, count)}
                            className="px-3.5 py-2 rounded-xl bg-[#C78D28] hover:bg-[#B07A1E] text-white text-xs font-bold cursor-pointer"
                          >
                            Jual Semua (+{unitPrice * count})
                          </button>
                        )}
                      </div>
                    </div>
                  );
                }
              )
            )}
          </div>
        </div>
      )}

      {/* 3. WARUNG WARGA MODAL */}
      {modal.type === 'warung' && (
        <div className="w-full max-w-lg bg-[#FFFDF6] border-2 border-[#7A5736] rounded-3xl shadow-2xl overflow-hidden">
          <div className="bg-[#E8DEC3] px-6 py-4 border-b border-[#C8B288] flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase text-[#6E563B]">
                Alun-Alun · Pusat Ekonomi Warga
              </p>
              <h2 className="font-display text-xl font-bold text-[#2D2014]">{modal.title}</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Warung"
              className="p-2 rounded-xl hover:bg-[#D9CCB0] text-[#3B2E1E] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="p-6 space-y-3">
            {(['kopi_tubruk', 'gorengan', 'nasi_uduk', 'es_cendol'] as ProduceId[]).map((id) => {
              const item = PRODUCE_CATALOG[id];
              const price = item.buyPrice ?? 12;
              const canAfford = state.coins >= price;
              return (
                <div
                  key={id}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-2xl border border-[#DDD0B3] bg-white"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="w-8 h-8 rounded-full border-2 border-[#362316] shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <div>
                      <div className="font-bold text-sm text-[#2D2014]">{item.name}</div>
                      <div className="text-xs text-[#6B5A45]">{item.shortDesc}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => onBuyWarung(id)}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap ${
                      canAfford
                        ? 'bg-[#9E472A] hover:bg-[#82381F] text-white cursor-pointer'
                        : 'bg-[#E5DEC9] text-[#8E8270] cursor-not-allowed'
                    }`}
                  >
                    <Coins className="w-3.5 h-3.5" />
                    <span>Beli {price}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. BACKYARD PLOT PICKER (PLANTING / LIVESTOCK / AQUACULTURE) */}
      {modal.type === 'plot_picker' && (() => {
        const plot = state.plots.find((p) => p.id === modal.plotId);
        if (!plot) return null;
        const options =
          plot.category === 'crop'
            ? BUKIT_CROPS.map((c) => ({ id: c.id, label: c.label, color: PRODUCE_CATALOG[c.id].color }))
            : plot.category === 'livestock'
              ? DATARAN_LIVESTOCK.map((l) => ({ id: l.id, label: l.label, color: PRODUCE_CATALOG[l.produce].accent }))
              : PANTAI_FISH.map((f) => ({ id: f.id, label: f.label, color: PRODUCE_CATALOG[f.id].color }));

        const title =
          plot.category === 'crop'
            ? 'Tanam Kebun & Sawah Perbukitan'
            : plot.category === 'livestock'
              ? 'Bangun Peternakan Dataran Rendah'
              : 'Isi Tambak & Kolam Pantai';

        return (
          <div className="w-full max-w-xl bg-[#FFFDF6] border-2 border-[#7A5736] rounded-3xl shadow-2xl overflow-hidden">
            <div className="bg-[#E8DEC3] px-6 py-4 border-b border-[#C8B288] flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase text-[#6E563B]">{plot.label}</p>
                <h2 className="font-display text-xl font-bold text-[#2D2014]">{title}</h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup pilihan lahan"
                className="p-2 rounded-xl hover:bg-[#D9CCB0] text-[#3B2E1E] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 grid grid-cols-2 sm:grid-cols-3 gap-3">
              {options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChoosePlotItem(plot.id, opt.id)}
                  className="flex flex-col items-start gap-2 p-3.5 rounded-2xl border-2 border-[#DDD0B3] hover:border-[#4E7A46] hover:bg-[#EEF5E8] bg-white text-left cursor-pointer transition-colors"
                >
                  <span
                    className="w-7 h-7 rounded-full border-2 border-[#362316]"
                    style={{ backgroundColor: opt.color }}
                  />
                  <span className="font-bold text-sm text-[#2D2014]">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>
        );
      })()}

      {/* 5. 4-ZONE VILLAGE COMPASS MAP */}
      {modal.type === 'map' && (
        <div className="w-full max-w-2xl bg-[#FFFDF6] border-2 border-[#7A5736] rounded-3xl shadow-2xl overflow-hidden">
          <div className="bg-[#E8DEC3] px-6 py-4 border-b border-[#C8B288] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Compass className="w-6 h-6 text-[#4E7A46]" />
              <div>
                <h2 className="font-display text-xl font-bold text-[#2D2014]">
                  Peta 4 Zona Desa Berkarya
                </h2>
                <p className="text-xs text-[#5E4932]">
                  Semua zona terhubung dengan jalan tanah tradisional bebas kendaraan
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Peta"
              className="p-2 rounded-xl hover:bg-[#D9CCB0] text-[#3B2E1E] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
              {/* North: Perbukitan */}
              <div className="hidden md:block" />
              <ZoneMapCard
                zone="bukit"
                isCurrent={state.currentZone === 'bukit'}
                isHome={state.homeLocation === 'bukit'}
                icon={<Mountain className="w-5 h-5 text-[#4E7A46]" />}
                onSelect={onTravelZone}
              />
              <div className="hidden md:block" />

              {/* West: Dataran Rendah | Center: Alun-Alun | East: Pasar Info */}
              <ZoneMapCard
                zone="dataran_rendah"
                isCurrent={state.currentZone === 'dataran_rendah'}
                isHome={state.homeLocation === 'dataran_rendah'}
                icon={<Sprout className="w-5 h-5 text-[#9E643B]" />}
                onSelect={onTravelZone}
              />
              <ZoneMapCard
                zone="alun_alun"
                isCurrent={state.currentZone === 'alun_alun'}
                isHome={false}
                icon={<Home className="w-5 h-5 text-[#B84A39]" />}
                onSelect={onTravelZone}
              />
              <div className="bg-[#F7EFE0] border border-[#D8C5A0] rounded-2xl p-3.5 text-xs text-[#4A3B2B] space-y-1">
                <div className="font-extrabold text-[#2D2014]">Arah Timur Alun-Alun</div>
                <p>Pasar Rakyat Desa · Pusat jual beli hasil kebun, ternak, dan tambak warga.</p>
                <div className="font-extrabold text-[#2D2014] pt-1">Arah Barat Alun-Alun</div>
                <p>Masjid Jamik & hamparan Sawah menuju Dataran Rendah.</p>
              </div>

              {/* South: Pantai */}
              <div className="hidden md:block" />
              <ZoneMapCard
                zone="pantai"
                isCurrent={state.currentZone === 'pantai'}
                isHome={state.homeLocation === 'pantai'}
                icon={<Waves className="w-5 h-5 text-[#2E7D8B]" />}
                onSelect={onTravelZone}
              />
              <div className="hidden md:block" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ZoneMapCard: React.FC<{
  zone: ZoneId;
  isCurrent: boolean;
  isHome: boolean;
  icon: React.ReactNode;
  onSelect: (z: ZoneId) => void;
}> = ({ zone, isCurrent, isHome, icon, onSelect }) => {
  const meta = ZONE_METADATA[zone];
  return (
    <button
      type="button"
      onClick={() => onSelect(zone)}
      className={`text-left p-3.5 rounded-2xl border-2 transition-all cursor-pointer ${
        isCurrent
          ? 'border-[#4E7A46] bg-[#EAF3E4] shadow-sm'
          : 'border-[#DDD0B3] bg-white hover:border-[#9E7A50]'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-bold text-sm text-[#2D2014]">
          {icon}
          <span>{meta.shortName}</span>
        </div>
        {isHome && (
          <span className="text-[11px] font-extrabold text-[#4E7A46]">Rumahmu</span>
        )}
      </div>
      <p className="text-[11px] font-semibold text-[#6E563B] mt-0.5">{meta.cardinalHint}</p>
      <p className="text-xs text-[#4A3B2B] mt-1 line-clamp-2">{meta.description}</p>
      <div className="mt-2 text-xs font-bold text-[#4E7A46]">
        {isCurrent ? 'Lokasi Saat Ini' : 'Pergi ke Zona Ini →'}
      </div>
    </button>
  );
};

export const PauseModal: React.FC<{
  onResume: () => void;
  onEditCharacter: () => void;
  onResetVillage: () => void;
  onToTitle: () => void;
}> = ({ onResume, onEditCharacter, onResetVillage, onToTitle }) => (
  <div
    className="fixed inset-0 z-40 bg-[#1F1810]/60 flex items-center justify-center p-4"
    role="dialog"
    aria-modal="true"
    aria-label="Jeda Permainan"
  >
    <div className="w-full max-w-sm bg-[#FFFDF6] border-2 border-[#7A5736] rounded-3xl shadow-2xl p-6 text-center space-y-4">
      <h2 className="font-display text-2xl font-bold text-[#2D2014]">Desa Dijeda</h2>
      <p className="text-xs text-[#6B5A45]">
        Progres desa tersimpan otomatis di peramban ini.
      </p>
      <div className="flex flex-col gap-2.5 pt-1">
        <button
          type="button"
          onClick={onResume}
          className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-[#4E7A46] hover:bg-[#3F6638] text-white font-bold cursor-pointer"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>Lanjutkan Bermain</span>
        </button>
        <button
          type="button"
          onClick={onEditCharacter}
          className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-[#F5E9CE] hover:bg-[#EADBB7] text-[#2D2014] font-bold cursor-pointer"
        >
          <UserCog className="w-4 h-4" />
          <span>Ubah Karakter & Rumah</span>
        </button>
        <button
          type="button"
          onClick={onResetVillage}
          className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-[#C8B288] hover:bg-[#F7EFE0] text-[#4A3B2B] font-semibold cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Mulai Ulang Desa Baru</span>
        </button>
        <button
          type="button"
          onClick={onToTitle}
          className="w-full py-2 text-xs font-bold text-[#6E563B] hover:text-[#2D2014] cursor-pointer"
        >
          Kembali ke Layar Judul
        </button>
      </div>
    </div>
  </div>
);
