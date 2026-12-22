import { PX_PER_KM, type MapNode, type RoadEdge } from '../data/tashkentMap';

export type TariffId = 'start' | 'comfort' | 'comfort_plus' | 'business' | 'delivery' | 'minivan';

export interface TariffSpec {
  id: TariffId;
  name: string;
  tagline: string;
  baseFare: number;
  perKm: number;
  perMin: number;
  minFare: number;
  seats: number;
  etaBonusMin: number;
  cars: string;
}

export interface RideOptions {
  airConditioning: boolean;
  childSeat: boolean;
  petFriendly: boolean;
  quietDriver: boolean;
}

export interface RouteResult {
  nodeIds: string[];
  points: Array<{ x: number; y: number }>;
  distanceKm: number;
  durationMin: number;
  roadNames: string[];
}

export interface PromoValidation {
  valid: boolean;
  code: string;
  discountPercent: number;
  flatDiscountSom: number;
  freeDelivery: boolean;
  message: string;
}

export interface FareBreakdown {
  tariffId: TariffId;
  rawFare: number;
  optionsFee: number;
  surgeAmount: number;
  discountAmount: number;
  finalFare: number;
  etaMin: number;
}

export const TARIFF_OPTION_PRICES = {
  airConditioning: 2000,
  childSeat: 6000,
  petFriendly: 8000,
  quietDriver: 0,
} as const;

export const PROMO_CODES: Record<
  string,
  { discountPercent: number; flatDiscountSom: number; freeDelivery: boolean; label: string }
> = {
  YANDEX15: {
    discountPercent: 15,
    flatDiscountSom: 0,
    freeDelivery: false,
    label: '15% chegirma',
  },
  SALOM: {
    discountPercent: 20,
    flatDiscountSom: 0,
    freeDelivery: false,
    label: '20% birinchi buyurtmaga',
  },
  TOSHKENT10: {
    discountPercent: 10,
    flatDiscountSom: 0,
    freeDelivery: false,
    label: '10% chegirma',
  },
  DOSTAVKA: {
    discountPercent: 0,
    flatDiscountSom: 0,
    freeDelivery: true,
    label: 'Bepul yetkazish',
  },
};

export function roundToNearest500(amount: number): number {
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  return Math.round(amount / 500) * 500;
}

export function formatSom(amount: number): string {
  const rounded = Math.max(0, Math.round(amount));
  const parts = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009');
  return `${parts} so‘m`;
}

