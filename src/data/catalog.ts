import type { TariffSpec } from '../utils/routing';

export const TAXI_COMFORT_PHOTO = '/src/assets/images/taxi_comfort_car_1797937092175.jpg';

export const TARIFFS: TariffSpec[] = [
  {
    id: 'start',
    name: 'Start',
    tagline: 'Tez va tejamkor',
    baseFare: 8500,
    perKm: 2200,
    perMin: 400,
    minFare: 10000,
    seats: 4,
    etaBonusMin: 2,
    cars: 'Chevrolet Cobalt, Spark, Nexia 3',
  },
  {
    id: 'comfort',
    name: 'Komfort',
    tagline: 'Keng va qulay salon',
    baseFare: 12000,
    perKm: 2800,
    perMin: 500,
    minFare: 14000,
    seats: 4,
    etaBonusMin: 3,
    cars: 'Kia K5, Hyundai Sonata, Onix',
  },
  {
    id: 'comfort_plus',
    name: 'Komfort+',
    tagline: 'Yuqori darajali servis',
    baseFare: 16500,
    perKm: 3400,
    perMin: 600,
    minFare: 20000,
    seats: 4,
    etaBonusMin: 4,
    cars: 'Toyota Camry, BYD Song Plus, Malibu 2',
  },
  {
    id: 'business',
    name: 'Biznes',
    tagline: 'Premium toifadagi avtomobillar',
    baseFare: 32000,
    perKm: 5200,
    perMin: 900,
    minFare: 38000,
    seats: 3,
    etaBonusMin: 6,
    cars: 'Mercedes-Benz E-Class, BMW 5, BYD Han',
  },
  {
    id: 'minivan',
    name: 'Miniven',
    tagline: '6 nafar yo‘lovchi uchun',
    baseFare: 24000,
    perKm: 4200,
    perMin: 700,
    minFare: 28000,
    seats: 6,
    etaBonusMin: 7,
    cars: 'Kia Carnival, Chevrolet Equinox, Orlando',
  },
];

export interface DriverProfile {
  name: string;
  rating: number;
  trips: number;
  carModel: string;
  carColor: string;
  plate: string;
  phone: string;
  initials: string;
  tariffIds: string[];
}

export const DRIVER_POOL: DriverProfile[] = [
  {
    name: 'Sardor Karimov',
    rating: 4.96,
    trips: 4280,
    carModel: 'Kia K5',
    carColor: 'Oq',
    plate: '01 A 777 YZ',
    phone: '+998 90 412 58 21',
    initials: 'SK',
    tariffIds: ['comfort', 'comfort_plus'],
  },
  {
    name: 'Dilshod Rahimov',
    rating: 4.91,
    trips: 3150,
    carModel: 'Chevrolet Cobalt',
    carColor: 'Kumush',
    plate: '01 M 412 BB',
    phone: '+998 93 628 14 09',
    initials: 'DR',
    tariffIds: ['start'],
  },
  {
    name: 'Jasur Toshmatov',
    rating: 4.98,
    trips: 5610,
    carModel: 'BYD Han EV',
    carColor: 'Qora',
    plate: '01 V 090 AA',
    phone: '+998 97 701 33 44',
    initials: 'JT',
    tariffIds: ['business', 'comfort_plus'],
  },
  {
    name: 'Ulug‘bek Nazarov',
    rating: 4.89,
    trips: 2740,
    carModel: 'Hyundai Sonata',
    carColor: 'Kulrang',
    plate: '01 S 538 KA',
    phone: '+998 94 211 90 62',
    initials: 'UN',
    tariffIds: ['comfort', 'start'],
  },
  {
    name: 'Bekzod Alimov',
    rating: 4.94,
    trips: 1890,
    carModel: 'Kia Carnival',
    carColor: 'To‘q ko‘k',
    plate: '01 E 604 TT',
    phone: '+998 99 885 12 73',
    initials: 'BA',
    tariffIds: ['minivan', 'comfort_plus'],
  },
];

export interface CourierProfile {
  name: string;
  rating: number;
  vehicle: string;
  plate: string;
  phone: string;
  initials: string;
}

export const COURIER_POOL: CourierProfile[] = [
  {
    name: 'Azizbek Qodirov',
    rating: 4.95,
    vehicle: 'Yandex Yetkazish · Elektro-velosiped',
    plate: 'YK-214',
    phone: '+998 91 340 22 18',
    initials: 'AQ',
  },
  {
    name: 'Oybek Mirzayev',
    rating: 4.92,
    vehicle: 'Chevrolet Damas (Yuk)',
    plate: '01 T 308 DA',
    phone: '+998 90 778 65 40',
    initials: 'OM',
  },
];

