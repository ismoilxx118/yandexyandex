export interface MapNode {
  id: string;
  name: string;
  shortName?: string;
  address: string;
  district: string;
  x: number;
  y: number;
  isLandmark?: boolean;
  isMetro?: boolean;
  metroLine?: 'chilonzor' | 'ozbekiston' | 'yunusobod';
}

export interface RoadEdge {
  from: string;
  to: string;
  roadName?: string;
  roadClass: 'highway' | 'avenue' | 'street';
  speedKmh: number;
}

export interface MapArea {
  id: string;
  kind: 'park' | 'water' | 'campus';
  label?: string;
  labelX?: number;
  labelY?: number;
  points: string;
}

export interface MapBlock {
  x: number;
  y: number;
  w: number;
  h: number;
  r?: number;
  rotate?: number;
}

export interface StreetLabel {
  text: string;
  x: number;
  y: number;
  rotate: number;
}

export interface ScooterSeed {
  id: string;
  code: string;
  nodeId: string;
  offsetX: number;
  offsetY: number;
  battery: number;
  rangeKm: number;
  unlockFee: number;
  perMinuteRate: number;
}

export const MAP_WIDTH = 1200;
export const MAP_HEIGHT = 820;

// Coordinate scale: ~80 px ≈ 1 km across central Tashkent
export const PX_PER_KM = 78;