export function distancePx(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function findNearestNode(
  x: number,
  y: number,
  nodes: MapNode[],
  landmarksOnly = false
): MapNode {
  const candidates = landmarksOnly ? nodes.filter((n) => n.isLandmark) : nodes;
  const list = candidates.length > 0 ? candidates : nodes;
  let best = list[0];
  let bestDist = Infinity;
  for (const node of list) {
    const d = Math.hypot(node.x - x, node.y - y);
    if (d < bestDist) {
      bestDist = d;
      best = node;
    }
  }
  return best;
}

export function findShortestPath(
  startId: string,
  endId: string,
  nodes: MapNode[],
  edges: RoadEdge[]
): RouteResult | null {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const startNode = nodeMap.get(startId);
  const endNode = nodeMap.get(endId);
  if (!startNode || !endNode) return null;

  if (startId === endId) {
    return {
      nodeIds: [startId],
      points: [{ x: startNode.x, y: startNode.y }],
      distanceKm: 0,
      durationMin: 0,
      roadNames: [],
    };
  }

  // Build undirected adjacency list
  const adj = new Map<string, Array<{ to: string; weightKm: number; speedKmh: number; roadName?: string }>>();
  for (const node of nodes) {
    adj.set(node.id, []);
  }
  for (const edge of edges) {
    const a = nodeMap.get(edge.from);
    const b = nodeMap.get(edge.to);
    if (!a || !b) continue;
    const weightKm = distancePx(a, b) / PX_PER_KM;
    adj.get(edge.from)?.push({ to: edge.to, weightKm, speedKmh: edge.speedKmh, roadName: edge.roadName });
    adj.get(edge.to)?.push({ to: edge.from, weightKm, speedKmh: edge.speedKmh, roadName: edge.roadName });
  }

  // Dijkstra by weighted travel time so highways are preferred realistically
  const distTime = new Map<string, number>();
  const distKmMap = new Map<string, number>();
  const prev = new Map<string, { nodeId: string; roadName?: string } | null>();
  const unvisited = new Set<string>(nodes.map((n) => n.id));

  for (const node of nodes) {
    distTime.set(node.id, Infinity);
    distKmMap.set(node.id, Infinity);
    prev.set(node.id, null);
  }
  distTime.set(startId, 0);
  distKmMap.set(startId, 0);

  while (unvisited.size > 0) {
    let current: string | null = null;
    let lowest = Infinity;
    for (const id of unvisited) {
      const val = distTime.get(id) ?? Infinity;
      if (val < lowest) {
        lowest = val;
        current = id;
      }
    }
    if (current === null || lowest === Infinity) break;
    if (current === endId) break;

    unvisited.delete(current);
    const neighbors = adj.get(current) ?? [];
    for (const neighbor of neighbors) {
      if (!unvisited.has(neighbor.to)) continue;
      // Add subtle traffic factor: effective urban speed ~68% of posted speed
      const effectiveSpeed = Math.max(18, neighbor.speedKmh * 0.68);
      const edgeMinutes = (neighbor.weightKm / effectiveSpeed) * 60;
      const altTime = lowest + edgeMinutes;
      if (altTime < (distTime.get(neighbor.to) ?? Infinity)) {
        distTime.set(neighbor.to, altTime);
        distKmMap.set(neighbor.to, (distKmMap.get(current) ?? 0) + neighbor.weightKm);
        prev.set(neighbor.to, { nodeId: current, roadName: neighbor.roadName });
      }
    }
  }

  if ((distTime.get(endId) ?? Infinity) === Infinity) return null;

  const nodeIds: string[] = [];
  const roadSet: string[] = [];
  let cursor: string | null = endId;
  while (cursor !== null) {
    nodeIds.unshift(cursor);
    const p = prev.get(cursor);
    if (p?.roadName && !roadSet.includes(p.roadName)) {
      roadSet.unshift(p.roadName);
    }
    cursor = p ? p.nodeId : null;
  }

  const points = nodeIds.map((id) => {
    const n = nodeMap.get(id)!;
    return { x: n.x, y: n.y };
  });

  const totalKm = Math.round((distKmMap.get(endId) ?? 0) * 10) / 10;
  // Minimum 3 minutes inside central traffic lights
  const totalMin = Math.max(3, Math.round((distTime.get(endId) ?? 0) + 1.5));

  return {
    nodeIds,
    points,
    distanceKm: totalKm,
    durationMin: totalMin,
    roadNames: roadSet,
  };
}

export function validatePromoCode(rawCode: string): PromoValidation {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return {
      valid: false,
      code: '',
      discountPercent: 0,
      flatDiscountSom: 0,
      freeDelivery: false,
      message: 'Promo-kodni kiriting',
    };
  }
  const match = PROMO_CODES[code];
  if (!match) {
    return {
      valid: false,
      code,
      discountPercent: 0,
      flatDiscountSom: 0,
      freeDelivery: false,
      message: `“${code}” promo-kodi topilmadi`,
    };
  }
  return {
    valid: true,
    code,
    discountPercent: match.discountPercent,
    flatDiscountSom: match.flatDiscountSom,
    freeDelivery: match.freeDelivery,
    message: `Faollashtirildi: ${match.label}`,
  };
}

export function calculateOptionsFee(options: RideOptions): number {
  let total = 0;
  if (options.airConditioning) total += TARIFF_OPTION_PRICES.airConditioning;
  if (options.childSeat) total += TARIFF_OPTION_PRICES.childSeat;
  if (options.petFriendly) total += TARIFF_OPTION_PRICES.petFriendly;
  if (options.quietDriver) total += TARIFF_OPTION_PRICES.quietDriver;
  return total;
}

export function calculateFare(
  tariff: TariffSpec,
  distanceKm: number,
  durationMin: number,
  surgeMultiplier = 1,
  options: RideOptions = {
    airConditioning: false,
    childSeat: false,
    petFriendly: false,
    quietDriver: false,
  },
  promoDiscountPercent = 0
): FareBreakdown {
  const tripCost = tariff.baseFare + distanceKm * tariff.perKm + durationMin * tariff.perMin;
  const rawFare = roundToNearest500(Math.max(tariff.minFare, tripCost));
  const optionsFee = tariff.id === 'delivery' ? 0 : calculateOptionsFee(options);
  const surgedTotal = roundToNearest500((rawFare + optionsFee) * Math.max(1, surgeMultiplier));
  const surgeAmount = Math.max(0, surgedTotal - (rawFare + optionsFee));
  const discountPct = Math.min(50, Math.max(0, promoDiscountPercent));
  const discountAmount = roundToNearest500((surgedTotal * discountPct) / 100);
  const finalFare = Math.max(tariff.minFare * 0.5, surgedTotal - discountAmount);

  return {
    tariffId: tariff.id,
    rawFare,
    optionsFee,
    surgeAmount,
    discountAmount,
    finalFare: roundToNearest500(finalFare),
    etaMin: Math.max(2, Math.round(tariff.etaBonusMin + (surgeMultiplier > 1.15 ? 2 : 0))),
  };
}