export interface PaymentMethod {
  id: string;
  label: string;
  type: 'cash' | 'card';
  detail: string;
}

export const PAYMENT_METHODS: PaymentMethod[] = [
  { id: 'uzcard_4821', label: 'Uzcard •• 4821', type: 'card', detail: 'Asosiy karta' },
  { id: 'humo_9012', label: 'Humo •• 9012', type: 'card', detail: 'Zaxira karta' },
  { id: 'cash', label: 'Naqd pul', type: 'cash', detail: 'Haydovchiga to‘lov' },
];

export interface SavedPlace {
  id: string;
  label: string;
  nodeId: string;
}

export const DEFAULT_SAVED_PLACES: SavedPlace[] = [
  { id: 'home', label: 'Uy', nodeId: 'darxon' },
  { id: 'work', label: 'Ish', nodeId: 'toshkent_city' },
  { id: 'airport', label: 'Aeroport', nodeId: 'aeroport' },
];

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  weight: string;
  image: string;
}

export interface Restaurant {
  id: string;
  name: string;
  category: 'Milliy' | 'Fast-fud' | 'Somsa & Non' | 'Sho‘rva';
  rating: number;
  reviewsCount: number;
  deliveryMin: string;
  deliveryFee: number;
  minOrder: number;
  coverImage: string;
  address: string;
  items: MenuItem[];
}

export const RESTAURANTS: Restaurant[] = [
  {
    id: 'besh_qozon',
    name: 'Besh Qozon — Markaziy Osh',
    category: 'Milliy',
    rating: 4.9,
    reviewsCount: 3840,
    deliveryMin: '25–35 daq',
    deliveryFee: 9000,
    minOrder: 30000,
    coverImage: '/src/assets/images/food_uzbek_plov_1797937092183.jpg',
    address: 'Toshkent Teleminorasi yonida',
    items: [
      {
        id: 'bq_plov_wedding',
        name: 'To‘y oshi (standart)',
        description: 'Mol go‘shti, no‘xat, mayiz, sariq sabzi va bedana tuxumi bilan',
        price: 42000,
        weight: '420 g',
        image: '/src/assets/images/food_uzbek_plov_1797937092183.jpg',
      },
      {
        id: 'bq_plov_choyxona',
        name: 'Choyxona oshi (maxsus)',
        description: 'Ziravorlar bilan dimlangan lazer guruch, achichuk va non bilan',
        price: 48000,
        weight: '480 g',
        image: '/src/assets/images/food_uzbek_plov_1797937092183.jpg',
      },
      {
        id: 'bq_samsa',
        name: 'Tandir somsa (2 dona)',
        description: 'Qo‘lda ochilgan qatlama xamir, maydalangan go‘sht va piyoz',
        price: 26000,
        weight: '280 g',
        image: '/src/assets/images/food_tandoor_samsa_1797937091083.jpg',
      },
    ],
  },
  {
    id: 'rayhon_lagman',
    name: 'Rayhon Milliy Taomlar',
    category: 'Sho‘rva',
    rating: 4.8,
    reviewsCount: 2190,
    deliveryMin: '30–40 daq',
    deliveryFee: 8000,
    minOrder: 25000,
    coverImage: '/src/assets/images/food_uzbek_lagman_1797937091088.jpg',
    address: 'Amir Temur shoh ko‘chasi, 45',
    items: [
      {
        id: 'rh_uygur_lagman',
        name: 'Qo‘lda cho‘zilgan lag‘mon',
        description: 'Boy bulyon, qovurilgan mol go‘shti, shirin qalampir va yangi ko‘katlar',
        price: 39000,
        weight: '450 ml',
        image: '/src/assets/images/food_uzbek_lagman_1797937091088.jpg',
      },
      {
        id: 'rh_qovurma_lagman',
        name: 'Qovurma lag‘mon',
        description: 'Qarsildoq sabzavotlar va sous bilan qovurilgan uy lag‘moni',
        price: 44000,
        weight: '400 g',
        image: '/src/assets/images/food_uzbek_lagman_1797937091088.jpg',
      },
      {
        id: 'rh_plov',
        name: 'Toshkentcha palov',
        description: 'Issiq qozondan to‘g‘ridan-to‘g‘ri yetkaziladi',
        price: 38000,
        weight: '380 g',
        image: '/src/assets/images/food_uzbek_plov_1797937092183.jpg',
      },
    ],
  },
  {
    id: 'tandirchi',
    name: 'Tandirchi — Issiq Somsa',
    category: 'Somsa & Non',
    rating: 4.9,
    reviewsCount: 1640,
    deliveryMin: '20–30 daq',
    deliveryFee: 7000,
    minOrder: 20000,
    coverImage: '/src/assets/images/food_tandoor_samsa_1797937091083.jpg',
    address: 'Chorsu bozori, 14-pavilon',
    items: [
      {
        id: 'td_oltiariq',
        name: 'Qatlama go‘shtli somsa (3 dona)',
        description: 'Oq va qora kunjut sepilgan, pomidor qaylasi bilan',
        price: 36000,
        weight: '420 g',
        image: '/src/assets/images/food_tandoor_samsa_1797937091083.jpg',
      },
      {
        id: 'td_pumpkin',
        name: 'Qovoqli somsa (3 dona)',
        description: 'Shirin qovoq, piyoz va ozgina sariyog‘ bilan tandirda pishirilgan',
        price: 24000,
        weight: '360 g',
        image: '/src/assets/images/food_tandoor_samsa_1797937091083.jpg',
      },
      {
        id: 'td_mixed_set',
        name: 'Oilaviy tandir seti (6 dona)',
        description: '3 ta go‘shtli va 3 ta tovuqli issiq somsa + 2 ta sous',
        price: 68000,
        weight: '800 g',
        image: '/src/assets/images/food_tandoor_samsa_1797937091083.jpg',
      },
    ],
  },
  {
    id: 'burger_studio',
    name: 'Urban Smash Burger',
    category: 'Fast-fud',
    rating: 4.8,
    reviewsCount: 2920,
    deliveryMin: '20–30 daq',
    deliveryFee: 9000,
    minOrder: 35000,
    coverImage: '/src/assets/images/food_gourmet_burger_1797937090554.jpg',
    address: 'Toshkent City Mall, 3-qavat',
    items: [
      {
        id: 'ub_double_smash',
        name: 'Double Smash Cheeseburger',
        description: 'Ikki qavat mol go‘shti, eritilgan chedder, karamellangan piyoz va fri kartoshkasi',
        price: 58000,
        weight: '410 g',
        image: '/src/assets/images/food_gourmet_burger_1797937090554.jpg',
      },
      {
        id: 'ub_classic_set',
        name: 'Klassik Kombo Burger',
        description: 'Briosh bulochka, marinadlangan bodring, maxsus sous va qarsildoq fri',
        price: 49000,
        weight: '370 g',
        image: '/src/assets/images/food_gourmet_burger_1797937090554.jpg',
      },
    ],
  },
];

