import {
  AccessoryId,
  BackyardPlot,
  CharacterAppearance,
  CropId,
  FaceStyleId,
  FishId,
  FootwearId,
  HairHeadwearId,
  HouseLocation,
  LivestockId,
  NpcEntity,
  OutfitId,
  ProduceId,
  SkinToneId,
  WorldLandmark,
  ZoneId,
} from './types';

export const WORLD_WIDTH = 1400;
export const WORLD_HEIGHT = 900;

export const SKIN_TONES: { id: SkinToneId; label: string; hex: string }[] = [
  { id: 'sawo_matang', label: 'Sawo Matang', hex: '#C68B59' },
  { id: 'kuning_langsat', label: 'Kuning Langsat', hex: '#E5B88B' },
  { id: 'cokelat_hangat', label: 'Cokelat Hangat', hex: '#9E643B' },
  { id: 'cerah_alami', label: 'Cerah Alami', hex: '#F1CBA8' },
];

export const HEADWEAR_OPTIONS: { id: HairHeadwearId; label: string }[] = [
  { id: 'caping', label: 'Caping Bambu' },
  { id: 'udeng_jawa', label: 'Udeng / Iket' },
  { id: 'kerudung_desa', label: 'Kerudung Desa' },
  { id: 'sanggul_konde', label: 'Sanggul Konde' },
  { id: 'peci_santai', label: 'Peci Santai' },
  { id: 'rambut_pendek', label: 'Rambut Pendek' },
  { id: 'rambut_ikal', label: 'Rambut Ikal' },
];

export const OUTFIT_OPTIONS: { id: OutfitId; label: string; defaultColor: string }[] = [
  { id: 'kebaya_jarik', label: 'Kebaya & Jarik', defaultColor: '#B84A39' },
  { id: 'lurik_jawa', label: 'Baju Lurik Desa', defaultColor: '#6D5239' },
  { id: 'sarung_koko', label: 'Baju Koko & Sarung', defaultColor: '#3B6E5C' },
  { id: 'batik_pedesaan', label: 'Batik Pedesaan', defaultColor: '#8B4E2F' },
  { id: 'pangsi_hitam', label: 'Pangsi Tradisional', defaultColor: '#313638' },
  { id: 'baju_kebun', label: 'Kemeja Tani', defaultColor: '#4E7A46' },
];

export const OUTFIT_PALETTE: { label: string; hex: string }[] = [
  { label: 'Merah Terakota', hex: '#B84A39' },
  { label: 'Hijau Daun', hex: '#4E7A46' },
  { label: 'Cokelat Sogan', hex: '#7A5230' },
  { label: 'Biru Indigo', hex: '#2E5A7B' },
  { label: 'Kuning Kunyit', hex: '#C78D28' },
  { label: 'Arang Pedesaan', hex: '#313638' },
];

export const FOOTWEAR_OPTIONS: { id: FootwearId; label: string }[] = [
  { id: 'sandal_jepit', label: 'Sandal Jepit' },
  { id: 'bakiak_kayu', label: 'Bakiak Kayu' },
  { id: 'nyeker', label: 'Nyeker (Alami)' },
];

export const FACE_OPTIONS: { id: FaceStyleId; label: string }[] = [
  { id: 'ceria', label: 'Senyum Ceria' },
  { id: 'ramah', label: 'Tatap Ramah' },
  { id: 'pipi_merona', label: 'Pipi Merona' },
  { id: 'kumis_tipis', label: 'Kumis Tipis' },
];

export const ACCESSORY_OPTIONS: { id: AccessoryId; label: string }[] = [
  { id: 'keranjang_bambu', label: 'Keranjang Bambu' },
  { id: 'cangkul_kecil', label: 'Cangkul Kebun' },
  { id: 'bakul_jamu', label: 'Bakul Jamu' },
  { id: 'jala_ikan', label: 'Jala Ikan' },
  { id: 'none', label: 'Tanpa Alat' },
];

