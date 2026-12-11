import React, { useState } from 'react';
import { ArrowLeft, Check, Compass, Home, Mountain, Sprout, Waves } from 'lucide-react';
import { HouseLocation } from '../game/types';
import { HOUSE_LOCATION_CARDS } from '../game/villageData';
import { soundEngine } from '../game/audio';

interface Props {
  characterName: string;
  initialHome: HouseLocation;
  onSelectHome: (home: HouseLocation) => void;
  onBack: () => void;
}

const ZoneIllustration: React.FC<{ id: HouseLocation }> = ({ id }) => {
  if (id === 'bukit') {
    return (
      <svg viewBox="0 0 280 120" className="w-full h-32 rounded-xl border border-[#3B2E1E]/15">
        <rect width="280" height="120" fill="#B6E3F4" />
        <path d="M0 90 Q70 30 150 75 T280 55 L280 120 L0 120 Z" fill="#639A48" />
        <path d="M0 102 Q100 68 200 95 T280 86 L280 120 L0 120 Z" fill="#4E7A46" />
        {/* Wooden House */}
        <rect x="44" y="54" width="54" height="36" rx="4" fill="#B87D4B" stroke="#362316" strokeWidth="2.5" />
        <path d="M36 56 L71 32 L106 56 Z" fill="#A64432" stroke="#362316" strokeWidth="2.5" />
        <rect x="64" y="70" width="14" height="20" rx="2" fill="#6E4427" stroke="#362316" strokeWidth="2" />
        {/* Coffee / Fruit / Padi backyard */}
        <circle cx="145" cy="78" r="13" fill="#3D7034" stroke="#362316" strokeWidth="2" />
        <circle cx="142" cy="76" r="2.5" fill="#D43B32" />
        <circle cx="150" cy="80" r="2.5" fill="#D43B32" />
        <circle cx="185" cy="74" r="14" fill="#4C863F" stroke="#362316" strokeWidth="2" />
        <circle cx="188" cy="72" r="3" fill="#E8A225" />
        {/* Sawah terracing lines */}
        <rect x="212" y="76" width="48" height="26" rx="4" fill="#C4B647" stroke="#362316" strokeWidth="2" />
        <line x1="215" y1="85" x2="256" y2="85" stroke="#7A8A31" strokeWidth="2" />
        <line x1="215" y1="94" x2="256" y2="94" stroke="#7A8A31" strokeWidth="2" />
      </svg>
    );
  }
  if (id === 'dataran_rendah') {
    return (
      <svg viewBox="0 0 280 120" className="w-full h-32 rounded-xl border border-[#3B2E1E]/15">
        <rect width="280" height="120" fill="#BDE6FA" />
        <rect x="0" y="64" width="280" height="56" fill="#81B658" />
        {/* Joglo House */}
        <rect x="34" y="54" width="60" height="36" rx="4" fill="#C5935A" stroke="#362316" strokeWidth="2.5" />
        <path d="M26 56 L64 30 L102 56 Z" fill="#8C4828" stroke="#362316" strokeWidth="2.5" />
        <rect x="57" y="70" width="14" height="20" fill="#633D22" stroke="#362316" strokeWidth="2" />
        {/* Fence & Animals */}
        <rect x="122" y="72" width="128" height="34" rx="6" fill="#9A7248" fillOpacity="0.35" stroke="#6E4B28" strokeWidth="2.5" />
        {/* Cow */}
        <rect x="142" y="76" width="26" height="16" rx="6" fill="#FAF6EE" stroke="#362316" strokeWidth="2" />
        <circle cx="152" cy="83" r="4" fill="#3B2E1E" />
        {/* Goat */}
        <rect x="184" y="80" width="18" height="12" rx="5" fill="#D9C3A3" stroke="#362316" strokeWidth="2" />
        {/* Chicken */}
        <circle cx="224" cy="88" r="7" fill="#F2AA3A" stroke="#362316" strokeWidth="2" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 280 120" className="w-full h-32 rounded-xl border border-[#3B2E1E]/15">
      <rect width="280" height="120" fill="#A7E0FA" />
      <rect x="0" y="62" width="280" height="34" fill="#E8D19A" />
      <rect x="0" y="92" width="280" height="28" fill="#3B9AB2" />
      <path d="M0 95 Q35 89 70 95 T140 95 T210 95 T280 95" fill="none" stroke="#FFFFFF" strokeWidth="2.5" opacity="0.7" />
      {/* Stilt House */}
      <line x1="42" y1="78" x2="42" y2="92" stroke="#6E4427" strokeWidth="3.5" />
      <line x1="88" y1="78" x2="88" y2="92" stroke="#6E4427" strokeWidth="3.5" />
      <rect x="34" y="48" width="62" height="32" rx="4" fill="#CFA166" stroke="#362316" strokeWidth="2.5" />
      <path d="M26 50 L65 28 L104 50 Z" fill="#7D5836" stroke="#362316" strokeWidth="2.5" />
      {/* Tambak Ponds */}
      <rect x="128" y="64" width="54" height="22" rx="6" fill="#4BA3B5" stroke="#5A3F28" strokeWidth="2.5" />
      <rect x="196" y="64" width="54" height="22" rx="6" fill="#3C8D9E" stroke="#5A3F28" strokeWidth="2.5" />
      <ellipse cx="155" cy="75" rx="6" ry="3" fill="#E67252" />
      <ellipse cx="222" cy="75" rx="7" ry="3.5" fill="#F29E4C" />
    </svg>
  );
};

export const HouseSelector: React.FC<Props> = ({
  characterName,
  initialHome,
  onSelectHome,
  onBack,
}) => {
  const [selected, setSelected] = useState<HouseLocation>(initialHome);

  const getIcon = (id: HouseLocation) => {
    if (id === 'bukit') return <Mountain className="w-5 h-5" />;
    if (id === 'dataran_rendah') return <Sprout className="w-5 h-5" />;
    return <Waves className="w-5 h-5" />;
  };

  return (
    <div className="min-h-screen w-full bg-[#F5EDD8] flex flex-col items-center justify-center p-4 md:p-6 overflow-y-auto">
      <div className="w-full max-w-5xl bg-[#FFFDF6] rounded-3xl border-2 border-[#C8B288] shadow-xl p-6 md:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#5A6D45]">
              Langkah 2 dari 2 · Warga: {characterName}
            </p>
            <h1 className="font-display text-2xl md:text-3xl font-bold text-[#2D2419]">
              Pilih Lokasi Rumahmu di Desa Berkarya
            </h1>
            <p className="text-sm text-[#5C4C39] mt-1">
              Semua jalan desa dari tanah alami tanpa kendaraan. Pilih lahan belakang rumah sesuai minatmu—kamu tetap bisa mengunjungi seluruh 4 zona desa kapan saja!
            </p>
          </div>
          <button
            type="button"
            onClick={onBack}
            className="self-start flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#C8B288] text-sm font-semibold text-[#4E3E2D] hover:bg-[#F4EBDA] cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Ubah Karakter</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {HOUSE_LOCATION_CARDS.map((card) => {
            const isSelected = selected === card.id;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  setSelected(card.id);
                }}
                className={`text-left rounded-2xl p-4 border-2 transition-all flex flex-col justify-between cursor-pointer ${
                  isSelected
                    ? 'border-[#4E7A46] bg-[#EDF5E8] shadow-md'
                    : 'border-[#DDD0B3] bg-white hover:border-[#B6A178]'
                }`}
              >
                <div>
                  <ZoneIllustration id={card.id} />
                  <div className="flex items-center justify-between mt-3.5">
                    <div className="flex items-center gap-2 font-bold text-[#2B2118]">
                      <span style={{ color: card.accentHex }}>{getIcon(card.id)}</span>
                      <span className="text-lg">{card.title}</span>
                    </div>
                    {isSelected && (
                      <span className="w-6 h-6 rounded-full bg-[#4E7A46] text-white flex items-center justify-center shrink-0">
                        <Check className="w-4 h-4" />
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-semibold text-[#6E5C46] mt-0.5 flex items-center gap-1">
                    <Compass className="w-3.5 h-3.5" />
                    <span>{card.direction} · {card.subtitle}</span>
                  </p>
                  <ul className="mt-3 space-y-1.5 text-xs text-[#433526]">
                    {card.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="text-[#4E7A46] font-bold">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 pt-3 border-t border-[#E6DBC4] text-xs font-bold text-[#4E7A46]">
                  {isSelected ? 'Terpilih sebagai Rumah Utama' : 'Klik untuk memilih lokasi ini'}
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-7 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playMorningChime();
              onSelectHome(selected);
            }}
            className="flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#4E7A46] hover:bg-[#3F6638] text-white font-bold text-base shadow-md transition-colors cursor-pointer"
          >
            <Home className="w-5 h-5" />
            <span>Masuk ke Desa Berkarya</span>
          </button>
        </div>
      </div>
    </div>
  );
};
