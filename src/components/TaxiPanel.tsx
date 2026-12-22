import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  CreditCard,
  FastForward,
  MessageSquare,
  Phone,
  Send,
  ShieldCheck,
  Star,
  Tag,
  Wallet,
  X,
} from 'lucide-react';
import {
  PAYMENT_METHODS,
  QUICK_DRIVER_MESSAGES,
  RATING_TAGS,
  TAXI_COMFORT_PHOTO,
  TARIFFS,
  type DriverProfile,
  type SavedPlace,
} from '../data/catalog';
import { TASHKENT_NODES } from '../data/tashkentMap';
import {
  calculateFare,
  formatSom,
  type PromoValidation,
  type RideOptions,
  type RouteResult,
  type TariffId,
} from '../utils/routing';
import { AddressPicker } from './AddressPicker';
import { CarClassIcon, ImageWithFallback } from './Icons';

export type RideStage = 'idle' | 'searching' | 'approaching' | 'waiting' | 'in_trip' | 'completed';

interface ChatMessage {
  sender: 'user' | 'driver';
  text: string;
}

interface TaxiPanelProps {
  pickupNodeId: string;
  dropoffNodeId: string;
  onChangePickup: (nodeId: string) => void;
  onChangeDropoff: (nodeId: string) => void;
  onSwap: () => void;
  pinPickerMode: 'pickup' | 'dropoff' | null;
  onTogglePinPicker: (mode: 'pickup' | 'dropoff' | null) => void;
  savedPlaces: SavedPlace[];
  route: RouteResult | null;
  selectedTariffId: TariffId;
  onSelectTariff: (id: TariffId) => void;
  options: RideOptions;
  onChangeOptions: (opts: RideOptions) => void;
  paymentId: string;
  onChangePayment: (id: string) => void;
  comment: string;
  onChangeComment: (val: string) => void;
  promoCodeInput: string;
  onChangePromoInput: (val: string) => void;
  appliedPromo: PromoValidation | null;
  promoError: string | null;
  onApplyPromo: () => void;
  onClearPromo: () => void;
  surgeMultiplier: number;
  rideStage: RideStage;
  assignedDriver: DriverProfile | null;
  stageProgress: number;
  waitingSecondsLeft: number;
  activeFare: number;
  onOrderRide: () => void;
  onCancelRide: () => void;
  onAdvanceStage: () => void;
  onCompleteFeedback: (rating: number, tip: number, tags: string[]) => void;
  onResetAfterTrip: () => void;
  onNotify: (msg: string) => void;
}