export const DEFAULT_CHARACTER: CharacterAppearance = {
  name: 'Raka',
  skinTone: 'sawo_matang',
  headwear: 'caping',
  hairColor: '#2B2118',
  outfit: 'lurik_jawa',
  outfitColor: '#7A5230',
  footwear: 'sandal_jepit',
  face: 'ceria',
  accessory: 'keranjang_bambu',
};

export interface ProduceCatalogItem {
  id: ProduceId;
  name: string;
  shortName: string;
  category: 'kebun' | 'sawah' | 'ternak' | 'tambak' | 'warung';
  sellPrice: number;
  buyPrice?: number;
  color: string;
  accent: string;
  shortDesc: string;
}

export const PRODUCE_CATALOG: Record<ProduceId, ProduceCatalogItem> = {
  kopi: {
    id: 'kopi',
    name: 'Biji Kopi Bukit',
    shortName: 'Kopi',
    category: 'kebun',
    sellPrice: 28,
    color: '#5B3420',
    accent: '#C94A38',
    shortDesc: 'Biji kopi arabika aromatik dari lereng bukit.',
  },
  mangga: {
    id: 'mangga',
    name: 'Mangga Harum Manis',
    shortName: 'Mangga',
    category: 'kebun',
    sellPrice: 24,
    color: '#E69F22',
    accent: '#599E38',
    shortDesc: 'Buah mangga matang manis dari kebun bukit.',
  },
  apel: {
    id: 'apel',
    name: 'Apel Pegunungan',
    shortName: 'Apel',
    category: 'kebun',
    sellPrice: 26,
    color: '#D44235',
    accent: '#78A842',
    shortDesc: 'Apel segar renyah khas dataran tinggi.',
  },
  melon: {
    id: 'melon',
    name: 'Melon Hijau Manis',
    shortName: 'Melon',
    category: 'kebun',
    sellPrice: 30,
    color: '#7BB661',
    accent: '#E3F0C2',
    shortDesc: 'Melon bulat berdaging manis berair.',
  },
  strawberry: {
    id: 'strawberry',
    name: 'Stroberi Segar',
    shortName: 'Stroberi',
    category: 'kebun',
    sellPrice: 32,
    color: '#DF3B4A',
    accent: '#4C9A48',
    shortDesc: 'Stroberi merah cerah dari udara sejuk bukit.',
  },
  coklat: {
    id: 'coklat',
    name: 'Buah Kakao / Coklat',
    shortName: 'Coklat',
    category: 'kebun',
    sellPrice: 34,
    color: '#8C4B28',
    accent: '#D98C36',
    shortDesc: 'Kakao pilihan untuk olahan coklat tradisional.',
  },
  padi: {
    id: 'padi',
    name: 'Gabah Padi Organik',
    shortName: 'Padi',
    category: 'sawah',
    sellPrice: 22,
    color: '#E0B83E',
    accent: '#82A642',
    shortDesc: 'Padi menguning dari terasering sawah desa.',
  },
  jagung: {
    id: 'jagung',
    name: 'Jagung Manis',
    shortName: 'Jagung',
    category: 'sawah',
    sellPrice: 20,
    color: '#F0C42A',
    accent: '#5C9C3E',
    shortDesc: 'Tongkol jagung keemasan segar dipetik.',
  },
  telur_ayam: {
    id: 'telur_ayam',
    name: 'Telur Ayam Kampung',
    shortName: 'Telur',
    category: 'ternak',
    sellPrice: 18,
    color: '#EED6B8',
    accent: '#C48F5A',
    shortDesc: 'Telur ayam kampung segar dari kandang bambu.',
  },
  susu_kambing: {
    id: 'susu_kambing',
    name: 'Susu Kambing Etawa',
    shortName: 'Susu Kambing',
    category: 'ternak',
    sellPrice: 32,
    color: '#F7F5EE',
    accent: '#7A5E42',
    shortDesc: 'Susu kambing murni bergizi tinggi.',
  },
  susu_sapi: {
    id: 'susu_sapi',
    name: 'Susu Sapi Segar',
    shortName: 'Susu Sapi',
    category: 'ternak',
    sellPrice: 38,
    color: '#FFFDF7',
    accent: '#4A3B31',
    shortDesc: 'Susu sapi perah segar dari padang rumput.',
  },
  udang: {
    id: 'udang',
    name: 'Udang Tambak Segar',
    shortName: 'Udang',
    category: 'tambak',
    sellPrice: 36,
    color: '#E67252',
    accent: '#F7B094',
    shortDesc: 'Udang panen tambak air payau pantai.',
  },
  lele: {
    id: 'lele',
    name: 'Ikan Lele Segar',
    shortName: 'Lele',
    category: 'tambak',
    sellPrice: 24,
    color: '#4F5A54',
    accent: '#919D96',
    shortDesc: 'Ikan lele gurih budidaya kolam warga.',
  },
  nila: {
    id: 'nila',
    name: 'Ikan Nila Merah',
    shortName: 'Nila',
    category: 'tambak',
    sellPrice: 28,
    color: '#E36B44',
    accent: '#F5BA8C',
    shortDesc: 'Nila merah sehat dari kolam air jernih.',
  },
  gurame: {
    id: 'gurame',
    name: 'Ikan Gurame Besar',
    shortName: 'Gurame',
    category: 'tambak',
    sellPrice: 40,
    color: '#737D6B',
    accent: '#C2C9B6',
    shortDesc: 'Gurame pilihan favorit warung makan desa.',
  },
  kopi_tubruk: {
    id: 'kopi_tubruk',
    name: 'Kopi Tubruk Hangat',
    shortName: 'Kopi Tubruk',
    category: 'warung',
    sellPrice: 10,
    buyPrice: 12,
    color: '#472B1B',
    accent: '#C9A27A',
    shortDesc: 'Seduhan kopi tubruk khas warung alun-alun.',
  },
  gorengan: {
    id: 'gorengan',
    name: 'Tempe Mendoan & Bakwan',
    shortName: 'Gorengan',
    category: 'warung',
    sellPrice: 8,
    buyPrice: 10,
    color: '#D99B38',
    accent: '#F7DC88',
    shortDesc: 'Gorengan hangat renyah teman ngobrol pagi.',
  },
  nasi_uduk: {
    id: 'nasi_uduk',
    name: 'Nasi Uduk Daun Pisang',
    shortName: 'Nasi Uduk',
    category: 'warung',
    sellPrice: 14,
    buyPrice: 16,
    color: '#E9E2CE',
    accent: '#598A42',
    shortDesc: 'Nasi uduk gurih dengan sambal dan tempe orek.',
  },
  es_cendol: {
    id: 'es_cendol',
    name: 'Es Cendol Dawet',
    shortName: 'Es Dawet',
    category: 'warung',
    sellPrice: 10,
    buyPrice: 12,
    color: '#5AA85A',
    accent: '#8D5128',
    shortDesc: 'Dawet ayu gula aren segar pelepas dahaga.',
  },
};

