import test from 'node:test';
import assert from 'node:assert/strict';
import { TASHKENT_NODES, TASHKENT_EDGES } from '../data/tashkentMap';
import {
  calculateDeliveryFare,
  calculateFare,
  calculateFoodTotals,
  calculateScooterCost,
  findNearestNode,
  findShortestPath,
  formatSom,
  interpolateAlongPolyline,
  validatePromoCode,
  validateUzbekPhone,
  type TariffSpec,
} from './routing';

const comfortTariff: TariffSpec = {
  id: 'comfort',
  name: 'Komfort',
  tagline: 'Keng salon',
  baseFare: 12000,
  perKm: 2800,
  perMin: 500,
  minFare: 14000,
  seats: 4,
  etaBonusMin: 3,
  cars: 'Kia K5, BYD Han',
};

test('findShortestPath computes valid road route across Tashkent', () => {
  const route = findShortestPath('amir_temur', 'aeroport', TASHKENT_NODES, TASHKENT_EDGES);
  assert.ok(route !== null);
  assert.equal(route!.nodeIds[0], 'amir_temur');
  assert.equal(route!.nodeIds[route!.nodeIds.length - 1], 'aeroport');
  assert.ok(route!.distanceKm > 3 && route!.distanceKm < 12);
  assert.ok(route!.durationMin >= 5);
  assert.ok(route!.points.length >= 3);
});

test('findShortestPath handles identical start and destination', () => {
  const route = findShortestPath('chorsu', 'chorsu', TASHKENT_NODES, TASHKENT_EDGES);
  assert.ok(route !== null);
  assert.equal(route!.distanceKm, 0);
  assert.equal(route!.durationMin, 0);
  assert.equal(route!.points.length, 1);
});

test('findNearestNode snaps coordinate accurately to closest landmark', () => {
  const node = findNearestNode(622, 348, TASHKENT_NODES, true);
  assert.equal(node.id, 'amir_temur');
});

test('calculateFare applies options, surge, and promo discount accurately', () => {
  const base = calculateFare(comfortTariff, 5, 10, 1);
  // 12000 + 14000 + 5000 = 31000
  assert.equal(base.finalFare, 31000);
  assert.equal(base.optionsFee, 0);

  const withOptions = calculateFare(
    comfortTariff,
    5,
    10,
    1,
    { airConditioning: true, childSeat: true, petFriendly: false, quietDriver: true },
    0
  );
  assert.equal(withOptions.optionsFee, 8000);
  assert.equal(withOptions.finalFare, 39000);

  const withPromo = calculateFare(
    comfortTariff,
    5,
    10,
    1,
    { airConditioning: false, childSeat: false, petFriendly: false, quietDriver: false },
    15
  );
  assert.ok(withPromo.discountAmount > 0);
  assert.equal(withPromo.finalFare, withPromo.rawFare - withPromo.discountAmount);
});

test('validatePromoCode accepts valid codes and rejects unknown codes', () => {
  const good = validatePromoCode('yandex15');
  assert.equal(good.valid, true);
  assert.equal(good.discountPercent, 15);

  const freeDel = validatePromoCode('DOSTAVKA');
  assert.equal(freeDel.valid, true);
  assert.equal(freeDel.freeDelivery, true);

  const bad = validatePromoCode('NOTREAL');
  assert.equal(bad.valid, false);
});

test('calculateDeliveryFare and calculateFoodTotals handle free delivery promo', () => {
  const freePromo = validatePromoCode('DOSTAVKA');
  const normal = calculateDeliveryFare(4, 10, 'medium', true, null);
  const discounted = calculateDeliveryFare(4, 10, 'medium', true, freePromo);
  assert.ok(discounted < normal);

  const emptyCart = calculateFoodTotals([], 9000, 3000, null);
  assert.equal(emptyCart.total, 0);

  const foodTotals = calculateFoodTotals(
    [{ price: 40000, quantity: 2 }],
    9000,
    3000,
    validatePromoCode('SALOM')
  );
  assert.equal(foodTotals.subtotal, 80000);
  assert.equal(foodTotals.discount, 16000);
  assert.equal(foodTotals.total, 76000);
});

test('calculateScooterCost charges unlock fee plus started minutes', () => {
  assert.equal(calculateScooterCost(0, 3000, 1200), 3000);
  assert.equal(calculateScooterCost(15, 3000, 1200), 4200);
  assert.equal(calculateScooterCost(61, 3000, 1200), 5400);
});

test('validateUzbekPhone validates 9 and 12 digit Uzbek phone formats', () => {
  assert.equal(validateUzbekPhone('+998 90 123 45 67'), true);
  assert.equal(validateUzbekPhone('901234567'), true);
  assert.equal(validateUzbekPhone('12345'), false);
  assert.equal(validateUzbekPhone('+7 900 123 45 67'), false);
});

test('interpolateAlongPolyline finds midpoint and heading accurately', () => {
  const mid = interpolateAlongPolyline(
    [
      { x: 0, y: 0 },
      { x: 100, y: 0 },
      { x: 100, y: 100 },
    ],
    0.5
  );
  assert.equal(Math.round(mid.x), 100);
  assert.equal(Math.round(mid.y), 0);
});

test('formatSom formats numbers with thin separators and Uzbek currency', () => {
  assert.match(formatSom(24500), /^24\s?500 so‘m$/);
});