export const TASHKENT_NODES: MapNode[] = [
  // Central & Amir Temur Hub
  {
    id: 'amir_temur',
    name: 'Amir Temur xiyoboni',
    shortName: 'Amir Temur',
    address: 'Amir Temur shoh ko‘chasi, 1',
    district: 'Yunusobod',
    x: 620,
    y: 350,
    isLandmark: true,
    isMetro: true,
    metroLine: 'chilonzor',
  },
  {
    id: 'mustaqillik',
    name: 'Mustaqillik maydoni',
    shortName: 'Mustaqillik',
    address: 'Mustaqillik maydoni, 5',
    district: 'Shayxontohur',
    x: 505,
    y: 320,
    isLandmark: true,
    isMetro: true,
    metroLine: 'chilonzor',
  },
  {
    id: 'paxtakor',
    name: 'Paxtakor stadioni',
    shortName: 'Paxtakor',
    address: 'Islom Karimov ko‘chasi, 98A',
    district: 'Shayxontohur',
    x: 430,
    y: 355,
    isLandmark: true,
    isMetro: true,
    metroLine: 'ozbekiston',
  },
  {
    id: 'toshkent_city',
    name: 'Toshkent City Mall',
    shortName: 'Toshkent City',
    address: 'Botir Zokirov ko‘chasi, 7',
    district: 'Shayxontohur',
    x: 345,
    y: 395,
    isLandmark: true,
  },
  {
    id: 'chorsu',
    name: 'Chorsu bozori',
    shortName: 'Chorsu bozori',
    address: 'Tafakkur ko‘chasi, 57',
    district: 'Olmazor',
    x: 245,
    y: 250,
    isLandmark: true,
    isMetro: true,
    metroLine: 'ozbekiston',
  },
  {
    id: 'samarqand_darvoza',
    name: 'Samarqand Darvoza',
    shortName: 'Samarqand Darvoza',
    address: 'Qoratosh ko‘chasi, 5A',
    district: 'Shayxontohur',
    x: 215,
    y: 365,
    isLandmark: true,
  },
  {
    id: 'magic_city',
    name: 'Magic City bog‘i',
    shortName: 'Magic City',
    address: 'Bobur ko‘chasi, 174',
    district: 'Chilonzor',
    x: 340,
    y: 490,
    isLandmark: true,
  },
  {
    id: 'xalqlar_dostligi',
    name: 'Xalqlar do‘stligi saroyi',
    shortName: 'Xalqlar do‘stligi',
    address: 'Bunyodkor shoh ko‘chasi, 1',
    district: 'Chilonzor',
    x: 280,
    y: 465,
    isLandmark: true,
    isMetro: true,
    metroLine: 'chilonzor',
  },
  {
    id: 'oybek',
    name: 'Oybek metro',
    shortName: 'Oybek',
    address: 'Afrosiyob ko‘chasi, 16',
    district: 'Mirobod',
    x: 565,
    y: 475,
    isLandmark: true,
    isMetro: true,
    metroLine: 'ozbekiston',
  },
  {
    id: 'vokzal',
    name: 'Toshkent Shimoliy vokzali',
    shortName: 'Vokzal',
    address: 'Turkiston ko‘chasi, 7',
    district: 'Mirobod',
    x: 685,
    y: 525,
    isLandmark: true,
    isMetro: true,
    metroLine: 'ozbekiston',
  },
  {
    id: 'aeroport',
    name: 'Xalqaro aeroport (TAS)',
    shortName: 'Aeroport (TAS)',
    address: 'Qumariq ko‘chasi, 13',
    district: 'Sergeli',
    x: 585,
    y: 685,
    isLandmark: true,
  },
  {
    id: 'darxon',
    name: 'Darxon biznes markazi',
    shortName: 'Darxon',
    address: 'Mustaqillik shoh ko‘chasi, 59',
    district: 'Mirzo Ulug‘bek',
    x: 760,
    y: 295,
    isLandmark: true,
    isMetro: true,
    metroLine: 'chilonzor',
  },
  {
    id: 'buyuk_ipak',
    name: 'Buyuk Ipak Yo‘li',
    shortName: 'Buyuk Ipak Yo‘li',
    address: 'Mirzo Ulug‘bek shoh ko‘chasi, 8',
    district: 'Mirzo Ulug‘bek',
    x: 935,
    y: 245,
    isLandmark: true,
    isMetro: true,
    metroLine: 'chilonzor',
  },
  {
    id: 'eco_park',
    name: 'Markaziy Eko bog‘',
    shortName: 'Eko bog‘',
    address: 'Maxtumquli ko‘chasi, 11',
    district: 'Mirzo Ulug‘bek',
    x: 805,
    y: 385,
    isLandmark: true,
  },
  {
    id: 'minor',
    name: 'Minor masjidi',
    shortName: 'Minor',
    address: 'Kichik halqa yo‘li, 1',
    district: 'Yunusobod',
    x: 560,
    y: 195,
    isLandmark: true,
    isMetro: true,
    metroLine: 'yunusobod',
  },
  {
    id: 'mega_planet',
    name: 'Mega Planet (Yunusobod)',
    shortName: 'Mega Planet',
    address: 'Ahmad Donish ko‘chasi, 2B',
    district: 'Yunusobod',
    x: 680,
    y: 105,
    isLandmark: true,
    isMetro: true,
    metroLine: 'yunusobod',
  },
  {
    id: 'bodomzor',
    name: 'Toshkent Teleminorasi',
    shortName: 'Teleminora',
    address: 'Amir Temur shoh ko‘chasi, 109',
    district: 'Yunusobod',
    x: 665,
    y: 210,
    isLandmark: true,
    isMetro: true,
    metroLine: 'yunusobod',
  },
  {
    id: 'chilonzor_savdo',
    name: 'Chilonzor savdo markazi',
    shortName: 'Chilonzor',
    address: 'Bunyodkor shoh ko‘chasi, 52',
    district: 'Chilonzor',
    x: 165,
    y: 600,
    isLandmark: true,
    isMetro: true,
    metroLine: 'chilonzor',
  },
  {
    id: 'next_mall',
    name: 'Next savdo majmuasi',
    shortName: 'Next Mall',
    address: 'Bobur ko‘chasi, 6',
    district: 'Yakkasaroy',
    x: 425,
    y: 565,
    isLandmark: true,
  },
  {
    id: 'ashxobod',
    name: 'Ashxobod sayilgohi',
    shortName: 'Ashxobod bog‘i',
    address: 'Maxtumquli ko‘chasi, 85',
    district: 'Yashnobod',
    x: 945,
    y: 450,
    isLandmark: true,
  },
  {
    id: 'ttz',
    name: 'IT Park Toshkent',
    shortName: 'IT Park',
    address: 'Mo‘minov ko‘chasi, 4',
    district: 'Mirzo Ulug‘bek',
    x: 1015,
    y: 335,
    isLandmark: true,
  },
  {
    id: 'labzak',
    name: 'Labzak ko‘chasi',
    shortName: 'Labzak',
    address: 'Labzak ko‘chasi, 64A',
    district: 'Shayxontohur',
    x: 420,
    y: 220,
    isLandmark: true,
  },
  {
    id: 'botanika',
    name: 'Botanika bog‘i',
    shortName: 'Botanika bog‘i',
    address: 'Bog‘ishamol ko‘chasi, 232',
    district: 'Yunusobod',
    x: 825,
    y: 165,
    isLandmark: true,
  },
  {
    id: 'grand_mir',
    name: 'Grand Mir mehmonxonasi',
    shortName: 'Grand Mir',
    address: 'Mirobod ko‘chasi, 2',
    district: 'Mirobod',
    x: 505,
    y: 530,
    isLandmark: true,
  },
  {
    id: 'sergeli',
    name: 'Sergeli Yordamchi yo‘l',
    shortName: 'Sergeli',
    address: 'Yangi Sergeli yo‘li, 12',
    district: 'Sergeli',
    x: 345,
    y: 710,
    isLandmark: true,
  },
  {
    id: 'qoyliq',
    name: 'Qo‘yliq bozori',
    shortName: 'Qo‘yliq',
    address: 'Farg‘ona yo‘li, 224',
    district: 'Bektemir',
    x: 880,
    y: 660,
    isLandmark: true,
  },

  // Intermediate road intersections for natural curved avenues
  { id: 'n_navoiy_w', name: 'Navoiy chorrahasi', address: 'Alisher Navoiy shoh ko‘chasi', district: 'Shayxontohur', x: 350, y: 295 },
  { id: 'n_navoiy_e', name: 'Anhor bo‘yi', address: 'Alisher Navoiy shoh ko‘chasi', district: 'Shayxontohur', x: 525, y: 270 },
  { id: 'n_nukus_c', name: 'Nukus chorrahasi', address: 'Nukus ko‘chasi', district: 'Mirobod', x: 645, y: 455 },
  { id: 'n_shahrisabz', name: 'Shahrisabz ko‘chasi', address: 'Shahrisabz ko‘chasi', district: 'Mirobod', x: 660, y: 390 },
  { id: 'n_fargona_n', name: 'Farg‘ona yo‘li', address: 'Farg‘ona yo‘li', district: 'Yashnobod', x: 805, y: 520 },
  { id: 'n_bobur_s', name: 'Shota Rustaveli chorrahasi', address: 'Shota Rustaveli ko‘chasi', district: 'Yakkasaroy', x: 465, y: 635 },
  { id: 'n_kh_north', name: 'Kichik halqa shimol', address: 'Kichik halqa yo‘li', district: 'Olmazor', x: 340, y: 175 },
  { id: 'n_kh_west', name: 'Kichik halqa g‘arb', address: 'Kichik halqa yo‘li', district: 'Chilonzor', x: 140, y: 465 },
  { id: 'n_bunyodkor_mid', name: 'Bunyodkor shoh ko‘chasi', address: 'Bunyodkor shoh ko‘chasi', district: 'Chilonzor', x: 245, y: 545 },
  { id: 'n_temur_n', name: 'Bodomzor chorrahasi', address: 'Amir Temur shoh ko‘chasi', district: 'Yunusobod', x: 645, y: 280 },
  { id: 'n_elbek', name: 'Elbek ko‘chasi', address: 'Elbek ko‘chasi', district: 'Yashnobod', x: 960, y: 570 },
  { id: 'n_aeroport_e', name: 'Aeroport sharqiy', address: 'Qumariq ko‘chasi', district: 'Mirobod', x: 735, y: 655 },
  { id: 'n_yakkasaroy', name: 'Mirobod bog‘i', address: 'Mirobod ko‘chasi', district: 'Mirobod', x: 465, y: 445 },
];