export const BUKIT_CROPS: { id: CropId; label: string; isSawah?: boolean }[] = [
  { id: 'kopi', label: 'Kebun Kopi' },
  { id: 'mangga', label: 'Kebun Mangga' },
  { id: 'apel', label: 'Kebun Apel' },
  { id: 'melon', label: 'Kebun Melon' },
  { id: 'strawberry', label: 'Kebun Stroberi' },
  { id: 'coklat', label: 'Kebun Coklat' },
  { id: 'padi', label: 'Sawah Padi', isSawah: true },
  { id: 'jagung', label: 'Ladang Jagung', isSawah: true },
];

export const DATARAN_LIVESTOCK: { id: LivestockId; label: string; produce: ProduceId }[] = [
  { id: 'ayam', label: 'Peternakan Ayam', produce: 'telur_ayam' },
  { id: 'kambing', label: 'Peternakan Kambing', produce: 'susu_kambing' },
  { id: 'sapi', label: 'Peternakan Sapi', produce: 'susu_sapi' },
];

export const PANTAI_FISH: { id: FishId; label: string }[] = [
  { id: 'udang', label: 'Tambak Udang' },
  { id: 'lele', label: 'Kolam Lele' },
  { id: 'nila', label: 'Kolam Nila' },
  { id: 'gurame', label: 'Kolam Gurame' },
];

