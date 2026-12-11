export type GamePhase = 'title' | 'creator' | 'house_select' | 'playing' | 'paused';

export type ZoneId = 'alun_alun' | 'pantai' | 'bukit' | 'dataran_rendah';

export type HouseLocation = 'bukit' | 'dataran_rendah' | 'pantai';

export type SkinToneId = 'sawo_matang' | 'kuning_langsat' | 'cokelat_hangat' | 'cerah_alami';

export type HairHeadwearId =
  | 'caping'
  | 'udeng_jawa'
  | 'kerudung_desa'
  | 'sanggul_konde'
  | 'rambut_pendek'
  | 'rambut_ikal'
  | 'peci_santai';

export type OutfitId =
  | 'kebaya_jarik'
  | 'lurik_jawa'
  | 'sarung_koko'
  | 'batik_pedesaan'
  | 'pangsi_hitam'
  | 'baju_kebun';

export type FootwearId = 'sandal_jepit' | 'bakiak_kayu' | 'nyeker';

export type FaceStyleId = 'ceria' | 'ramah' | 'kumis_tipis' | 'pipi_merona';

export type AccessoryId = 'none' | 'keranjang_bambu' | 'cangkul_kecil' | 'bakul_jamu' | 'jala_ikan';

export interface CharacterAppearance {
  name: string;
  skinTone: SkinToneId;
  headwear: HairHeadwearId;
  hairColor: string;
  outfit: OutfitId;
  outfitColor: string;
  footwear: FootwearId;
  face: FaceStyleId;
  accessory: AccessoryId;
}

export type CropId =
  | 'kopi'
  | 'mangga'
  | 'apel'
  | 'melon'
  | 'strawberry'
  | 'coklat'
  | 'padi'
  | 'jagung';

export type LivestockId = 'ayam' | 'kambing' | 'sapi';

export type FishId = 'udang' | 'lele' | 'nila' | 'gurame';

export type ProduceId =
  | CropId
  | 'telur_ayam'
  | 'susu_kambing'
  | 'susu_sapi'
  | FishId
  | 'kopi_tubruk'
  | 'gorengan'
  | 'nasi_uduk'
  | 'es_cendol';

export type PlotCategory = 'crop' | 'livestock' | 'aquaculture';

export interface BackyardPlot {
  id: string;
  zone: HouseLocation;
  category: PlotCategory;
  x: number;
  y: number;
  label: string;
  itemId: string | null; // CropId | LivestockId | FishId
  stage: number; // 0 = empty, 1 = planted/young, 2 = growing, 3 = ready to harvest
  wateredOrFed: boolean;
  lastUpdatedTick: number;
}

export interface InventoryEntry {
  id: ProduceId;
  count: number;
}

export interface MorningBriefing {
  day: number;
  weather: 'Cerah Berembun' | 'Pagi Hangat' | 'Angin Sepoi Pantai' | 'Sejuk Pegunungan';
  headline: string;
  message: string;
  hotCommodity: ProduceId;
  bonusMultiplier: number;
  tip: string;
}

export interface PlayerEntity {
  x: number;
  y: number;
  targetX: number | null;
  targetY: number | null;
  facing: 'left' | 'right';
  walkCycle: number;
  isDragging: boolean;
  dragOffsetY: number;
  squashX: number;
  squashY: number;
  emote: string | null;
  emoteTimer: number;
  heldItem: ProduceId | null;
}

export interface NpcEntity {
  id: string;
  name: string;
  role: string;
  zone: ZoneId;
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  facing: 'left' | 'right';
  isKepalaDesa?: boolean;
  outfitColor: string;
  hatType: 'peci_hitam' | 'caping' | 'kerudung' | 'udeng' | 'none';
  skinColor: string;
  speechText: string | null;
  speechTimer: number;
  patrolRadius: number;
  patrolPhase: number;
}

export interface WorldLandmark {
  id: string;
  zone: ZoneId;
  kind:
    | 'tugu_desa'
    | 'taman_desa'
    | 'masjid_jamik'
    | 'pohon_beringin'
    | 'warung'
    | 'pasar_rakyat'
    | 'kantor_kades'
    | 'rumah_pemain'
    | 'sawah_barat'
    | 'perahu_nelayan'
    | 'bukit_teh'
    | 'portal';
  name: string;
  subtitle: string;
  x: number;
  y: number;
  width: number;
  height: number;
  interactiveAction?: 'kades_info' | 'pasar' | 'warung' | 'bedug' | 'kentongan' | 'sit_beringin' | 'portal';
  targetZone?: ZoneId;
  warungId?: string;
}

export interface GameState {
  phase: GamePhase;
  day: number;
  timeOfDay: 'pagi' | 'siang' | 'sore';
  coins: number;
  currentZone: ZoneId;
  homeLocation: HouseLocation;
  character: CharacterAppearance;
  player: PlayerEntity;
  plots: BackyardPlot[];
  inventory: Partial<Record<ProduceId, number>>;
  morningBriefing: MorningBriefing;
  hasReadMorningInfoToday: boolean;
  activeModal:
    | null
    | { type: 'kades_info' }
    | { type: 'pasar' }
    | { type: 'warung'; warungId: string; title: string }
    | { type: 'map' }
    | { type: 'plot_picker'; plotId: string };
  soundMuted: boolean;
  totalHarvested: number;
}