export const TASHKENT_EDGES: RoadEdge[] = [
  // East-West Navoiy / Mustaqillik / Mirzo Ulugbek spine
  { from: 'chorsu', to: 'n_navoiy_w', roadName: 'Navoiy shoh ko‘chasi', roadClass: 'avenue', speedKmh: 45 },
  { from: 'n_navoiy_w', to: 'n_navoiy_e', roadName: 'Navoiy shoh ko‘chasi', roadClass: 'avenue', speedKmh: 42 },
  { from: 'n_navoiy_e', to: 'mustaqillik', roadClass: 'avenue', speedKmh: 38 },
  { from: 'mustaqillik', to: 'amir_temur', roadName: 'Mustaqillik ko‘chasi', roadClass: 'avenue', speedKmh: 36 },
  { from: 'amir_temur', to: 'darxon', roadName: 'Mustaqillik shoh ko‘chasi', roadClass: 'highway', speedKmh: 52 },
  { from: 'darxon', to: 'buyuk_ipak', roadName: 'Mirzo Ulug‘bek shoh ko‘chasi', roadClass: 'highway', speedKmh: 56 },
  { from: 'buyuk_ipak', to: 'ttz', roadName: 'Mo‘minov ko‘chasi', roadClass: 'avenue', speedKmh: 48 },

  // Amir Temur North-South spine
  { from: 'mega_planet', to: 'bodomzor', roadName: 'Amir Temur shoh ko‘chasi', roadClass: 'highway', speedKmh: 58 },
  { from: 'bodomzor', to: 'n_temur_n', roadName: 'Amir Temur shoh ko‘chasi', roadClass: 'highway', speedKmh: 54 },
  { from: 'n_temur_n', to: 'amir_temur', roadClass: 'avenue', speedKmh: 42 },
  { from: 'amir_temur', to: 'n_shahrisabz', roadName: 'Shahrisabz ko‘chasi', roadClass: 'avenue', speedKmh: 40 },
  { from: 'n_shahrisabz', to: 'n_nukus_c', roadName: 'Nukus ko‘chasi', roadClass: 'avenue', speedKmh: 46 },
  { from: 'n_nukus_c', to: 'vokzal', roadName: 'Turkiston ko‘chasi', roadClass: 'avenue', speedKmh: 44 },
  { from: 'vokzal', to: 'n_aeroport_e', roadName: 'Farg‘ona yo‘li', roadClass: 'highway', speedKmh: 55 },
  { from: 'n_aeroport_e', to: 'aeroport', roadName: 'Qumariq ko‘chasi', roadClass: 'highway', speedKmh: 56 },

  // Chilonzor / Bunyodkor / Tashkent City
  { from: 'chorsu', to: 'samarqand_darvoza', roadName: 'Furqat ko‘chasi', roadClass: 'avenue', speedKmh: 45 },
  { from: 'samarqand_darvoza', to: 'toshkent_city', roadName: 'Qoratosh ko‘chasi', roadClass: 'street', speedKmh: 38 },
  { from: 'samarqand_darvoza', to: 'n_kh_west', roadName: 'Kichik halqa yo‘li', roadClass: 'highway', speedKmh: 58 },
  { from: 'toshkent_city', to: 'paxtakor', roadName: 'Islom Karimov ko‘chasi', roadClass: 'avenue', speedKmh: 40 },
  { from: 'paxtakor', to: 'mustaqillik', roadName: 'Islom Karimov ko‘chasi', roadClass: 'avenue', speedKmh: 40 },
  { from: 'toshkent_city', to: 'xalqlar_dostligi', roadName: 'Furqat ko‘chasi', roadClass: 'avenue', speedKmh: 44 },
  { from: 'paxtakor', to: 'n_yakkasaroy', roadName: 'Sharof Rashidov ko‘chasi', roadClass: 'avenue', speedKmh: 42 },
  { from: 'n_yakkasaroy', to: 'oybek', roadName: 'Afrosiyob ko‘chasi', roadClass: 'avenue', speedKmh: 42 },
  { from: 'n_yakkasaroy', to: 'magic_city', roadName: 'Beshyog‘och ko‘chasi', roadClass: 'street', speedKmh: 36 },
  { from: 'xalqlar_dostligi', to: 'magic_city', roadClass: 'street', speedKmh: 34 },
  { from: 'xalqlar_dostligi', to: 'n_bunyodkor_mid', roadName: 'Bunyodkor shoh ko‘chasi', roadClass: 'highway', speedKmh: 58 },
  { from: 'n_bunyodkor_mid', to: 'chilonzor_savdo', roadName: 'Bunyodkor shoh ko‘chasi', roadClass: 'highway', speedKmh: 58 },
  { from: 'n_kh_west', to: 'chilonzor_savdo', roadClass: 'highway', speedKmh: 54 },
  { from: 'n_kh_west', to: 'n_bunyodkor_mid', roadClass: 'street', speedKmh: 40 },
  { from: 'chilonzor_savdo', to: 'sergeli', roadName: 'Chilonzor halqa yo‘li', roadClass: 'highway', speedKmh: 60 },

  // Bobur / Shota Rustaveli / Grand Mir / Airport
  { from: 'magic_city', to: 'next_mall', roadName: 'Bobur ko‘chasi', roadClass: 'avenue', speedKmh: 48 },
  { from: 'next_mall', to: 'grand_mir', roadName: 'Shota Rustaveli ko‘chasi', roadClass: 'avenue', speedKmh: 44 },
  { from: 'grand_mir', to: 'oybek', roadName: 'Mirobod ko‘chasi', roadClass: 'avenue', speedKmh: 40 },
  { from: 'next_mall', to: 'n_bobur_s', roadName: 'Bobur ko‘chasi', roadClass: 'highway', speedKmh: 54 },
  { from: 'n_bobur_s', to: 'aeroport', roadName: 'Bobur shoh ko‘chasi', roadClass: 'highway', speedKmh: 56 },
  { from: 'n_bobur_s', to: 'sergeli', roadName: 'Yangi Sergeli yo‘li', roadClass: 'highway', speedKmh: 60 },
  { from: 'n_bunyodkor_mid', to: 'next_mall', roadName: 'Muqimiy ko‘chasi', roadClass: 'avenue', speedKmh: 46 },
  { from: 'grand_mir', to: 'n_bobur_s', roadName: 'Shota Rustaveli ko‘chasi', roadClass: 'avenue', speedKmh: 46 },
  { from: 'oybek', to: 'n_nukus_c', roadName: 'Nukus ko‘chasi', roadClass: 'avenue', speedKmh: 46 },
  { from: 'grand_mir', to: 'vokzal', roadName: 'Nukus ko‘chasi', roadClass: 'avenue', speedKmh: 44 },
  { from: 'sergeli', to: 'aeroport', roadName: 'Toshkent halqa yo‘li', roadClass: 'highway', speedKmh: 62 },

  // Northern Kichik Halqa & Yunusobod
  { from: 'chorsu', to: 'n_kh_north', roadName: 'Kichik halqa yo‘li', roadClass: 'highway', speedKmh: 58 },
  { from: 'n_kh_north', to: 'labzak', roadName: 'Kichik halqa yo‘li', roadClass: 'highway', speedKmh: 56 },
  { from: 'labzak', to: 'minor', roadName: 'Kichik halqa yo‘li', roadClass: 'highway', speedKmh: 56 },
  { from: 'minor', to: 'bodomzor', roadName: 'Kichik halqa yo‘li', roadClass: 'highway', speedKmh: 56 },
  { from: 'bodomzor', to: 'botanika', roadName: 'Bog‘ishamol ko‘chasi', roadClass: 'avenue', speedKmh: 50 },
  { from: 'botanika', to: 'buyuk_ipak', roadName: 'Kichik halqa yo‘li', roadClass: 'highway', speedKmh: 54 },
  { from: 'mega_planet', to: 'botanika', roadName: 'Ahmad Donish ko‘chasi', roadClass: 'avenue', speedKmh: 50 },
  { from: 'labzak', to: 'n_navoiy_e', roadName: 'Labzak ko‘chasi', roadClass: 'street', speedKmh: 38 },
  { from: 'n_navoiy_w', to: 'toshkent_city', roadName: 'Botir Zokirov ko‘chasi', roadClass: 'street', speedKmh: 36 },
  { from: 'n_navoiy_w', to: 'paxtakor', roadName: 'Abay ko‘chasi', roadClass: 'street', speedKmh: 36 },
  { from: 'minor', to: 'n_temur_n', roadName: 'Osiyo ko‘chasi', roadClass: 'street', speedKmh: 40 },
  { from: 'n_temur_n', to: 'darxon', roadName: 'Osiyo ko‘chasi', roadClass: 'avenue', speedKmh: 44 },

  // Eastern Yashnobod / Eco Park / Ashxobod / Qoyliq
  { from: 'n_shahrisabz', to: 'eco_park', roadName: 'Maxtumquli ko‘chasi', roadClass: 'highway', speedKmh: 54 },
  { from: 'darxon', to: 'eco_park', roadName: 'Qori Niyoziy ko‘chasi', roadClass: 'street', speedKmh: 40 },
  { from: 'eco_park', to: 'ashxobod', roadName: 'Maxtumquli ko‘chasi', roadClass: 'highway', speedKmh: 58 },
  { from: 'ashxobod', to: 'ttz', roadName: 'Parkent ko‘chasi', roadClass: 'avenue', speedKmh: 50 },
  { from: 'eco_park', to: 'n_fargona_n', roadName: 'Kichik halqa yo‘li', roadClass: 'highway', speedKmh: 56 },
  { from: 'n_nukus_c', to: 'n_fargona_n', roadName: 'Istiqbol ko‘chasi', roadClass: 'street', speedKmh: 40 },
  { from: 'vokzal', to: 'n_fargona_n', roadName: 'Kichik halqa yo‘li', roadClass: 'highway', speedKmh: 55 },
  { from: 'n_fargona_n', to: 'ashxobod', roadName: 'Farg‘ona yo‘li', roadClass: 'avenue', speedKmh: 48 },
  { from: 'n_fargona_n', to: 'n_elbek', roadName: 'Elbek ko‘chasi', roadClass: 'avenue', speedKmh: 50 },
  { from: 'ashxobod', to: 'n_elbek', roadName: 'Ohangaron yo‘li', roadClass: 'highway', speedKmh: 58 },
  { from: 'n_elbek', to: 'qoyliq', roadName: 'Katta halqa yo‘li', roadClass: 'highway', speedKmh: 62 },
  { from: 'n_aeroport_e', to: 'qoyliq', roadName: 'Farg‘ona yo‘li', roadClass: 'highway', speedKmh: 58 },
  { from: 'n_fargona_n', to: 'n_aeroport_e', roadName: 'Farg‘ona yo‘li', roadClass: 'highway', speedKmh: 55 },
  { from: 'aeroport', to: 'qoyliq', roadName: 'Toshkent halqa yo‘li', roadClass: 'highway', speedKmh: 64 },
  { from: 'n_shahrisabz', to: 'oybek', roadName: 'Taras Shevchenko ko‘chasi', roadClass: 'street', speedKmh: 36 },
  { from: 'mustaqillik', to: 'n_yakkasaroy', roadName: 'Sharof Rashidov ko‘chasi', roadClass: 'street', speedKmh: 36 },
];

