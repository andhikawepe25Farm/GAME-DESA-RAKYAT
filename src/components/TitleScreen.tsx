import React, { useEffect } from 'react';
import { Play, RotateCcw } from 'lucide-react';

interface Props {
  hasSavedGame: boolean;
  savedName?: string;
  onStartNew: () => void;
  onContinue?: () => void;
}

export const TitleScreen: React.FC<Props> = ({
  hasSavedGame,
  savedName,
  onStartNew,
  onContinue,
}) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (hasSavedGame && onContinue) {
          onContinue();
        } else {
          onStartNew();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hasSavedGame, onContinue, onStartNew]);

  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between pointer-events-none p-5 md:p-8">
      {/* Upper calm negative-space region: plaque & primary CTA positioned cleanly at top-left */}
      <div className="flex flex-col items-start max-w-md pointer-events-auto bg-[#FFFDF6]/90 border-2 border-[#6E4424] rounded-3xl p-4 md:p-5 shadow-xl">
        {/* Custom Inline SVG Carved Wood Village Plaque Emblem */}
        <svg
          viewBox="0 0 580 150"
          className="w-full drop-shadow-sm"
          role="img"
          aria-label="Desa Berkarya"
        >
          {/* Carved Timber Plaque */}
          <rect
            x="10"
            y="10"
            width="560"
            height="130"
            rx="24"
            fill="#6E4424"
            stroke="#362316"
            strokeWidth="5"
          />
          <rect
            x="22"
            y="22"
            width="536"
            height="106"
            rx="16"
            fill="#F6E9CB"
            stroke="#9C6B3B"
            strokeWidth="3"
          />

          {/* Decorative Rice Stalks Left & Right */}
          <path d="M44 96 Q50 66 68 50" fill="none" stroke="#4E7A46" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="58" cy="60" r="4" fill="#D9A82E" />
          <circle cx="66" cy="52" r="4" fill="#D9A82E" />
          <circle cx="52" cy="72" r="4" fill="#D9A82E" />

          <path d="M536 96 Q530 66 512 50" fill="none" stroke="#4E7A46" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="522" cy="60" r="4" fill="#D9A82E" />
          <circle cx="514" cy="52" r="4" fill="#D9A82E" />
          <circle cx="528" cy="72" r="4" fill="#D9A82E" />

          <text
            x="290"
            y="78"
            textAnchor="middle"
            fill="#2D2014"
            fontFamily="'Fraunces', Georgia, serif"
            fontWeight="800"
            fontSize="43"
            letterSpacing="1.5"
          >
            DESA BERKARYA
          </text>
          <text
            x="290"
            y="106"
            textAnchor="middle"
            fill="#5E4A34"
            fontFamily="'Plus Jakarta Sans', sans-serif"
            fontWeight="700"
            fontSize="14.5"
            letterSpacing="0.8"
          >
            DUNIA PEDESAAN TRADISIONAL · BEBAS KENDARAAN
          </text>
        </svg>

        {/* Primary Menu Actions (<= 2 actions) */}
        <div className="mt-4 w-full flex flex-wrap items-center gap-2.5">
          {hasSavedGame && onContinue ? (
            <>
              <button
                type="button"
                data-start="true"
                onClick={onContinue}
                className="flex-1 flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[#4E7A46] hover:bg-[#3F6638] text-white font-bold text-base border-2 border-[#2A4725] shadow-md transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Lanjutkan ({savedName || 'Warga'})</span>
              </button>
              <button
                type="button"
                onClick={onStartNew}
                className="flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl bg-[#FFFDF6] hover:bg-[#F5E9CE] text-[#3B2E1E] font-bold text-sm border-2 border-[#7A5736] shadow-sm transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Warga Baru</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              data-start="true"
              onClick={onStartNew}
              className="w-full flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl bg-[#4E7A46] hover:bg-[#3F6638] text-white font-bold text-lg border-2 border-[#2A4725] shadow-md transition-transform active:scale-95 cursor-pointer"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>Mulai Bermain</span>
            </button>
          )}
        </div>
      </div>

      {/* Bottom Safe Margin Control Hint (flat, borderless single line) */}
      <div className="text-center pb-0.5">
        <p className="inline-block px-3 py-1 rounded-lg bg-[#2B2118]/75 text-xs md:text-sm font-semibold text-[#FFFDF6]">
          Seret Karakter · Klik Jalan Tanah · WASD Gerak · Klik Bangunan & Lahan untuk Berinteraksi · Esc Jeda
        </p>
      </div>
    </div>
  );
};