export const ZONE_METADATA: Record<
  ZoneId,
  {
    name: string;
    shortName: string;
    cardinalHint: string;
    description: string;
    skyTop: string;
    skyBottom: string;
    groundBase: string;
  }
> = {
  alun_alun: {
    name: 'Alun-Alun Desa Berkarya',
    shortName: 'Alun-Alun',
    cardinalHint: 'Pusat Desa',
    description:
      'Pusat perekonomian warga bebas kendaraan dengan Tugu Desa di tengah taman, Masjid Jamik di barat, 2 Pohon Beringin di selatan, Warung-warung warga, Pasar Rakyat di timur, dan Kantor Kepala Desa di utara.',
    skyTop: '#AEE1F9',
    skyBottom: '#E6F5DA',
    groundBase: '#78A852',
  },
  bukit: {
    name: 'Perbukitan & Sawah Terasering',
    shortName: 'Perbukitan',
    cardinalHint: 'Utara Alun-Alun',
    description:
      'Dataran tinggi sejuk di utara desa. Belakang rumah dapat ditanami Kebun Kopi, Mangga, Apel, Melon, Stroberi, Coklat, serta Sawah Padi dan Jagung.',
    skyTop: '#9CD8F5',
    skyBottom: '#DFF3E4',
    groundBase: '#699B49',
  },
  pantai: {
    name: 'Pesisir Pantai Selatan',
    shortName: 'Pantai',
    cardinalHint: 'Selatan Alun-Alun',
    description:
      'Pantai tradisional tenang tanpa perahu bermotor di selatan alun-alun. Belakang rumah cocok untuk memelihara Udang, Lele, Nila, dan Gurame.',
    skyTop: '#93D9FA',
    skyBottom: '#F5ECD2',
    groundBase: '#E3CA96',
  },
  dataran_rendah: {
    name: 'Dataran Rendah & Padang Ternak',
    shortName: 'Dataran Rendah',
    cardinalHint: 'Barat Alun-Alun',
    description:
      'Hamparan rumput hijau subur di sisi barat setelah sawah. Tersedia lahan luas di belakang rumah untuk membangun peternakan Ayam, Kambing, dan Sapi.',
    skyTop: '#AEDFF7',
    skyBottom: '#EAF5D8',
    groundBase: '#7EB356',
  },
};

export const HOUSE_LOCATION_CARDS: {
  id: HouseLocation;
  title: string;
  subtitle: string;
  direction: string;
  highlights: string[];
  accentHex: string;
}[] = [
  {
    id: 'bukit',
    title: 'Rumah Perbukitan',
    subtitle: 'Sebelah Utara Desa',
    direction: 'Utara Alun-Alun',
    highlights: [
      'Kebun Kopi, Mangga, Apel, Melon, Stroberi & Coklat',
      'Sawah Padi dan Ladang Jagung di lereng belakang',
      'Udara sejuk berkabut tipis dengan jalan tanah setapak',
    ],
    accentHex: '#4E7A46',
  },
  {
    id: 'dataran_rendah',
    title: 'Rumah Dataran Rendah',
    subtitle: 'Sebelah Barat Desa',
    direction: 'Barat Alun-Alun',
    highlights: [
      'Lahan luas belakang rumah untuk peternakan',
      'Bisa membangun kandang Ayam, Kambing, dan Sapi',
      'Dekat hamparan sawah barat & Masjid Jamik',
    ],
    accentHex: '#9E643B',
  },
  {
    id: 'pantai',
    title: 'Rumah Pesisir Pantai',
    subtitle: 'Sebelah Selatan Desa',
    direction: 'Selatan Alun-Alun',
    highlights: [
      'Tambak & kolam belakang rumah tepi laut',
      'Bisa memelihara Udang, Lele, Nila, dan Gurame',
      'Deburan ombak tenang & perahu layar tradisional',
    ],
    accentHex: '#2E7D8B',
  },
];