export const TASHKENT_AREAS: MapArea[] = [
  // Anhor & Bozsuv canal winding north-south
  {
    id: 'anhor_canal',
    kind: 'water',
    label: 'Anhor kanali',
    labelX: 472,
    labelY: 165,
    points: '495,0 518,75 498,155 468,235 480,310 422,415 388,525 325,620 270,730 225,820 250,820 296,730 350,620 412,525 446,415 504,310 492,235 522,155 542,75 519,0',
  },
  // Small eastern Bozsuv / Qorasuv branch
  {
    id: 'qorasuv_canal',
    kind: 'water',
    points: '885,0 855,95 895,180 870,290 905,390 880,500 945,620 1010,740 1060,820 1038,820 990,740 924,620 860,500 884,390 850,290 876,180 836,95 866,0',
  },
  // Parks
  {
    id: 'park_amir_temur',
    kind: 'park',
    points: '592,322 648,322 656,356 644,376 594,376 584,352',
  },
  {
    id: 'park_navoiy',
    kind: 'park',
    label: 'Milliy bog‘',
    labelX: 295,
    labelY: 518,
    points: '250,480 350,472 378,525 325,565 258,548 238,510',
  },
  {
    id: 'park_eco',
    kind: 'park',
    points: '785,342 865,336 878,395 820,415 776,390',
  },
  {
    id: 'park_botanika',
    kind: 'park',
    points: '755,105 885,95 905,180 845,212 758,196 738,148',
  },
  {
    id: 'park_ashxobod',
    kind: 'park',
    points: '925,425 995,418 1005,478 935,485',
  },
  {
    id: 'park_mustaqillik',
    kind: 'park',
    points: '482,290 548,284 555,340 486,342',
  },
  {
    id: 'park_airport_green',
    kind: 'campus',
    points: '520,655 660,645 685,730 535,745',
  },
];