export function calculateDeliveryFare(
  distanceKm: number,
  durationMin: number,
  packageSize: 'small' | 'medium' | 'cargo',
  doorToDoor: boolean,
  promo?: PromoValidation | null
): number {
  const sizeBase = packageSize === 'small' ? 12000 : packageSize === 'medium' ? 20000 : 42000;
  const perKm = packageSize === 'cargo' ? 4200 : 2500;
  const doorFee = doorToDoor ? 7000 : 0;
  let total = roundToNearest500(sizeBase + distanceKm * perKm + durationMin * 250 + doorFee);
  if (promo?.valid) {
    if (promo.freeDelivery) {
      total = Math.max(doorFee, total - sizeBase);
    } else if (promo.discountPercent > 0) {
      total = roundToNearest500(total * (1 - promo.discountPercent / 100));
    }
  }
  return Math.max(5000, total);
}

export function calculateFoodTotals(
  items: Array<{ price: number; quantity: number }>,
  baseDeliveryFee: number,
  serviceFee: number,
  promo?: PromoValidation | null
): {
  subtotal: number;
  deliveryFee: number;
  serviceFee: number;
  discount: number;
  total: number;
} {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  if (subtotal <= 0) {
    return { subtotal: 0, deliveryFee: 0, serviceFee: 0, discount: 0, total: 0 };
  }
  const deliveryFee = promo?.valid && promo.freeDelivery ? 0 : baseDeliveryFee;
  const rawDiscount =
    promo?.valid && promo.discountPercent > 0
      ? roundToNearest500((subtotal * promo.discountPercent) / 100)
      : 0;
  const discount = Math.min(subtotal, rawDiscount);
  const total = Math.max(0, subtotal - discount + deliveryFee + serviceFee);
  return { subtotal, deliveryFee, serviceFee, discount, total };
}

export function calculateScooterCost(
  elapsedSeconds: number,
  unlockFee: number,
  perMinuteRate: number
): number {
  const safeSeconds = Math.max(0, elapsedSeconds);
  const startedMinutes = safeSeconds === 0 ? 0 : Math.ceil(safeSeconds / 60);
  return unlockFee + startedMinutes * perMinuteRate;
}

export function validateUzbekPhone(rawPhone: string): boolean {
  const digits = rawPhone.replace(/\D/g, '');
  // Accept 9 digits (90 123 45 67) or 12 digits (998 90 123 45 67)
  if (digits.length === 9) return true;
  if (digits.length === 12 && digits.startsWith('998')) return true;
  return false;
}

export function formatUzbekPhone(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  const local = digits.startsWith('998') ? digits.slice(3, 12) : digits.slice(0, 9);
  const p1 = local.slice(0, 2);
  const p2 = local.slice(2, 5);
  const p3 = local.slice(5, 7);
  const p4 = local.slice(7, 9);
  return `+998${p1 ? ` ${p1}` : ''}${p2 ? ` ${p2}` : ''}${p3 ? ` ${p3}` : ''}${p4 ? ` ${p4}` : ''}`;
}

export function interpolateAlongPolyline(
  points: Array<{ x: number; y: number }>,
  progress: number
): { x: number; y: number; angleDeg: number } {
  if (points.length === 0) return { x: 0, y: 0, angleDeg: 0 };
  if (points.length === 1) return { x: points[0].x, y: points[0].y, angleDeg: 0 };

  const clamped = Math.max(0, Math.min(1, progress));
  const segmentLengths: number[] = [];
  let totalLength = 0;

  for (let i = 0; i < points.length - 1; i++) {
    const len = distancePx(points[i], points[i + 1]);
    segmentLengths.push(len);
    totalLength += len;
  }

  if (totalLength === 0) return { x: points[0].x, y: points[0].y, angleDeg: 0 };

  const targetDist = totalLength * clamped;
  let accumulated = 0;

  for (let i = 0; i < segmentLengths.length; i++) {
    const segLen = segmentLengths[i];
    if (accumulated + segLen >= targetDist || i === segmentLengths.length - 1) {
      const localT = segLen > 0 ? Math.min(1, Math.max(0, (targetDist - accumulated) / segLen)) : 0;
      const a = points[i];
      const b = points[i + 1];
      const x = a.x + (b.x - a.x) * localT;
      const y = a.y + (b.y - a.y) * localT;
      const angleDeg = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
      return { x, y, angleDeg };
    }
    accumulated += segLen;
  }

  const last = points[points.length - 1];
  const prev = points[points.length - 2];
  return {
    x: last.x,
    y: last.y,
    angleDeg: (Math.atan2(last.y - prev.y, last.x - prev.x) * 180) / Math.PI,
  };
}

export function getRouteMidpoint(points: Array<{ x: number; y: number }>): { x: number; y: number } {
  const mid = interpolateAlongPolyline(points, 0.5);
  return { x: mid.x, y: mid.y };
}