export const LANDMARKS: WorldLandmark[] = [
  // ======================== 1. ALUN-ALUN (CENTER) ========================
  {
    id: 'taman_desa',
    zone: 'alun_alun',
    kind: 'taman_desa',
    name: 'Taman Desa',
    subtitle: 'Ruang Terbuka Hijau Warga',
    x: 700,
    y: 470,
    width: 300,
    height: 190,
  },
  {
    id: 'tugu_desa',
    zone: 'alun_alun',
    kind: 'tugu_desa',
    name: 'Tugu Desa Berkarya',
    subtitle: 'Monumen Pusat Alun-Alun',
    x: 700,
    y: 445,
    width: 78,
    height: 118,
  },
  {
    id: 'kantor_kades',
    zone: 'alun_alun',
    kind: 'kantor_kades',
    name: 'Kantor Kepala Desa',
    subtitle: 'Utara Alun-Alun · Informasi Pagi',
    x: 700,
    y: 170,
    width: 220,
    height: 130,
    interactiveAction: 'kades_info',
  },
  {
    id: 'masjid_jamik',
    zone: 'alun_alun',
    kind: 'masjid_jamik',
    name: 'Masjid Jamik Desa',
    subtitle: 'Barat Alun-Alun · Klik untuk Tabuh Bedug',
    x: 265,
    y: 400,
    width: 210,
    height: 165,
    interactiveAction: 'bedug',
  },
  {
    id: 'sawah_barat_edge',
    zone: 'alun_alun',
    kind: 'sawah_barat',
    name: 'Sawah Barat',
    subtitle: 'Arah Barat Alun-Alun',
    x: 95,
    y: 620,
    width: 150,
    height: 110,
  },
  {
    id: 'pasar_rakyat',
    zone: 'alun_alun',
    kind: 'pasar_rakyat',
    name: 'Pasar Rakyat Desa',
    subtitle: 'Timur Alun-Alun · Jual Hasil Panen',
    x: 1185,
    y: 430,
    width: 230,
    height: 160,
    interactiveAction: 'pasar',
  },
  {
    id: 'beringin_kiri',
    zone: 'alun_alun',
    kind: 'pohon_beringin',
    name: 'Pohon Beringin Barat Daya',
    subtitle: 'Selatan Taman Alun-Alun',
    x: 595,
    y: 668,
    width: 145,
    height: 150,
    interactiveAction: 'sit_beringin',
  },
  {
    id: 'beringin_kanan',
    zone: 'alun_alun',
    kind: 'pohon_beringin',
    name: 'Pohon Beringin Tenggara',
    subtitle: 'Selatan Taman Alun-Alun',
    x: 805,
    y: 668,
    width: 145,
    height: 150,
    interactiveAction: 'sit_beringin',
  },
  {
    id: 'warung_kopi',
    zone: 'alun_alun',
    kind: 'warung',
    name: 'Warung Kopi & Gorengan Mbok Darmi',
    subtitle: 'Jajanan Pagi Hangat',
    x: 470,
    y: 295,
    width: 125,
    height: 92,
    interactiveAction: 'warung',
    warungId: 'warung_kopi',
  },
  {
    id: 'warung_soto',
    zone: 'alun_alun',
    kind: 'warung',
    name: 'Warung Nasi Uduk Pak Slamet',
    subtitle: 'Sarapan Tradisional',
    x: 930,
    y: 295,
    width: 125,
    height: 92,
    interactiveAction: 'warung',
    warungId: 'warung_nasi',
  },
  {
    id: 'warung_cendol',
    zone: 'alun_alun',
    kind: 'warung',
    name: 'Warung Dawet & Jamu Bu Tari',
    subtitle: 'Minuman Segar Alami',
    x: 405,
    y: 575,
    width: 118,
    height: 88,
    interactiveAction: 'warung',
    warungId: 'warung_dawet',
  },
  {
    id: 'warung_gerabah',
    zone: 'alun_alun',
    kind: 'warung',
    name: 'Warung Kerajinan Bambu',
    subtitle: 'Pusat Ekonomi Warga',
    x: 995,
    y: 575,
    width: 118,
    height: 88,
    interactiveAction: 'warung',
    warungId: 'warung_kerajinan',
  },
  // Portals on Alun-Alun Dirt Roads
  {
    id: 'portal_to_bukit',
    zone: 'alun_alun',
    kind: 'portal',
    name: '↑ Ke Perbukitan',
    subtitle: 'Arah Utara',
    x: 700,
    y: 78,
    width: 150,
    height: 58,
    interactiveAction: 'portal',
    targetZone: 'bukit',
  },
  {
    id: 'portal_to_pantai',
    zone: 'alun_alun',
    kind: 'portal',
    name: '↓ Ke Pantai Selatan',
    subtitle: 'Arah Selatan',
    x: 700,
    y: 820,
    width: 150,
    height: 58,
    interactiveAction: 'portal',
    targetZone: 'pantai',
  },
  {
    id: 'portal_to_dataran',
    zone: 'alun_alun',
    kind: 'portal',
    name: '← Dataran Rendah',
    subtitle: 'Arah Barat Lewat Sawah',
    x: 82,
    y: 465,
    width: 132,
    height: 75,
    interactiveAction: 'portal',
    targetZone: 'dataran_rendah',
  },

  // ======================== 2. PERBUKITAN (NORTH) ========================
  {
    id: 'rumah_bukit',
    zone: 'bukit',
    kind: 'rumah_pemain',
    name: 'Rumah Kayu Perbukitan',
    subtitle: 'Belakang rumah: Kebun Buah, Kopi, Kakao & Sawah',
    x: 330,
    y: 350,
    width: 220,
    height: 150,
  },
  {
    id: 'bukit_portal_alun',
    zone: 'bukit',
    kind: 'portal',
    name: 'Jalan Turun ke Alun-Alun',
    subtitle: 'Arah Selatan',
    x: 700,
    y: 842,
    width: 165,
    height: 58,
    interactiveAction: 'portal',
    targetZone: 'alun_alun',
  },

  // ======================== 3. PANTAI (SOUTH) ========================
  {
    id: 'rumah_pantai',
    zone: 'pantai',
    kind: 'rumah_pemain',
    name: 'Rumah Panggung Pesisir',
    subtitle: 'Belakang rumah: Tambak Udang & Kolam Ikan',
    x: 310,
    y: 320,
    width: 220,
    height: 150,
  },
  {
    id: 'perahu_nelayan',
    zone: 'pantai',
    kind: 'perahu_nelayan',
    name: 'Perahu Layar Tradisional',
    subtitle: 'Bebas Mesin & Ramah Laut',
    x: 1090,
    y: 745,
    width: 160,
    height: 80,
  },
  {
    id: 'pantai_portal_alun',
    zone: 'pantai',
    kind: 'portal',
    name: 'Jalan Tanah ke Alun-Alun',
    subtitle: 'Arah Utara',
    x: 700,
    y: 62,
    width: 165,
    height: 58,
    interactiveAction: 'portal',
    targetZone: 'alun_alun',
  },

  // ======================== 4. DATARAN RENDAH (WEST) ========================
  {
    id: 'rumah_dataran',
    zone: 'dataran_rendah',
    kind: 'rumah_pemain',
    name: 'Rumah Joglo Dataran Rendah',
    subtitle: 'Belakang rumah: Peternakan Ayam, Kambing & Sapi',
    x: 320,
    y: 340,
    width: 225,
    height: 155,
  },
  {
    id: 'dataran_portal_alun',
    zone: 'dataran_rendah',
    kind: 'portal',
    name: 'Ke Alun-Alun →',
    subtitle: 'Arah Timur',
    x: 1285,
    y: 465,
    width: 125,
    height: 80,
    interactiveAction: 'portal',
    targetZone: 'alun_alun',
  },
];