// Stylized urban building blocks placed cleanly between avenues
export const TASHKENT_BLOCKS: MapBlock[] = [
  // Chorsu / Old City blocks
  { x: 110, y: 120, w: 68, h: 42, r: 5 },
  { x: 192, y: 110, w: 56, h: 46, r: 5 },
  { x: 268, y: 112, w: 48, h: 38, r: 5 },
  { x: 105, y: 185, w: 58, h: 52, r: 5 },
  { x: 178, y: 192, w: 42, h: 38, r: 5 },
  { x: 122, y: 278, w: 64, h: 48, r: 5 },
  { x: 145, y: 348, w: 46, h: 58, r: 5 },
  // Shayxontohur / Tashkent City towers
  { x: 306, y: 344, w: 34, h: 34, r: 4 },
  { x: 356, y: 348, w: 38, h: 30, r: 4 },
  { x: 318, y: 408, w: 42, h: 32, r: 4 },
  { x: 374, y: 408, w: 34, h: 28, r: 4 },
  { x: 368, y: 222, w: 34, h: 44, r: 4 },
  { x: 448, y: 268, w: 36, h: 28, r: 4 },
  // Center / Amir Temur / Mustaqillik
  { x: 545, y: 312, w: 36, h: 28, r: 4 },
  { x: 552, y: 365, w: 34, h: 38, r: 4 },
  { x: 525, y: 412, w: 42, h: 32, r: 4 },
  { x: 585, y: 405, w: 44, h: 36, r: 4 },
  { x: 676, y: 315, w: 46, h: 36, r: 4 },
  { x: 688, y: 368, w: 44, h: 32, r: 4 },
  { x: 695, y: 418, w: 52, h: 38, r: 4 },
  // Yunusobod
  { x: 535, y: 112, w: 62, h: 42, r: 5 },
  { x: 615, y: 60, w: 48, h: 34, r: 5 },
  { x: 715, y: 64, w: 64, h: 34, r: 5 },
  { x: 588, y: 145, w: 42, h: 32, r: 4 },
  { x: 685, y: 158, w: 44, h: 34, r: 4 },
  { x: 585, y: 235, w: 44, h: 30, r: 4 },
  { x: 682, y: 235, w: 56, h: 34, r: 4 },
  // Mirzo Ulugbek / Darxon / Buyuk Ipak Yoli
  { x: 765, y: 225, w: 52, h: 36, r: 4 },
  { x: 832, y: 232, w: 48, h: 30, r: 4 },
  { x: 965, y: 185, w: 58, h: 42, r: 5 },
  { x: 968, y: 265, w: 62, h: 38, r: 5 },
  { x: 912, y: 308, w: 48, h: 36, r: 4 },
  { x: 1042, y: 315, w: 54, h: 42, r: 5 },
  { x: 1030, y: 385, w: 46, h: 46, r: 5 },
  // Chilonzor / Yakkasaroy / Mirobod
  { x: 102, y: 510, w: 62, h: 48, r: 5 },
  { x: 175, y: 495, w: 44, h: 38, r: 4 },
  { x: 108, y: 590, w: 38, h: 52, r: 5 },
  { x: 222, y: 615, w: 68, h: 44, r: 5 },
  { x: 308, y: 592, w: 58, h: 40, r: 5 },
  { x: 392, y: 608, w: 46, h: 38, r: 4 },
  { x: 485, y: 568, w: 52, h: 36, r: 4 },
  { x: 562, y: 552, w: 56, h: 38, r: 4 },
  { x: 642, y: 568, w: 52, h: 34, r: 4 },
  // Yashnobod / Qoyliq / Sergeli
  { x: 752, y: 445, w: 48, h: 36, r: 4 },
  { x: 838, y: 448, w: 52, h: 38, r: 4 },
  { x: 855, y: 538, w: 54, h: 38, r: 4 },
  { x: 985, y: 505, w: 56, h: 42, r: 5 },
  { x: 1022, y: 590, w: 58, h: 46, r: 5 },
  { x: 775, y: 600, w: 56, h: 36, r: 4 },
  { x: 792, y: 695, w: 62, h: 42, r: 5 },
  { x: 925, y: 688, w: 58, h: 44, r: 5 },
  { x: 245, y: 705, w: 62, h: 40, r: 5 },
  { x: 408, y: 708, w: 58, h: 38, r: 5 },
  { x: 560, y: 758, w: 72, h: 30, r: 4 },
];