export interface HistoryRecord {
  id: string;
  service: 'taxi' | 'delivery' | 'food' | 'scooter';
  title: string;
  subtitle: string;
  amount: number;
  dateIso: string;
  status: 'Yakunlandi' | 'Bekor qilindi';
  paymentLabel: string;
  rating?: number;
  distanceKm?: number;
  driverOrCourier?: string;
}

export const INITIAL_HISTORY: HistoryRecord[] = [
  {
    id: 'hist_seed_1',
    service: 'taxi',
    title: 'Amir Temur xiyoboni → Toshkent City Mall',
    subtitle: 'Komfort · 3.8 km · 11 daq',
    amount: 24500,
    dateIso: '2026-12-20T14:20:00Z',
    status: 'Yakunlandi',
    paymentLabel: 'Uzcard •• 4821',
    rating: 5,
    distanceKm: 3.8,
    driverOrCourier: 'Sardor Karimov · 01 A 777 YZ',
  },
  {
    id: 'hist_seed_2',
    service: 'food',
    title: 'Besh Qozon — Markaziy Osh',
    subtitle: 'To‘y oshi (standart), Tandir somsa (2 dona)',
    amount: 77000,
    dateIso: '2026-12-19T12:45:00Z',
    status: 'Yakunlandi',
    paymentLabel: 'Humo •• 9012',
    rating: 5,
  },
];

export const RATING_TAGS = [
  'Toza salon',
  'Xushmuomala haydovchi',
  'Tez yetib keldi',
  'Sokin va xavfsiz haydash',
  'Zo‘r musiqa',
];

export const QUICK_DRIVER_MESSAGES = [
  'Hozir chiqyapman',
  'Kirish eshigi yonidaman',
  'Iltimos, ozgina kuting',
  'Raxmat, ko‘rishguncha!',
];