export function createInitialPlots(): BackyardPlot[] {
  // 8 Plots in Perbukitan (6 kebun + 2 sawah/jagung)
  const bukitPlots: BackyardPlot[] = [
    { id: 'bukit_1', zone: 'bukit', category: 'crop', x: 640, y: 315, label: 'Petak Kebun 1', itemId: 'kopi', stage: 2, wateredOrFed: false, lastUpdatedTick: 0 },
    { id: 'bukit_2', zone: 'bukit', category: 'crop', x: 825, y: 315, label: 'Petak Kebun 2', itemId: 'mangga', stage: 3, wateredOrFed: true, lastUpdatedTick: 0 },
    { id: 'bukit_3', zone: 'bukit', category: 'crop', x: 1010, y: 315, label: 'Petak Kebun 3', itemId: 'apel', stage: 1, wateredOrFed: false, lastUpdatedTick: 0 },
    { id: 'bukit_4', zone: 'bukit', category: 'crop', x: 1195, y: 315, label: 'Petak Kebun 4', itemId: 'melon', stage: 0, wateredOrFed: false, lastUpdatedTick: 0 },
    { id: 'bukit_5', zone: 'bukit', category: 'crop', x: 640, y: 495, label: 'Petak Kebun 5', itemId: 'strawberry', stage: 2, wateredOrFed: false, lastUpdatedTick: 0 },
    { id: 'bukit_6', zone: 'bukit', category: 'crop', x: 825, y: 495, label: 'Petak Kebun 6', itemId: 'coklat', stage: 0, wateredOrFed: false, lastUpdatedTick: 0 },
    { id: 'bukit_7', zone: 'bukit', category: 'crop', x: 1010, y: 495, label: 'Petak Sawah Padi', itemId: 'padi', stage: 3, wateredOrFed: true, lastUpdatedTick: 0 },
    { id: 'bukit_8', zone: 'bukit', category: 'crop', x: 1195, y: 495, label: 'Petak Ladang Jagung', itemId: 'jagung', stage: 1, wateredOrFed: false, lastUpdatedTick: 0 },
  ];

  // 4 Livestock Plots in Dataran Rendah (Ayam, Kambing, Sapi + Lahan Kosong Siap Bangun)
  const dataranPlots: BackyardPlot[] = [
    { id: 'dataran_1', zone: 'dataran_rendah', category: 'livestock', x: 675, y: 345, label: 'Lahan Ternak 1', itemId: 'ayam', stage: 3, wateredOrFed: true, lastUpdatedTick: 0 },
    { id: 'dataran_2', zone: 'dataran_rendah', category: 'livestock', x: 935, y: 345, label: 'Lahan Ternak 2', itemId: 'kambing', stage: 2, wateredOrFed: false, lastUpdatedTick: 0 },
    { id: 'dataran_3', zone: 'dataran_rendah', category: 'livestock', x: 675, y: 545, label: 'Lahan Ternak 3', itemId: 'sapi', stage: 1, wateredOrFed: false, lastUpdatedTick: 0 },
    { id: 'dataran_4', zone: 'dataran_rendah', category: 'livestock', x: 935, y: 545, label: 'Lahan Ternak 4', itemId: null, stage: 0, wateredOrFed: false, lastUpdatedTick: 0 },
  ];

  // 4 Aquaculture Plots in Pantai (Udang, Lele, Nila, Gurame)
  const pantaiPlots: BackyardPlot[] = [
    { id: 'pantai_1', zone: 'pantai', category: 'aquaculture', x: 650, y: 295, label: 'Kolam Tambak 1', itemId: 'udang', stage: 3, wateredOrFed: true, lastUpdatedTick: 0 },
    { id: 'pantai_2', zone: 'pantai', category: 'aquaculture', x: 920, y: 295, label: 'Kolam Tambak 2', itemId: 'lele', stage: 2, wateredOrFed: false, lastUpdatedTick: 0 },
    { id: 'pantai_3', zone: 'pantai', category: 'aquaculture', x: 650, y: 475, label: 'Kolam Tambak 3', itemId: 'nila', stage: 1, wateredOrFed: false, lastUpdatedTick: 0 },
    { id: 'pantai_4', zone: 'pantai', category: 'aquaculture', x: 920, y: 475, label: 'Kolam Tambak 4', itemId: 'gurame', stage: 0, wateredOrFed: false, lastUpdatedTick: 0 },
  ];

  return [...bukitPlots, ...dataranPlots, ...pantaiPlots];
}