export const STREET_LABELS: StreetLabel[] = [
  { text: 'Navoiy shoh ko‘chasi', x: 432, y: 274, rotate: -7 },
  { text: 'Amir Temur shoh ko‘chasi', x: 668, y: 162, rotate: -82 },
  { text: 'Mirzo Ulug‘bek shoh ko‘chasi', x: 848, y: 263, rotate: -15 },
  { text: 'Bunyodkor shoh ko‘chasi', x: 215, y: 572, rotate: -34 },
  { text: 'Shota Rustaveli', x: 442, y: 600, rotate: 60 },
  { text: 'Maxtumquli ko‘chasi', x: 878, y: 425, rotate: 24 },
  { text: 'Kichik halqa yo‘li', x: 378, y: 192, rotate: 26 },
  { text: 'Farg‘ona yo‘li', x: 816, y: 605, rotate: 20 },
  { text: 'Yangi Sergeli yo‘li', x: 405, y: 682, rotate: -30 },
];

export const SCOOTER_SEEDS: ScooterSeed[] = [
  { id: 'sc_1', code: 'YG-412', nodeId: 'amir_temur', offsetX: 28, offsetY: -18, battery: 94, rangeKm: 28, unlockFee: 3000, perMinuteRate: 1200 },
  { id: 'sc_2', code: 'YG-208', nodeId: 'mustaqillik', offsetX: -22, offsetY: 16, battery: 82, rangeKm: 23, unlockFee: 3000, perMinuteRate: 1200 },
  { id: 'sc_3', code: 'YG-517', nodeId: 'toshkent_city', offsetX: 24, offsetY: 14, battery: 68, rangeKm: 18, unlockFee: 3000, perMinuteRate: 1200 },
  { id: 'sc_4', code: 'YG-309', nodeId: 'magic_city', offsetX: 30, offsetY: -12, battery: 91, rangeKm: 26, unlockFee: 3000, perMinuteRate: 1200 },
  { id: 'sc_5', code: 'YG-641', nodeId: 'oybek', offsetX: -18, offsetY: -22, battery: 54, rangeKm: 14, unlockFee: 3000, perMinuteRate: 1200 },
  { id: 'sc_6', code: 'YG-129', nodeId: 'darxon', offsetX: 16, offsetY: 22, battery: 88, rangeKm: 25, unlockFee: 3000, perMinuteRate: 1200 },
  { id: 'sc_7', code: 'YG-784', nodeId: 'eco_park', offsetX: -26, offsetY: 12, battery: 76, rangeKm: 21, unlockFee: 3000, perMinuteRate: 1200 },
];

export const AMBIENT_CAR_ROUTES: string[][] = [
  ['mega_planet', 'bodomzor', 'n_temur_n', 'amir_temur', 'n_shahrisabz', 'n_nukus_c', 'vokzal'],
  ['chorsu', 'n_navoiy_w', 'n_navoiy_e', 'mustaqillik', 'amir_temur', 'darxon', 'buyuk_ipak'],
  ['chilonzor_savdo', 'n_bunyodkor_mid', 'next_mall', 'grand_mir', 'oybek', 'n_nukus_c', 'n_fargona_n', 'ashxobod'],
  ['samarqand_darvoza', 'toshkent_city', 'paxtakor', 'n_yakkasaroy', 'oybek', 'grand_mir', 'n_bobur_s', 'aeroport'],
  ['ttz', 'buyuk_ipak', 'botanika', 'bodomzor', 'minor', 'labzak', 'n_kh_north', 'chorsu'],
];
