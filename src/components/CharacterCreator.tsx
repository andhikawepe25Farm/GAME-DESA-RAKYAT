import React, { useState } from 'react';
import { ArrowRight, Shuffle, Sparkles } from 'lucide-react';
import { CharacterAppearance } from '../game/types';
import {
  ACCESSORY_OPTIONS,
  FACE_OPTIONS,
  FOOTWEAR_OPTIONS,
  HEADWEAR_OPTIONS,
  OUTFIT_OPTIONS,
  OUTFIT_PALETTE,
  SKIN_TONES,
} from '../game/villageData';
import { CharacterAvatarPreview } from './CharacterAvatarPreview';
import { soundEngine } from '../game/audio';

interface Props {
  initialCharacter: CharacterAppearance;
  onConfirm: (character: CharacterAppearance) => void;
  onBack?: () => void;
}

type CreatorTab = 'wajah' | 'kepala' | 'pakaian' | 'alat';

export const CharacterCreator: React.FC<Props> = ({
  initialCharacter,
  onConfirm,
  onBack,
}) => {
  const [char, setChar] = useState<CharacterAppearance>(initialCharacter);
  const [activeTab, setActiveTab] = useState<CreatorTab>('kepala');

  const randomize = () => {
    soundEngine.playTap();
    const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
    setChar((prev) => ({
      ...prev,
      skinTone: pick(SKIN_TONES).id,
      headwear: pick(HEADWEAR_OPTIONS).id,
      outfit: pick(OUTFIT_OPTIONS).id,
      outfitColor: pick(OUTFIT_PALETTE).hex,
      footwear: pick(FOOTWEAR_OPTIONS).id,
      face: pick(FACE_OPTIONS).id,
      accessory: pick(ACCESSORY_OPTIONS).id,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    soundEngine.playPickup();
    onConfirm({
      ...char,
      name: char.name.trim() || 'Warga Desa',
    });
  };

  return (
    <div className="min-h-screen w-full bg-[#F5EDD8] flex flex-col items-center justify-center p-4 md:p-6 overflow-y-auto">
      <div className="w-full max-w-5xl bg-[#FFFDF6] rounded-3xl border-2 border-[#C8B288] shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Live Character Stage */}
        <div className="lg:col-span-5 bg-[#E7F0DC] p-6 md:p-8 flex flex-col items-center justify-between border-b-2 lg:border-b-0 lg:border-r-2 border-[#C8B288]">
          <div className="w-full flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#5A6D45]">
                Langkah 1 dari 2
              </p>
              <h1 className="font-display text-2xl md:text-3xl font-bold text-[#2D2419]">
                Buat Karakter Desa
              </h1>
            </div>
            <button
              type="button"
              onClick={randomize}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FFFDF6] border border-[#B8A57E] text-[#3B2E1E] text-sm font-semibold hover:bg-[#F7EFE0] transition-colors cursor-pointer"
              aria-label="Acak dandanan karakter"
            >
              <Shuffle className="w-4 h-4" />
              <span>Acak</span>
            </button>
          </div>

          <div className="my-4 flex flex-col items-center justify-center">
            <div className="relative bg-[#F9F4E3] rounded-full p-5 border-2 border-[#D4C39A] shadow-inner">
              <CharacterAvatarPreview character={char} size={190} />
            </div>
            <p className="mt-3 text-base font-bold text-[#362717]">
              {char.name.trim() || 'Warga Desa'}
            </p>
            <p className="text-xs text-[#6B5A45]">
              Dandanan Khas Pedesaan Indonesia
            </p>
          </div>

          <div className="w-full">
            <label htmlFor="char-name-input" className="block text-sm font-bold text-[#3B2E1E] mb-1.5">
              Nama Karaktermu
            </label>
            <input
              id="char-name-input"
              type="text"
              maxLength={18}
              value={char.name}
              onChange={(e) => setChar((p) => ({ ...p, name: e.target.value }))}
              placeholder="Contoh: Raka, Sari, Budi"
              className="w-full px-4 py-2.5 rounded-xl bg-[#FFFDF6] border-2 border-[#C8B288] text-[#2B2118] font-semibold focus:outline-none focus:border-[#4E7A46]"
            />
          </div>
        </div>

        {/* Right: Traditional Wardrobe Controls */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 p-6 md:p-8 flex flex-col justify-between gap-5">
          <div>
            {/* Category Tabs */}
            <div className="flex flex-wrap gap-2 p-1.5 bg-[#EFE6CE] rounded-2xl mb-6" role="tablist">
              {(
                [
                  { id: 'kepala', label: 'Kepala & Topi' },
                  { id: 'pakaian', label: 'Busana Desa' },
                  { id: 'wajah', label: 'Kulit & Wajah' },
                  { id: 'alat', label: 'Alas & Alat' },
                ] as { id: CreatorTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  onClick={() => {
                    soundEngine.playTap();
                    setActiveTab(tab.id);
                  }}
                  className={`flex-1 min-w-[110px] py-2 px-3 rounded-xl text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'bg-[#4E7A46] text-white shadow-sm'
                      : 'text-[#4B3D2C] hover:bg-[#E5D8BA]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === 'kepala' && (
              <div className="space-y-4">
                <h2 className="text-sm font-bold text-[#5C4932] uppercase tracking-wide">
                  Penutup Kepala & Gaya Rambut
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {HEADWEAR_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playTap();
                        setChar((p) => ({ ...p, headwear: opt.id }));
                      }}
                      className={`py-3 px-3 rounded-xl border-2 text-sm font-semibold text-left transition-all cursor-pointer ${
                        char.headwear === opt.id
                          ? 'border-[#4E7A46] bg-[#E8F2E3] text-[#284723]'
                          : 'border-[#DDD0B3] bg-white text-[#3E3122] hover:border-[#B5A179]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'pakaian' && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-sm font-bold text-[#5C4932] uppercase tracking-wide mb-2.5">
                    Pakaian Adat & Sehari-hari Desa
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {OUTFIT_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playTap();
                          setChar((p) => ({ ...p, outfit: opt.id }));
                        }}
                        className={`py-3 px-3 rounded-xl border-2 text-sm font-semibold text-left transition-all cursor-pointer ${
                          char.outfit === opt.id
                            ? 'border-[#4E7A46] bg-[#E8F2E3] text-[#284723]'
                            : 'border-[#DDD0B3] bg-white text-[#3E3122] hover:border-[#B5A179]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h2 className="text-sm font-bold text-[#5C4932] uppercase tracking-wide mb-2.5">
                    Warna Kain
                  </h2>
                  <div className="flex flex-wrap gap-3">
                    {OUTFIT_PALETTE.map((col) => (
                      <button
                        key={col.hex}
                        type="button"
                        aria-label={`Warna ${col.label}`}
                        onClick={() => {
                          soundEngine.playTap();
                          setChar((p) => ({ ...p, outfitColor: col.hex }));
                        }}
                        className={`w-10 h-10 rounded-full border-4 transition-transform cursor-pointer ${
                          char.outfitColor === col.hex
                            ? 'border-[#2B2118] scale-110'
                            : 'border-[#E5D9BE] hover:scale-105'
                        }`}
                        style={{ backgroundColor: col.hex }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'wajah' && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-sm font-bold text-[#5C4932] uppercase tracking-wide mb-2.5">
                    Warna Kulit Nusantara
                  </h2>
                  <div className="grid grid-cols-2 gap-2.5">
                    {SKIN_TONES.map((tone) => (
                      <button
                        key={tone.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playTap();
                          setChar((p) => ({ ...p, skinTone: tone.id }));
                        }}
                        className={`flex items-center gap-3 py-2.5 px-3.5 rounded-xl border-2 text-sm font-semibold cursor-pointer ${
                          char.skinTone === tone.id
                            ? 'border-[#4E7A46] bg-[#E8F2E3] text-[#284723]'
                            : 'border-[#DDD0B3] bg-white text-[#3E3122]'
                        }`}
                      >
                        <span
                          className="w-6 h-6 rounded-full border border-[#3E2723]/30 shrink-0"
                          style={{ backgroundColor: tone.hex }}
                        />
                        <span>{tone.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h2 className="text-sm font-bold text-[#5C4932] uppercase tracking-wide mb-2.5">
                    Ekspresi Wajah
                  </h2>
                  <div className="grid grid-cols-2 gap-2.5">
                    {FACE_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playTap();
                          setChar((p) => ({ ...p, face: opt.id }));
                        }}
                        className={`py-2.5 px-3.5 rounded-xl border-2 text-sm font-semibold text-left cursor-pointer ${
                          char.face === opt.id
                            ? 'border-[#4E7A46] bg-[#E8F2E3] text-[#284723]'
                            : 'border-[#DDD0B3] bg-white text-[#3E3122]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'alat' && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-sm font-bold text-[#5C4932] uppercase tracking-wide mb-2.5">
                    Alas Kaki Tradisional
                  </h2>
                  <div className="grid grid-cols-3 gap-2.5">
                    {FOOTWEAR_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playTap();
                          setChar((p) => ({ ...p, footwear: opt.id }));
                        }}
                        className={`py-2.5 px-3 rounded-xl border-2 text-sm font-semibold text-center cursor-pointer ${
                          char.footwear === opt.id
                            ? 'border-[#4E7A46] bg-[#E8F2E3] text-[#284723]'
                            : 'border-[#DDD0B3] bg-white text-[#3E3122]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h2 className="text-sm font-bold text-[#5C4932] uppercase tracking-wide mb-2.5">
                    Perlengkapan Kerja Warga
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {ACCESSORY_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playTap();
                          setChar((p) => ({ ...p, accessory: opt.id }));
                        }}
                        className={`py-2.5 px-3 rounded-xl border-2 text-sm font-semibold text-left cursor-pointer ${
                          char.accessory === opt.id
                            ? 'border-[#4E7A46] bg-[#E8F2E3] text-[#284723]'
                            : 'border-[#DDD0B3] bg-white text-[#3E3122]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-[#E6DAC0] flex items-center justify-between gap-3">
            {onBack ? (
              <button
                type="button"
                onClick={onBack}
                className="px-4 py-2.5 rounded-xl border border-[#C8B288] text-[#4E3E2D] font-semibold hover:bg-[#F5EDD8] cursor-pointer"
              >
                Kembali
              </button>
            ) : (
              <div className="flex items-center gap-2 text-xs text-[#6B5A45]">
                <Sparkles className="w-4 h-4 text-[#4E7A46]" />
                <span>Siap tinggal di Desa Berkarya</span>
              </div>
            )}

            <button
              type="submit"
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[#4E7A46] hover:bg-[#3F6638] text-white font-bold shadow-md transition-colors cursor-pointer"
            >
              <span>Pilih Lokasi Rumah</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