export function createInitialNpcs(): NpcEntity[] {
  return [
    {
      id: 'pak_kepala_desa',
      name: 'Pak Kepala Desa',
      role: 'Kepala Desa Berkarya',
      zone: 'alun_alun',
      x: 795,
      y: 268,
      homeX: 795,
      homeY: 268,
      facing: 'right',
      isKepalaDesa: true,
      outfitColor: '#A89668', // Baju Safari khaki-olive
      hatType: 'peci_hitam',
      skinColor: '#C68B59',
      speechText: 'Selamat pagi warga! Mari simak Informasi Pagi.',
      speechTimer: 4,
      patrolRadius: 16,
      patrolPhase: 0,
    },
    {
      id: 'mbok_darmi',
      name: 'Mbok Darmi',
      role: 'Penjual Kopi & Gorengan',
      zone: 'alun_alun',
      x: 560,
      y: 300,
      homeX: 560,
      homeY: 300,
      facing: 'right',
      outfitColor: '#B84A39',
      hatType: 'kerudung',
      skinColor: '#C68B59',
      speechText: null,
      speechTimer: 0,
      patrolRadius: 10,
      patrolPhase: 1.2,
    },
    {
      id: 'pak_mamat',
      name: 'Pak Mamat',
      role: 'Pedagang Pasar Rakyat',
      zone: 'alun_alun',
      x: 1030,
      y: 470,
      homeX: 1030,
      homeY: 470,
      facing: 'left',
      outfitColor: '#3B6E5C',
      hatType: 'udeng',
      skinColor: '#9E643B',
      speechText: null,
      speechTimer: 0,
      patrolRadius: 14,
      patrolPhase: 2.5,
    },
    {
      id: 'kang_asep',
      name: 'Kang Asep',
      role: 'Petani Bukit',
      zone: 'bukit',
      x: 520,
      y: 580,
      homeX: 520,
      homeY: 580,
      facing: 'right',
      outfitColor: '#4E7A46',
      hatType: 'caping',
      skinColor: '#C68B59',
      speechText: null,
      speechTimer: 0,
      patrolRadius: 42,
      patrolPhase: 0.7,
    },
    {
      id: 'bu_sari',
      name: 'Bu Sari',
      role: 'Peternak Dataran Rendah',
      zone: 'dataran_rendah',
      x: 520,
      y: 540,
      homeX: 520,
      homeY: 540,
      facing: 'right',
      outfitColor: '#C78D28',
      hatType: 'kerudung',
      skinColor: '#E5B88B',
      speechText: null,
      speechTimer: 0,
      patrolRadius: 36,
      patrolPhase: 1.8,
    },
    {
      id: 'pak_nelayan',
      name: 'Pak Bahri',
      role: 'Pembudidaya Tambak Pantai',
      zone: 'pantai',
      x: 500,
      y: 555,
      homeX: 500,
      homeY: 555,
      facing: 'right',
      outfitColor: '#2E5A7B',
      hatType: 'caping',
      skinColor: '#9E643B',
      speechText: null,
      speechTimer: 0,
      patrolRadius: 38,
      patrolPhase: 2.1,
    },
  ];
}
