import React from 'react';
import { CharacterAppearance } from '../game/types';
import { SKIN_TONES } from '../game/villageData';

interface Props {
  character: CharacterAppearance;
  size?: number;
  className?: string;
}

export const CharacterAvatarPreview: React.FC<Props> = ({
  character,
  size = 200,
  className = '',
}) => {
  const skinHex = SKIN_TONES.find((s) => s.id === character.skinTone)?.hex ?? '#C68B59';
  const outfitColor = character.outfitColor;
  const outline = '#362316';

  return (
    <svg
      width={size}
      height={size * 1.15}
      viewBox="0 0 180 210"
      className={className}
      aria-label={`Pratinjau karakter ${character.name || 'Warga Desa'}`}
    >
      {/* Ground Shadow */}
      <ellipse cx="90" cy="192" rx="46" ry="10" fill="rgba(45, 32, 20, 0.18)" />

      {/* Accessory Behind/Side */}
      {character.accessory === 'bakul_jamu' && (
        <g transform="translate(124, 96)">
          <path d="M0 10 Q14 0 26 10 L22 44 Q12 50 2 44 Z" fill="#C69553" stroke={outline} strokeWidth="3" />
          <line x1="2" y1="22" x2="24" y2="22" stroke={outline} strokeWidth="2" />
          <line x1="3" y1="34" x2="23" y2="34" stroke={outline} strokeWidth="2" />
          <circle cx="9" cy="6" r="5" fill="#E39A3B" stroke={outline} strokeWidth="2" />
          <circle cx="18" cy="7" r="5" fill="#7CA850" stroke={outline} strokeWidth="2" />
        </g>
      )}

      {/* Legs & Footwear */}
      <g>
        <rect x="66" y="148" width="16" height="32" rx="8" fill={skinHex} stroke={outline} strokeWidth="3" />
        <rect x="98" y="148" width="16" height="32" rx="8" fill={skinHex} stroke={outline} strokeWidth="3" />

        {character.footwear === 'sandal_jepit' && (
          <>
            <rect x="61" y="176" width="24" height="10" rx="5" fill="#2E7D8B" stroke={outline} strokeWidth="2.5" />
            <rect x="95" y="176" width="24" height="10" rx="5" fill="#2E7D8B" stroke={outline} strokeWidth="2.5" />
          </>
        )}
        {character.footwear === 'bakiak_kayu' && (
          <>
            <rect x="60" y="175" width="26" height="12" rx="4" fill="#9E5E32" stroke={outline} strokeWidth="2.5" />
            <rect x="94" y="175" width="26" height="12" rx="4" fill="#9E5E32" stroke={outline} strokeWidth="2.5" />
            <rect x="65" y="173" width="15" height="5" rx="2" fill="#C93B2B" stroke={outline} strokeWidth="2" />
            <rect x="100" y="173" width="15" height="5" rx="2" fill="#C93B2B" stroke={outline} strokeWidth="2" />
          </>
        )}
        {character.footwear === 'nyeker' && (
          <>
            <ellipse cx="73" cy="182" rx="10" ry="6" fill={skinHex} stroke={outline} strokeWidth="2.5" />
            <ellipse cx="107" cy="182" rx="10" ry="6" fill={skinHex} stroke={outline} strokeWidth="2.5" />
          </>
        )}
      </g>

      {/* Lower Garment (Sarung / Jarik / Celana) */}
      {(character.outfit === 'kebaya_jarik' || character.outfit === 'sarung_koko') ? (
        <g>
          <path
            d="M54 128 L126 128 L123 166 Q90 172 57 166 Z"
            fill={character.outfit === 'kebaya_jarik' ? '#704427' : '#325243'}
            stroke={outline}
            strokeWidth="3"
          />
          {/* Batik/Sarung weave lines */}
          <line x1="60" y1="142" x2="120" y2="142" stroke="#E8C27A" strokeWidth="2" opacity="0.65" />
          <line x1="59" y1="154" x2="121" y2="154" stroke="#E8C27A" strokeWidth="2" opacity="0.65" />
        </g>
      ) : (
        <g>
          <rect x="57" y="128" width="66" height="32" rx="10" fill={character.outfit === 'pangsi_hitam' ? '#242729' : '#4A3B31'} stroke={outline} strokeWidth="3" />
        </g>
      )}

      {/* Arms */}
      <rect x="38" y="96" width="18" height="40" rx="9" transform="rotate(14 47 96)" fill={outfitColor} stroke={outline} strokeWidth="3" />
      <circle cx="41" cy="134" r="8" fill={skinHex} stroke={outline} strokeWidth="3" />

      <rect x="124" y="96" width="18" height="40" rx="9" transform="rotate(-14 133 96)" fill={outfitColor} stroke={outline} strokeWidth="3" />
      <circle cx="139" cy="134" r="8" fill={skinHex} stroke={outline} strokeWidth="3" />

      {/* Torso / Outfit */}
      <rect x="52" y="92" width="76" height="48" rx="22" fill={outfitColor} stroke={outline} strokeWidth="3" />

      {/* Outfit Details */}
      {character.outfit === 'lurik_jawa' && (
        <g opacity="0.55">
          <line x1="66" y1="95" x2="66" y2="137" stroke="#2D1E12" strokeWidth="3" />
          <line x1="78" y1="93" x2="78" y2="138" stroke="#2D1E12" strokeWidth="3" />
          <line x1="90" y1="93" x2="90" y2="138" stroke="#E5C89B" strokeWidth="3" />
          <line x1="102" y1="93" x2="102" y2="138" stroke="#2D1E12" strokeWidth="3" />
          <line x1="114" y1="95" x2="114" y2="137" stroke="#2D1E12" strokeWidth="3" />
        </g>
      )}
      {character.outfit === 'kebaya_jarik' && (
        <path d="M74 93 L90 120 L106 93" fill="#F2DFC4" stroke={outline} strokeWidth="2.5" />
      )}
      {character.outfit === 'batik_pedesaan' && (
        <g fill="#F4D390" opacity="0.7">
          <circle cx="72" cy="112" r="4" />
          <circle cx="108" cy="112" r="4" />
          <circle cx="90" cy="122" r="4" />
          <circle cx="90" cy="104" r="3" />
        </g>
      )}
      {character.outfit === 'sarung_koko' && (
        <line x1="90" y1="94" x2="90" y2="128" stroke="#EFE6D5" strokeWidth="3" />
      )}
      {character.outfit === 'baju_kebun' && (
        <g>
          <rect x="64" y="108" width="14" height="12" rx="3" fill="rgba(255,255,255,0.22)" stroke={outline} strokeWidth="2" />
          <rect x="102" y="108" width="14" height="12" rx="3" fill="rgba(255,255,255,0.22)" stroke={outline} strokeWidth="2" />
        </g>
      )}

      {/* Hand Accessories */}
      {character.accessory === 'keranjang_bambu' && (
        <g transform="translate(18, 122)">
          <path d="M6 12 Q22 2 38 12" fill="none" stroke="#8B5E34" strokeWidth="3.5" />
          <path d="M4 12 L40 12 L34 36 Q22 40 10 36 Z" fill="#D4A359" stroke={outline} strokeWidth="3" />
          <line x1="8" y1="22" x2="36" y2="22" stroke={outline} strokeWidth="2" />
        </g>
      )}
      {character.accessory === 'cangkul_kecil' && (
        <g transform="translate(132, 74)">
          <rect x="6" y="12" width="7" height="72" rx="3.5" fill="#9E6A3B" stroke={outline} strokeWidth="2.5" />
          <path d="M-4 12 L22 12 L18 24 L2 24 Z" fill="#8C979A" stroke={outline} strokeWidth="2.5" />
        </g>
      )}
      {character.accessory === 'jala_ikan' && (
        <g transform="translate(128, 78)">
          <rect x="8" y="20" width="6" height="65" rx="3" fill="#8F5D34" stroke={outline} strokeWidth="2.5" />
          <ellipse cx="11" cy="14" rx="14" ry="11" fill="rgba(255,255,255,0.55)" stroke={outline} strokeWidth="2.5" />
        </g>
      )}

      {/* Head (Chunky Toca Boca Circle) */}
      <g>
        {/* Hair/Kerudung base behind head */}
        {character.headwear === 'kerudung_desa' && (
          <path
            d="M44 74 Q44 26 90 26 Q136 26 136 74 L132 110 Q90 120 48 110 Z"
            fill={outfitColor}
            stroke={outline}
            strokeWidth="3"
          />
        )}
        {character.headwear === 'sanggul_konde' && (
          <circle cx="90" cy="24" r="17" fill="#2B2118" stroke={outline} strokeWidth="3" />
        )}

        {/* Ears */}
        <circle cx="48" cy="70" r="9" fill={skinHex} stroke={outline} strokeWidth="3" />
        <circle cx="132" cy="70" r="9" fill={skinHex} stroke={outline} strokeWidth="3" />

        {/* Head Circle */}
        <circle cx="90" cy="66" r="40" fill={skinHex} stroke={outline} strokeWidth="3.5" />

        {/* Hair / Fringe */}
        {character.headwear !== 'kerudung_desa' && (
          <path
            d="M52 56 Q62 28 90 28 Q118 28 128 56 Q108 42 90 48 Q72 42 52 56 Z"
            fill={character.hairColor}
            stroke={outline}
            strokeWidth="2.5"
          />
        )}
        {character.headwear === 'rambut_ikal' && (
          <g fill={character.hairColor} stroke={outline} strokeWidth="2.5">
            <circle cx="56" cy="40" r="10" />
            <circle cx="72" cy="28" r="11" />
            <circle cx="90" cy="25" r="12" />
            <circle cx="108" cy="28" r="11" />
            <circle cx="124" cy="40" r="10" />
          </g>
        )}

        {/* Eyes (Toca Boca glossy circles) */}
        <circle cx="74" cy="66" r="5.5" fill="#231810" />
        <circle cx="106" cy="66" r="5.5" fill="#231810" />
        <circle cx="72.5" cy="64" r="2" fill="#FFFFFF" />
        <circle cx="104.5" cy="64" r="2" fill="#FFFFFF" />

        {/* Cheeks */}
        <ellipse
          cx="62"
          cy="76"
          rx="7"
          ry="4.2"
          fill={character.face === 'pipi_merona' ? '#E86A6A' : '#E28A78'}
          opacity={character.face === 'pipi_merona' ? 0.72 : 0.45}
        />
        <ellipse
          cx="118"
          cy="76"
          rx="7"
          ry="4.2"
          fill={character.face === 'pipi_merona' ? '#E86A6A' : '#E28A78'}
          opacity={character.face === 'pipi_merona' ? 0.72 : 0.45}
        />

        {/* Mouth / Mustache */}
        {character.face === 'kumis_tipis' && (
          <path d="M77 79 Q84 74 90 78 Q96 74 103 79" fill="none" stroke="#2B2118" strokeWidth="3.5" strokeLinecap="round" />
        )}
        {character.face === 'ceria' ? (
          <path d="M79 81 Q90 92 101 81 Z" fill="#C94A4A" stroke={outline} strokeWidth="2.2" />
        ) : (
          <path d="M80 82 Q90 90 100 82" fill="none" stroke={outline} strokeWidth="3" strokeLinecap="round" />
        )}

        {/* Headwear */}
        {character.headwear === 'caping' && (
          <g>
            <path d="M28 45 L90 10 L152 45 Q90 54 28 45 Z" fill="#D8B36A" stroke={outline} strokeWidth="3.2" />
            <line x1="65" y1="25" x2="48" y2="45" stroke="#B68B42" strokeWidth="2" />
            <line x1="90" y1="12" x2="90" y2="47" stroke="#B68B42" strokeWidth="2" />
            <line x1="115" y1="25" x2="132" y2="45" stroke="#B68B42" strokeWidth="2" />
          </g>
        )}
        {character.headwear === 'udeng_jawa' && (
          <g>
            <path d="M49 52 Q90 22 131 52 L127 36 Q90 22 53 36 Z" fill="#7D4E2D" stroke={outline} strokeWidth="3" />
            <circle cx="90" cy="34" r="7" fill="#9E6A3B" stroke={outline} strokeWidth="2.5" />
          </g>
        )}
        {character.headwear === 'peci_santai' && (
          <path d="M54 44 L58 20 Q90 14 122 20 L126 44 Q90 38 54 44 Z" fill="#232528" stroke={outline} strokeWidth="3" />
        )}
        {character.headwear === 'kerudung_desa' && (
          <path d="M49 56 Q90 26 131 56 Q126 26 90 24 Q54 26 49 56 Z" fill={outfitColor} stroke={outline} strokeWidth="3" />
        )}
      </g>
    </svg>
  );
};