export function TaxiPanel({
  pickupNodeId,
  dropoffNodeId,
  onChangePickup,
  onChangeDropoff,
  onSwap,
  pinPickerMode,
  onTogglePinPicker,
  savedPlaces,
  route,
  selectedTariffId,
  onSelectTariff,
  options,
  onChangeOptions,
  paymentId,
  onChangePayment,
  comment,
  onChangeComment,
  promoCodeInput,
  onChangePromoInput,
  appliedPromo,
  promoError,
  onApplyPromo,
  onClearPromo,
  surgeMultiplier,
  rideStage,
  assignedDriver,
  stageProgress,
  waitingSecondsLeft,
  activeFare,
  onOrderRide,
  onCancelRide,
  onAdvanceStage,
  onCompleteFeedback,
  onResetAfterTrip,
  onNotify,
}: TaxiPanelProps) {
  const [showOptions, setShowOptions] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { sender: 'driver', text: 'Assalomu alaykum! Buyurtmani qabul qildim, tez orada yetib boraman.' },
  ]);
  const [rating, setRating] = useState(5);
  const [tip, setTip] = useState(0);
  const [selectedTags, setSelectedTags] = useState<string[]>(['Toza salon']);

  const distanceKm = route?.distanceKm ?? 0;
  const durationMin = route?.durationMin ?? 0;
  const activeTariff = TARIFFS.find((t) => t.id === selectedTariffId) ?? TARIFFS[1];
  const activeFareInfo = calculateFare(
    activeTariff,
    distanceKm,
    durationMin,
    surgeMultiplier,
    options,
    appliedPromo?.valid ? appliedPromo.discountPercent : 0
  );
  const activePayment = PAYMENT_METHODS.find((p) => p.id === paymentId) ?? PAYMENT_METHODS[0];
  const pickupName = TASHKENT_NODES.find((n) => n.id === pickupNodeId)?.shortName ?? 'Boshlanish';
  const dropoffName = TASHKENT_NODES.find((n) => n.id === dropoffNodeId)?.shortName ?? 'Manzil';
  const samePoint = pickupNodeId === dropoffNodeId;

  const sendDriverMessage = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setChatMessages((prev) => [...prev, { sender: 'user', text: clean }]);
    setChatInput('');
    setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        { sender: 'driver', text: 'Tushundim, rahmat! Yo‘lda ehtiyot bo‘laman.' },
      ]);
    }, 900);
  };

  // --- ACTIVE RIDE TRACKING VIEWS ---
  if (rideStage === 'searching') {
    return (
      <div className="space-y-4 animate-yg-in">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[#1C1C1E] dark:text-white">
              Haydovchi qidirilmoqda...
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
              {activeTariff.name} · {formatSom(activeFare)} · {activePayment.label}
            </p>
          </div>
          <span className="font-mono-num text-sm font-semibold text-[#1C1C1E] dark:text-[#FCE000]">
            ~{activeFareInfo.etaMin} daq
          </span>
        </div>

        <div className="relative h-2 w-full rounded-full bg-[#EFECE4] dark:bg-[#2A2E37] overflow-hidden">
          <div
            className="absolute inset-y-0 left-0 bg-[#FCE000] transition-all duration-300"
            style={{ width: `${Math.max(12, Math.round(stageProgress * 100))}%` }}
          />
        </div>

        <div className="rounded-2xl bg-[#F3F2ED] dark:bg-[#23272F] p-3.5 text-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-neutral-500 dark:text-neutral-400 text-xs">Yo‘nalish</span>
            <span className="text-xs font-semibold tabular-nums text-[#1C1C1E] dark:text-white">
              {distanceKm} km · {durationMin} daq
            </span>
          </div>
          <div className="font-semibold text-[#1C1C1E] dark:text-white">
            {pickupName} → {dropoffName}
          </div>
          <div className="text-xs text-neutral-500 dark:text-neutral-400">
            Eng yaqin bo‘sh avtomobillarga so‘rov yuborildi
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onAdvanceStage}
            className="flex-1 h-11 rounded-xl bg-[#FCE000] hover:bg-[#F2D200] text-[#1C1C1E] text-sm font-bold flex items-center justify-center gap-2 transition active:scale-[0.98]"
          >
            <FastForward className="w-4 h-4" />
            Haydovchini darhol topish
          </button>
          <button
            type="button"
            onClick={onCancelRide}
            className="h-11 px-4 rounded-xl bg-[#F3F2ED] dark:bg-[#262A33] text-[#1C1C1E] dark:text-white text-sm font-semibold hover:bg-[#E7E4DC] dark:hover:bg-[#313641] transition"
          >
            Bekor qilish
          </button>
        </div>
      </div>
    );
  }

  if ((rideStage === 'approaching' || rideStage === 'waiting' || rideStage === 'in_trip') && assignedDriver) {
    const minsLeft =
      rideStage === 'approaching'
        ? Math.max(1, Math.ceil((1 - stageProgress) * 4))
        : rideStage === 'in_trip'
        ? Math.max(1, Math.ceil((1 - stageProgress) * durationMin))
        : 0;

    return (
      <div className="space-y-4 animate-yg-in">
        {/* Stage Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[#1C1C1E] dark:text-white">
              {rideStage === 'approaching' && `Haydovchi yo‘lda · ~${minsLeft} daq`}
              {rideStage === 'waiting' && 'Avtomobil sizni kutmoqda'}
              {rideStage === 'in_trip' && `Safarda · manzilga ~${minsLeft} daq`}
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
              {rideStage === 'approaching' && `${pickupName} nuqtasiga yetib kelmoqda`}
              {rideStage === 'waiting' &&
                `Bepul kutish: ${Math.floor(waitingSecondsLeft / 60)}:${String(waitingSecondsLeft % 60).padStart(2, '0')}`}
              {rideStage === 'in_trip' && `${dropoffName} tomon harakatlanmoqda`}
            </p>
          </div>
          <div className="text-right shrink-0">
            <div className="font-mono-num text-sm font-bold text-[#1C1C1E] dark:text-white">
              {formatSom(activeFare)}
            </div>
            <div className="text-[11px] text-neutral-500 dark:text-neutral-400">
              {activePayment.label}
            </div>
          </div>
        </div>

        {/* Live Progress Bar */}
        <div className="h-1.5 w-full rounded-full bg-[#EFECE4] dark:bg-[#2A2E37] overflow-hidden">
          <div
            className="h-full bg-[#FCE000] transition-all duration-300"
            style={{
              width:
                rideStage === 'waiting'
                  ? '100%'
                  : `${Math.max(8, Math.round(stageProgress * 100))}%`,
            }}
          />
        </div>

        {/* Driver & Car Card */}
        <div className="rounded-2xl bg-[#F3F2ED] dark:bg-[#23272F] p-3.5 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#1C1C1E] text-[#FCE000] font-bold text-base flex items-center justify-center shrink-0">
              {assignedDriver.initials}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-[#1C1C1E] dark:text-white truncate">
                  {assignedDriver.name}
                </span>
                <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#1C1C1E] dark:text-white">
                  <Star className="w-3.5 h-3.5 fill-[#FCE000] text-[#FCE000]" />
                  {assignedDriver.rating}
                </span>
              </div>
              <div className="text-xs text-neutral-600 dark:text-neutral-300 truncate">
                {assignedDriver.carColor} {assignedDriver.carModel}
              </div>
              <div className="mt-1 inline-flex items-center gap-1.5">
                <span className="font-mono-num text-xs font-bold tracking-wider px-2 py-0.5 rounded bg-white dark:bg-[#171A1F] border border-black/15 dark:border-white/15 text-[#1C1C1E] dark:text-white">
                  {assignedDriver.plate}
                </span>
                <span className="text-[11px] text-neutral-500 dark:text-neutral-400 tabular-nums">
                  {assignedDriver.trips.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009')} safar
                </span>
              </div>
            </div>
          </div>

          <ImageWithFallback
            src={TAXI_COMFORT_PHOTO}
            alt={assignedDriver.carModel}
            className="hidden sm:block w-full h-24 rounded-xl"
            fallbackTitle={`${assignedDriver.carColor} ${assignedDriver.carModel}`}
          />

          {/* Driver quick actions */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => onNotify(`Qo‘ng‘iroq qilinmoqda: ${assignedDriver.phone}`)}
              className="h-9 rounded-xl bg-white dark:bg-[#1A1D23] border border-black/8 dark:border-white/10 text-xs font-semibold text-[#1C1C1E] dark:text-white flex items-center justify-center gap-1.5 hover:bg-neutral-100 dark:hover:bg-[#2A2F3A] transition"
            >
              <Phone className="w-3.5 h-3.5" />
              Qo‘ng‘iroq
            </button>
            <button
              type="button"
              onClick={() => setShowChat((v) => !v)}
              className={`h-9 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                showChat
                  ? 'bg-[#1C1C1E] text-[#FCE000] border-[#1C1C1E]'
                  : 'bg-white dark:bg-[#1A1D23] border-black/8 dark:border-white/10 text-[#1C1C1E] dark:text-white hover:bg-neutral-100 dark:hover:bg-[#2A2F3A]'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              Xabar
            </button>
            <button
              type="button"
              onClick={() => onNotify('Safar havolasi yaqinlaringizga ulashish uchun nusxalandi')}
              className="h-9 rounded-xl bg-white dark:bg-[#1A1D23] border border-black/8 dark:border-white/10 text-xs font-semibold text-[#1C1C1E] dark:text-white flex items-center justify-center gap-1.5 hover:bg-neutral-100 dark:hover:bg-[#2A2F3A] transition"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Xavfsizlik
            </button>
          </div>

          {/* Inline Driver Chat */}
          {showChat && (
            <div className="pt-2 border-t border-black/8 dark:border-white/8 space-y-2 animate-yg-in">
              <div className="max-h-32 overflow-y-auto panel-scroll space-y-1.5">
                {chatMessages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`text-xs px-3 py-2 rounded-xl max-w-[88%] ${
                      m.sender === 'user'
                        ? 'ml-auto bg-[#1C1C1E] text-white dark:bg-[#FCE000] dark:text-[#1C1C1E]'
                        : 'bg-white dark:bg-[#1A1D23] text-[#1C1C1E] dark:text-neutral-100'
                    }`}
                  >
                    {m.text}
                  </div>
                ))}
              </div>
              <div className="flex gap-1 overflow-x-auto pb-1">
                {QUICK_DRIVER_MESSAGES.map((qm) => (
                  <button
                    key={qm}
                    type="button"
                    onClick={() => sendDriverMessage(qm)}
                    className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-white dark:bg-[#1A1D23] border border-black/8 dark:border-white/10 whitespace-nowrap shrink-0 hover:bg-[#FCE000] hover:text-[#1C1C1E] transition"
                  >
                    {qm}
                  </button>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendDriverMessage(chatInput);
                }}
                className="flex gap-1.5"
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Haydovchiga yozing..."
                  className="flex-1 h-9 px-3 rounded-xl bg-white dark:bg-[#1A1D23] border border-black/10 dark:border-white/10 text-xs focus:outline-none focus:ring-2 focus:ring-[#FCE000]"
                />
                <button
                  type="submit"
                  aria-label="Xabar yuborish"
                  className="w-9 h-9 rounded-xl bg-[#FCE000] text-[#1C1C1E] flex items-center justify-center shrink-0 hover:bg-[#F2D200] transition"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Stage Action Buttons */}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onAdvanceStage}
            className="flex-1 h-11 rounded-xl bg-[#FCE000] hover:bg-[#F2D200] text-[#1C1C1E] text-sm font-bold flex items-center justify-center gap-2 transition active:scale-[0.98]"
          >
            <FastForward className="w-4 h-4" />
            {rideStage === 'approaching' && 'Kelishini tezlashtirish'}
            {rideStage === 'waiting' && 'Chiqdim, safarni boshlash'}
            {rideStage === 'in_trip' && 'Manzilga yetib kelish'}
          </button>
          {rideStage !== 'in_trip' && (
            <button
              type="button"
              onClick={onCancelRide}
              className="h-11 px-4 rounded-xl bg-[#F3F2ED] dark:bg-[#262A33] text-[#1C1C1E] dark:text-white text-sm font-semibold hover:bg-[#E7E4DC] dark:hover:bg-[#313641] transition"
            >
              Bekor
            </button>
          )}
        </div>
      </div>
    );
  }

  if (rideStage === 'completed' && assignedDriver) {
    return (
      <div className="space-y-4 animate-yg-in">
        <div className="text-center pt-1">
          <div className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
            Safar muvaffaqiyatli yakunlandi
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#1C1C1E] dark:text-white mt-1 font-mono-num">
            {formatSom(activeFare + tip)}
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
            {pickupName} → {dropoffName} · {distanceKm} km · {activePayment.label}
          </p>
        </div>

        {/* Driver rating */}
        <div className="rounded-2xl bg-[#F3F2ED] dark:bg-[#23272F] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-[#1C1C1E] dark:text-white">
              {assignedDriver.name}ni baholang
            </span>
            <span className="text-xs text-neutral-500 dark:text-neutral-400">
              {assignedDriver.carModel}
            </span>
          </div>
          <div className="flex items-center justify-center gap-2 py-1">
            {[1, 2, 3, 4, 5].map((starVal) => (
              <button
                key={starVal}
                type="button"
                onClick={() => setRating(starVal)}
                aria-label={`${starVal} yulduz`}
                className="p-1.5 rounded-lg hover:scale-110 transition"
              >
                <Star
                  className={`w-7 h-7 transition ${
                    starVal <= rating
                      ? 'fill-[#FCE000] text-[#FCE000]'
                      : 'text-neutral-300 dark:text-neutral-600'
                  }`}
                />
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {RATING_TAGS.map((tag) => {
              const active = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() =>
                    setSelectedTags((prev) =>
                      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
                    )
                  }
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition border ${
                    active
                      ? 'bg-[#1C1C1E] text-[#FCE000] border-[#1C1C1E] dark:bg-[#FCE000] dark:text-[#1C1C1E]'
                      : 'bg-white dark:bg-[#1B1E24] text-neutral-600 dark:text-neutral-300 border-black/8 dark:border-white/10'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>

          {/* Tip */}
          <div className="pt-2 border-t border-black/8 dark:border-white/8">
            <div className="text-xs font-semibold text-neutral-600 dark:text-neutral-300 mb-2">
              Haydovchiga choychaqa
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {[0, 3000, 5000, 10000].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setTip(val)}
                  className={`h-9 rounded-xl text-xs font-semibold transition tabular-nums ${
                    tip === val
                      ? 'bg-[#FCE000] text-[#1C1C1E]'
                      : 'bg-white dark:bg-[#1B1E24] text-[#1C1C1E] dark:text-neutral-200 border border-black/8 dark:border-white/10'
                  }`}
                >
                  {val === 0 ? 'Yo‘q' : `${val / 1000} ming`}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onCompleteFeedback(rating, tip, selectedTags);
            onResetAfterTrip();
          }}
          className="w-full h-12 rounded-2xl bg-[#FCE000] hover:bg-[#F2D200] text-[#1C1C1E] text-sm font-bold transition active:scale-[0.98]"
        >
          Bahoni yuborish va yakunlash
        </button>
      </div>
    );
  }

  // --- DEFAULT BOOKING VIEW ---
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-extrabold tracking-tight text-[#1C1C1E] dark:text-white">
          Taksi chaqirish
        </h1>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5 tabular-nums">
          {samePoint
            ? 'Borish uchun boshqa manzil tanlang'
            : `${distanceKm} km · taxminan ${durationMin} daq yo‘lda`}
          {surgeMultiplier > 1.05 ? ` · Talab yuqori (×${surgeMultiplier.toFixed(1)})` : ''}
        </p>
      </div>

      <AddressPicker
        pickupNodeId={pickupNodeId}
        dropoffNodeId={dropoffNodeId}
        onChangePickup={onChangePickup}
        onChangeDropoff={onChangeDropoff}
        onSwap={onSwap}
        pinPickerMode={pinPickerMode}
        onTogglePinPicker={onTogglePinPicker}
        savedPlaces={savedPlaces}
      />

      {/* Tariffs Selector */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-300">
            Tarifni tanlang
          </span>
          <span className="text-xs text-neutral-500 dark:text-neutral-400">
            {activeTariff.cars}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {TARIFFS.map((tariff) => {
            const fare = calculateFare(
              tariff,
              distanceKm,
              durationMin,
              surgeMultiplier,
              options,
              appliedPromo?.valid ? appliedPromo.discountPercent : 0
            );
            const selected = tariff.id === selectedTariffId;
            const isWide = tariff.id === 'minivan';
            return (
              <button
                key={tariff.id}
                type="button"
                onClick={() => onSelectTariff(tariff.id)}
                className={`text-left p-2.5 rounded-2xl border transition ${
                  isWide
                    ? 'col-span-2 flex items-center justify-between gap-3 px-3.5 min-h-[62px]'
                    : 'flex flex-col justify-between min-h-[82px]'
                } ${
                  selected
                    ? 'bg-white dark:bg-[#23272F] border-[#1C1C1E] dark:border-[#FCE000] ring-2 ring-[#FCE000]'
                    : 'bg-[#F3F2ED] dark:bg-[#1E2128] border-transparent hover:bg-[#EAE8E1] dark:hover:bg-[#262B34]'
                }`}
              >
                {isWide ? (
                  <>
                    <div className="flex items-center gap-3 min-w-0">
                      <CarClassIcon tariffId={tariff.id} className="w-14 h-7 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#1C1C1E] dark:text-white leading-tight">
                          {tariff.name} · {tariff.seats} o‘rin
                        </div>
                        <div className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                          {tariff.tagline}
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs font-extrabold text-[#1C1C1E] dark:text-[#FCE000] font-mono-num">
                        {samePoint ? '—' : formatSom(fare.finalFare)}
                      </div>
                      <div className="text-[11px] text-neutral-500 dark:text-neutral-400 tabular-nums">
                        {fare.etaMin} daq
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-start justify-between gap-2 w-full">
                      <CarClassIcon tariffId={tariff.id} className="w-12 h-6 shrink-0" />
                      <span className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 tabular-nums">
                        {fare.etaMin} daq
                      </span>
                    </div>
                    <div className="mt-1.5">
                      <div className="text-xs font-bold text-[#1C1C1E] dark:text-white leading-tight">
                        {tariff.name}
                      </div>
                      <div className="text-xs font-extrabold text-[#1C1C1E] dark:text-[#FCE000] font-mono-num mt-0.5">
                        {samePoint ? '—' : formatSom(fare.finalFare)}
                      </div>
                    </div>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Expandable Options, Payment & Promo */}
      <div className="border-t border-black/8 dark:border-white/8 pt-3 space-y-2.5">
        <button
          type="button"
          onClick={() => setShowOptions((v) => !v)}
          className="w-full flex items-center justify-between text-xs font-semibold text-[#1C1C1E] dark:text-neutral-200 py-1 hover:opacity-80 transition"
        >
          <span>Istaklar, to‘lov va promo-kod</span>
          <span className="inline-flex items-center gap-1 text-neutral-500">
            {appliedPromo?.valid && (
              <span className="text-[#15803D] dark:text-[#4ADE80] font-bold">
                -{appliedPromo.discountPercent}%
              </span>
            )}
            {showOptions ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>

        {showOptions && (
          <div className="space-y-3 pt-1 animate-yg-in">
            {/* Payment method */}
            <div className="grid grid-cols-3 gap-1.5">
              {PAYMENT_METHODS.map((pm) => {
                const active = pm.id === paymentId;
                return (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => onChangePayment(pm.id)}
                    className={`p-2 rounded-xl border text-left transition ${
                      active
                        ? 'bg-[#1C1C1E] text-white border-[#1C1C1E] dark:bg-[#FCE000] dark:text-[#1C1C1E] dark:border-[#FCE000]'
                        : 'bg-[#F3F2ED] dark:bg-[#23272F] border-transparent text-[#1C1C1E] dark:text-neutral-200'
                    }`}
                  >
                    {pm.type === 'card' ? (
                      <CreditCard className="w-3.5 h-3.5 mb-1" />
                    ) : (
                      <Wallet className="w-3.5 h-3.5 mb-1" />
                    )}
                    <div className="text-[11px] font-bold truncate">{pm.label}</div>
                  </button>
                );
              })}
            </div>

            {/* Extra options checkboxes */}
            <div className="grid grid-cols-2 gap-1.5 text-xs">
              {[
                { key: 'airConditioning' as const, label: 'Konditsioner', extra: '+2 000' },
                { key: 'childSeat' as const, label: 'Bolalar o‘rindig‘i', extra: '+6 000' },
                { key: 'petFriendly' as const, label: 'Hayvon bilan', extra: '+8 000' },
                { key: 'quietDriver' as const, label: 'Sokin safar', extra: 'Bepul' },
              ].map((opt) => {
                const checked = options[opt.key];
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => onChangeOptions({ ...options, [opt.key]: !checked })}
                    className={`px-2.5 py-2 rounded-xl border text-left transition flex items-center justify-between gap-1 ${
                      checked
                        ? 'bg-[#FCE000]/25 border-[#D9B800] text-[#1C1C1E] dark:text-white'
                        : 'bg-[#F3F2ED] dark:bg-[#23272F] border-transparent text-neutral-700 dark:text-neutral-300'
                    }`}
                  >
                    <span className="font-semibold truncate">{opt.label}</span>
                    <span className="text-[10px] font-mono-num shrink-0 opacity-75">{opt.extra}</span>
                  </button>
                );
              })}
            </div>

            {/* Driver comment */}
            <input
              type="text"
              value={comment}
              onChange={(e) => onChangeComment(e.target.value)}
              placeholder="Haydovchiga izoh (masalan: 2-podyezd)"
              className="w-full h-9 px-3 rounded-xl bg-[#F3F2ED] dark:bg-[#23272F] border border-transparent focus:border-[#1C1C1E] dark:focus:border-[#FCE000] text-xs text-[#1C1C1E] dark:text-white focus:outline-none"
            />

            {/* Promo code */}
            <div className="space-y-1">
              <div className="flex gap-1.5">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={promoCodeInput}
                    onChange={(e) => onChangePromoInput(e.target.value.toUpperCase())}
                    placeholder="Promo-kod: YANDEX15"
                    className="w-full h-9 pl-8 pr-3 rounded-xl bg-[#F3F2ED] dark:bg-[#23272F] border border-transparent focus:border-[#1C1C1E] dark:focus:border-[#FCE000] text-xs font-mono-num uppercase text-[#1C1C1E] dark:text-white focus:outline-none"
                  />
                </div>
                {appliedPromo?.valid ? (
                  <button
                    type="button"
                    onClick={onClearPromo}
                    aria-label="Promo-kodni olib tashlash"
                    className="h-9 px-3 rounded-xl bg-neutral-200 dark:bg-[#2D323B] text-xs font-semibold flex items-center gap-1"
                  >
                    <X className="w-3.5 h-3.5" />
                    O‘chirish
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onApplyPromo}
                    className="h-9 px-3.5 rounded-xl bg-[#1C1C1E] dark:bg-white text-white dark:text-[#1C1C1E] text-xs font-bold whitespace-nowrap hover:opacity-90 transition"
                  >
                    Qo‘llash
                  </button>
                )}
              </div>
              {promoError && (
                <p className="text-[11px] font-medium text-red-600 dark:text-red-400">{promoError}</p>
              )}
              {appliedPromo?.valid && (
                <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                  {appliedPromo.message} (−{formatSom(activeFareInfo.discountAmount)})
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Primary Order CTA */}
      <button
        type="button"
        disabled={samePoint}
        onClick={onOrderRide}
        className="w-full h-12 rounded-2xl bg-[#FCE000] hover:bg-[#F2D200] disabled:opacity-45 disabled:cursor-not-allowed text-[#1C1C1E] text-sm font-extrabold flex items-center justify-between px-5 transition active:scale-[0.98] shadow-sm"
      >
        <span>Buyurtma berish</span>
        <span className="font-mono-num">
          {samePoint ? '—' : formatSom(activeFareInfo.finalFare)}
        </span>
      </button>
    </div>
  );
}
