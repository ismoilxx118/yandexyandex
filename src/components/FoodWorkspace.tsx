import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  FastForward,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Star,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { PAYMENT_METHODS, RESTAURANTS, type MenuItem, type Restaurant } from '../data/catalog';
import {
  calculateFoodTotals,
  formatSom,
  validatePromoCode,
  type PromoValidation,
} from '../utils/routing';
import { ImageWithFallback } from './Icons';

interface CartEntry {
  restaurantId: string;
  item: MenuItem;
  quantity: number;
}

interface FoodWorkspaceProps {
  deliveryAddress: string;
  paymentId: string;
  onOrderComplete: (record: {
    title: string;
    subtitle: string;
    amount: number;
    paymentLabel: string;
  }) => void;
  onNotify: (msg: string) => void;
}

const CATEGORIES = ['Barchasi', 'Milliy', 'Fast-fud', 'Somsa & Non', 'Sho‘rva'] as const;

type FoodOrderStage = 'idle' | 'cooking' | 'courier' | 'delivered';

export function FoodWorkspace({
  deliveryAddress,
  paymentId,
  onOrderComplete,
  onNotify,
}: FoodWorkspaceProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('Barchasi');
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string | null>(null);
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<PromoValidation | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [orderStage, setOrderStage] = useState<FoodOrderStage>('idle');
  const [activeOrderSummary, setActiveOrderSummary] = useState<{
    restaurantName: string;
    itemsText: string;
    total: number;
  } | null>(null);

  const filteredRestaurants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return RESTAURANTS.filter((r) => {
      const catMatch = category === 'Barchasi' || r.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.items.some((i) => i.name.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, category]);

  const selectedRestaurant: Restaurant | null = useMemo(
    () => RESTAURANTS.find((r) => r.id === selectedRestaurantId) ?? null,
    [selectedRestaurantId]
  );

  const cartRestaurant = useMemo(() => {
    if (cart.length === 0) return null;
    return RESTAURANTS.find((r) => r.id === cart[0].restaurantId) ?? null;
  }, [cart]);

  const totals = useMemo(() => {
    return calculateFoodTotals(
      cart.map((c) => ({ price: c.item.price, quantity: c.quantity })),
      cartRestaurant?.deliveryFee ?? 9000,
      3000,
      appliedPromo
    );
  }, [cart, cartRestaurant, appliedPromo]);

  const activePayment = PAYMENT_METHODS.find((p) => p.id === paymentId) ?? PAYMENT_METHODS[0];

  const getItemQty = (itemId: string) =>
    cart.find((c) => c.item.id === itemId)?.quantity ?? 0;

  const addItem = (restaurant: Restaurant, item: MenuItem) => {
    setCart((prev) => {
      // If adding from another restaurant, replace cart cleanly with notice
      if (prev.length > 0 && prev[0].restaurantId !== restaurant.id) {
        onNotify(`Savat ${restaurant.name} menyusiga yangilandi`);
        return [{ restaurantId: restaurant.id, item, quantity: 1 }];
      }
      const existing = prev.find((c) => c.item.id === item.id);
      if (existing) {
        return prev.map((c) =>
          c.item.id === item.id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { restaurantId: restaurant.id, item, quantity: 1 }];
    });
  };

  const decreaseItem = (itemId: string) => {
    setCart((prev) =>
      prev
        .map((c) => (c.item.id === itemId ? { ...c, quantity: c.quantity - 1 } : c))
        .filter((c) => c.quantity > 0)
    );
  };

  const handleApplyPromo = () => {
    const res = validatePromoCode(promoInput);
    if (!res.valid) {
      setPromoError(res.message);
      setAppliedPromo(null);
      return;
    }
    setPromoError(null);
    setAppliedPromo(res);
  };

  const handleCheckout = () => {
    if (cart.length === 0 || !cartRestaurant) return;
    const summary = {
      restaurantName: cartRestaurant.name,
      itemsText: cart.map((c) => `${c.item.name} ×${c.quantity}`).join(', '),
      total: totals.total,
    };
    setActiveOrderSummary(summary);
    setOrderStage('cooking');
    setCart([]);
    setSelectedRestaurantId(null);
  };

  const handleAdvanceOrder = () => {
    if (orderStage === 'cooking') {
      setOrderStage('courier');
    } else if (orderStage === 'courier') {
      setOrderStage('delivered');
      if (activeOrderSummary) {
        onOrderComplete({
          title: activeOrderSummary.restaurantName,
          subtitle: activeOrderSummary.itemsText,
          amount: activeOrderSummary.total,
          paymentLabel: activePayment.label,
        });
      }
    } else {
      setOrderStage('idle');
      setActiveOrderSummary(null);
    }
  };

  return (
    <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-12">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1C1C1E] dark:text-white">
            Taom yetkazish
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Manzil: <span className="font-semibold text-[#1C1C1E] dark:text-white">{deliveryAddress}</span> · Toshkentdagi eng sara restoranlar
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Restoran yoki taom qidirish..."
            aria-label="Restoran yoki taom qidirish"
            className="w-full h-11 pl-10 pr-4 rounded-2xl bg-white dark:bg-[#1E2128] border border-black/10 dark:border-white/10 text-sm text-[#1C1C1E] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FCE000]"
          />
        </div>
      </div>

      {/* Live Order Tracker Banner */}
      {orderStage !== 'idle' && activeOrderSummary && (
        <div className="mb-6 rounded-3xl bg-[#1C1C1E] text-white dark:bg-[#23272F] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-yg-in">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-[#FCE000] text-xs font-bold">
              {orderStage === 'delivered' && <CheckCircle2 className="w-4 h-4" />}
              {orderStage === 'cooking' && 'Oshxonada tayyorlanmoqda'}
              {orderStage === 'courier' && 'Kuryer taomni olib kelmoqda'}
              {orderStage === 'delivered' && 'Buyurtma yetkazildi! Yoqimli ishtaha'}
            </div>
            <div className="text-lg font-bold">{activeOrderSummary.restaurantName}</div>
            <div className="text-xs text-neutral-300">
              {activeOrderSummary.itemsText} · {formatSom(activeOrderSummary.total)}
            </div>
          </div>
          <button
            type="button"
            onClick={handleAdvanceOrder}
            className="h-11 px-5 rounded-2xl bg-[#FCE000] hover:bg-[#F2D200] text-[#1C1C1E] text-sm font-bold flex items-center justify-center gap-2 shrink-0 whitespace-nowrap transition"
          >
            {orderStage === 'delivered' ? (
              'Yangi buyurtma'
            ) : (
              <>
                <FastForward className="w-4 h-4" />
                {orderStage === 'cooking' ? 'Kuryerga topshirish' : 'Yetkazildi deb belgilash'}
              </>
            )}
          </button>
        </div>
      )}

      {/* Main Split: Restaurants Grid + Shopping Cart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-5">
          {/* Category Filters */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition ${
                    active
                      ? 'bg-[#1C1C1E] text-[#FCE000] dark:bg-[#FCE000] dark:text-[#1C1C1E]'
                      : 'bg-white dark:bg-[#1E2128] text-neutral-700 dark:text-neutral-300 border border-black/8 dark:border-white/8 hover:bg-neutral-50'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Restaurant Detail or Grid */}
          {selectedRestaurant ? (
            <div className="space-y-4 animate-yg-in">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-extrabold text-[#1C1C1E] dark:text-white">
                    {selectedRestaurant.name}
                  </h2>
                  <div className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5 flex items-center gap-2">
                    <span>{selectedRestaurant.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedRestaurant.deliveryMin}</span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedRestaurant.address}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedRestaurantId(null)}
                  className="h-9 px-3.5 rounded-xl bg-white dark:bg-[#23272F] border border-black/10 dark:border-white/10 text-xs font-semibold flex items-center gap-1.5 shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                  Barcha restoranlar
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {selectedRestaurant.items.map((item) => {
                  const qty = getItemQty(item.id);
                  return (
                    <div
                      key={item.id}
                      className="rounded-2xl bg-white dark:bg-[#1E2128] border border-black/8 dark:border-white/8 overflow-hidden flex flex-col"
                    >
                      <ImageWithFallback
                        src={item.image}
                        alt={item.name}
                        className="w-full h-44"
                        fallbackTitle={item.name}
                      />
                      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-sm font-bold text-[#1C1C1E] dark:text-white">
                              {item.name}
                            </h3>
                            <span className="text-[11px] text-neutral-500 shrink-0">
                              {item.weight}
                            </span>
                          </div>
                          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 line-clamp-2">
                            {item.description}
                          </p>
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-black/6 dark:border-white/6">
                          <span className="font-mono-num text-sm font-extrabold text-[#1C1C1E] dark:text-white">
                            {formatSom(item.price)}
                          </span>
                          {qty === 0 ? (
                            <button
                              type="button"
                              onClick={() => addItem(selectedRestaurant, item)}
                              className="h-9 px-4 rounded-xl bg-[#FCE000] hover:bg-[#F2D200] text-[#1C1C1E] text-xs font-bold flex items-center gap-1 transition"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              Qo‘shish
                            </button>
                          ) : (
                            <div className="flex items-center gap-2 bg-[#F3F2ED] dark:bg-[#2A2F3A] rounded-xl p-1">
                              <button
                                type="button"
                                onClick={() => decreaseItem(item.id)}
                                aria-label={`${item.name} sonini kamaytirish`}
                                className="w-7 h-7 rounded-lg bg-white dark:bg-[#1C1F26] flex items-center justify-center"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="font-mono-num text-xs font-bold min-w-[18px] text-center">
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => addItem(selectedRestaurant, item)}
                                aria-label={`${item.name} sonini oshirish`}
                                className="w-7 h-7 rounded-lg bg-[#FCE000] text-[#1C1C1E] flex items-center justify-center"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredRestaurants.length === 0 ? (
                <div className="sm:col-span-2 rounded-2xl bg-white dark:bg-[#1E2128] border border-black/8 dark:border-white/8 p-10 text-center text-sm text-neutral-500">
                  Qidiruv bo‘yicha restoran topilmadi
                </div>
              ) : (
                filteredRestaurants.map((rest) => (
                  <button
                    key={rest.id}
                    type="button"
                    onClick={() => setSelectedRestaurantId(rest.id)}
                    className="group text-left rounded-2xl bg-white dark:bg-[#1E2128] border border-black/8 dark:border-white/8 overflow-hidden hover:border-[#1C1C1E] dark:hover:border-[#FCE000] transition flex flex-col"
                  >
                    <ImageWithFallback
                      src={rest.coverImage}
                      alt={rest.name}
                      className="w-full h-44 group-hover:scale-[1.02] transition-transform duration-300"
                      fallbackTitle={rest.name}
                    />
                    <div className="p-4 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-base font-bold text-[#1C1C1E] dark:text-white leading-snug">
                          {rest.name}
                        </h3>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1C1C1E] dark:text-white shrink-0">
                          <Star className="w-3.5 h-3.5 fill-[#FCE000] text-[#FCE000]" />
                          {rest.rating}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                        <span>{rest.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {rest.deliveryMin}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num">
                          Yetkazish {formatSom(rest.deliveryFee)}
                        </span>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Sticky Shopping Cart Column */}
        <aside className="lg:col-span-4 lg:sticky lg:top-22 rounded-3xl bg-white dark:bg-[#1E2128] border border-black/8 dark:border-white/8 p-5 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#1C1C1E] dark:text-white flex items-center gap-2">
              <ShoppingBag className="w-4 h-4" />
              Savat
            </h2>
            {cart.length > 0 && (
              <button
                type="button"
                onClick={() => setCart([])}
                className="text-xs font-medium text-neutral-500 hover:text-red-600 flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Tozalash
              </button>
            )}
          </div>

          {cart.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <p className="text-sm font-semibold text-neutral-600 dark:text-neutral-300">
                Savatingiz hozircha bo‘sh
              </p>
              <p className="text-xs text-neutral-400">
                Istalgan restoranni ochib taom tanlang. Promo-kod: <span className="font-mono-num font-semibold text-neutral-600 dark:text-neutral-300">SALOM</span> (20%) yoki <span className="font-mono-num font-semibold text-neutral-600 dark:text-neutral-300">DOSTAVKA</span>
              </p>
            </div>
          ) : (
            <>
              {cartRestaurant && (
                <div className="text-xs text-neutral-500 dark:text-neutral-400 pb-2 border-b border-black/6 dark:border-white/6">
                  {cartRestaurant.name} · {cartRestaurant.deliveryMin}
                </div>
              )}

              <div className="space-y-3 max-h-60 overflow-y-auto panel-scroll pr-1">
                {cart.map((entry) => (
                  <div key={entry.item.id} className="flex items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-[#1C1C1E] dark:text-white truncate">
                        {entry.item.name}
                      </div>
                      <div className="text-[11px] font-mono-num text-neutral-500">
                        {formatSom(entry.item.price * entry.quantity)}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 bg-[#F3F2ED] dark:bg-[#2A2F3A] rounded-xl p-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => decreaseItem(entry.item.id)}
                        aria-label={`${entry.item.name} ni kamaytirish`}
                        className="w-6 h-6 rounded-lg bg-white dark:bg-[#1C1F26] flex items-center justify-center"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-mono-num text-xs font-bold w-4 text-center">
                        {entry.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => cartRestaurant && addItem(cartRestaurant, entry.item)}
                        aria-label={`${entry.item.name} ni oshirish`}
                        className="w-6 h-6 rounded-lg bg-[#FCE000] text-[#1C1C1E] flex items-center justify-center"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Promo code */}
              <div className="space-y-1 pt-2 border-t border-black/6 dark:border-white/6">
                <div className="flex gap-1.5">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                      placeholder="SALOM yoki DOSTAVKA"
                      className="w-full h-9 pl-8 pr-2.5 rounded-xl bg-[#F3F2ED] dark:bg-[#2A2F3A] text-xs font-mono-num uppercase focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="h-9 px-3 rounded-xl bg-[#1C1C1E] dark:bg-white text-white dark:text-[#1C1C1E] text-xs font-bold shrink-0"
                  >
                    OK
                  </button>
                </div>
                {promoError && <p className="text-[11px] text-red-600">{promoError}</p>}
                {appliedPromo?.valid && (
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
                    {appliedPromo.message}
                  </p>
                )}
              </div>

              {/* Totals */}
              <div className="space-y-1.5 text-xs pt-2 border-t border-black/6 dark:border-white/6 tabular-nums">
                <div className="flex justify-between text-neutral-500">
                  <span>Taomlar</span>
                  <span className="font-mono-num">{formatSom(totals.subtotal)}</span>
                </div>
                <div className="flex justify-between text-neutral-500">
                  <span>Yetkazish</span>
                  <span className="font-mono-num">
                    {totals.deliveryFee === 0 ? 'Bepul' : formatSom(totals.deliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between text-neutral-500">
                  <span>Xizmat haqi</span>
                  <span className="font-mono-num">{formatSom(totals.serviceFee)}</span>
                </div>
                {totals.discount > 0 && (
                  <div className="flex justify-between text-emerald-700 dark:text-emerald-400 font-semibold">
                    <span>Chegirma</span>
                    <span className="font-mono-num">−{formatSom(totals.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-extrabold text-[#1C1C1E] dark:text-white pt-1.5">
                  <span>Jami</span>
                  <span className="font-mono-num">{formatSom(totals.total)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCheckout}
                className="w-full h-12 rounded-2xl bg-[#FCE000] hover:bg-[#F2D200] text-[#1C1C1E] text-sm font-extrabold flex items-center justify-between px-5 transition active:scale-[0.98]"
              >
                <span>Buyurtma berish</span>
                <span className="font-mono-num">{formatSom(totals.total)}</span>
              </button>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
