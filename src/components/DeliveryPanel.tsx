import { useState } from 'react';
import { Box, CheckCircle2, FastForward, Package, Truck } from 'lucide-react';
import { COURIER_POOL, type CourierProfile, type SavedPlace } from '../data/catalog';
import { TASHKENT_NODES } from '../data/tashkentMap';
import {
  calculateDeliveryFare,
  formatSom,
  formatUzbekPhone,
  validateUzbekPhone,
  type PromoValidation,
  type RouteResult,
} from '../utils/routing';
import { AddressPicker } from './AddressPicker';

interface DeliveryPanelProps {
  pickupNodeId: string;
  dropoffNodeId: string;
  onChangePickup: (nodeId: string) => void;
  onChangeDropoff: (nodeId: string) => void;
  onSwap: () => void;
  pinPickerMode: 'pickup' | 'dropoff' | null;
  onTogglePinPicker: (mode: 'pickup' | 'dropoff' | null) => void;
  savedPlaces: SavedPlace[];
  route: RouteResult | null;
  appliedPromo: PromoValidation | null;
  onDeliveryComplete: (record: {
    title: string;
    subtitle: string;
    amount: number;
    distanceKm: number;
    driverOrCourier: string;
  }) => void;
}

type PackageSize = 'small' | 'medium' | 'cargo';
type DeliveryStage = 'idle' | 'assigned' | 'on_way' | 'delivered';

export function DeliveryPanel({
  pickupNodeId,
  dropoffNodeId,
  onChangePickup,
  onChangeDropoff,
  onSwap,
  pinPickerMode,
  onTogglePinPicker,
  savedPlaces,
  route,
  appliedPromo,
  onDeliveryComplete,
}: DeliveryPanelProps) {
  const [size, setSize] = useState<PackageSize>('small');
  const [doorToDoor, setDoorToDoor] = useState(true);
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('+998 90 ');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [stage, setStage] = useState<DeliveryStage>('idle');
  const [courier, setCourier] = useState<CourierProfile | null>(null);

  const distanceKm = route?.distanceKm ?? 0;
  const durationMin = route?.durationMin ?? 0;
  const fare = calculateDeliveryFare(distanceKm, durationMin, size, doorToDoor, appliedPromo);
  const samePoint = pickupNodeId === dropoffNodeId;
  const pickupName = TASHKENT_NODES.find((n) => n.id === pickupNodeId)?.shortName ?? 'Yuboruvchi';
  const dropoffName = TASHKENT_NODES.find((n) => n.id === dropoffNodeId)?.shortName ?? 'Qabul qiluvchi';

  const handleOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (samePoint) {
      setError('Yuborish va yetkazish manzillari bir xil bo‘lmasligi kerak.');
      return;
    }
    if (recipientName.trim().length < 2) {
      setError('Qabul qiluvchining ismini kiriting.');
      return;
    }
    if (!validateUzbekPhone(recipientPhone)) {
      setError('To‘g‘ri telefon raqamini kiriting (masalan: +998 90 123 45 67).');
      return;
    }
    setError(null);
    const chosen = size === 'cargo' ? COURIER_POOL[1] : COURIER_POOL[0];
    setCourier(chosen);
    setStage('assigned');
  };

  const handleNextStage = () => {
    if (stage === 'assigned') {
      setStage('on_way');
    } else if (stage === 'on_way') {
      setStage('delivered');
      if (courier) {
        onDeliveryComplete({
          title: `Yetkazish: ${pickupName} → ${dropoffName}`,
          subtitle: `${
            size === 'small' ? 'Kichik posilka' : size === 'medium' ? 'O‘rta quti' : 'Yuk yetkazish'
          } · ${recipientName.trim()}`,
          amount: fare,
          distanceKm,
          driverOrCourier: `${courier.name} · ${courier.plate}`,
        });
      }
    } else {
      setStage('idle');
      setCourier(null);
    }
  };

  if (stage !== 'idle' && courier) {
    return (
      <div className="space-y-4 animate-yg-in">
        <div>
          <h2 className="text-lg font-bold text-[#1C1C1E] dark:text-white">
            {stage === 'assigned' && 'Kuryer buyurtmani qabul qildi'}
            {stage === 'on_way' && 'Jo‘natma yo‘lda'}
            {stage === 'delivered' && 'Jo‘natma yetkazildi'}
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            {pickupName} → {dropoffName} · {recipientName} ({formatUzbekPhone(recipientPhone)})
          </p>
        </div>

        <div className="flex items-center gap-2">
          {(['assigned', 'on_way', 'delivered'] as const).map((s, idx) => {
            const reached =
              (stage === 'assigned' && idx === 0) ||
              (stage === 'on_way' && idx <= 1) ||
              stage === 'delivered';
            return (
              <div
                key={s}
                className={`h-1.5 flex-1 rounded-full transition-colors ${
                  reached ? 'bg-[#FCE000]' : 'bg-[#EAE7DF] dark:bg-[#2A2E37]'
                }`}
              />
            );
          })}
        </div>

        <div className="rounded-2xl bg-[#F3F2ED] dark:bg-[#23272F] p-4 flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#1C1C1E] text-[#FCE000] font-bold flex items-center justify-center shrink-0">
            {stage === 'delivered' ? <CheckCircle2 className="w-5 h-5" /> : courier.initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-bold text-[#1C1C1E] dark:text-white truncate">
              {courier.name}
            </div>
            <div className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
              {courier.vehicle} · {courier.plate}
            </div>
          </div>
          <div className="text-right shrink-0 font-mono-num text-sm font-bold text-[#1C1C1E] dark:text-white">
            {formatSom(fare)}
          </div>
        </div>

        <button
          type="button"
          onClick={handleNextStage}
          className="w-full h-11 rounded-2xl bg-[#FCE000] hover:bg-[#F2D200] text-[#1C1C1E] text-sm font-bold flex items-center justify-center gap-2 transition active:scale-[0.98]"
        >
          {stage === 'delivered' ? (
            'Yangi yetkazish buyurtmasi'
          ) : (
            <>
              <FastForward className="w-4 h-4" />
              {stage === 'assigned' ? 'Kuryer olib ketdi' : 'Yetkazishni yakunlash'}
            </>
          )}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleOrder} className="space-y-4">
      <div>
        <h1 className="text-xl font-extrabold tracking-tight text-[#1C1C1E] dark:text-white">
          Yetkazish
        </h1>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5 tabular-nums">
          Hujjatlar, sovg‘alar va yuklarni Toshkent bo‘ylab yuboring · {distanceKm} km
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
        pickupLabel="Qayerdan olamiz"
        dropoffLabel="Qayerga yetkazamiz"
      />

      {/* Package Size */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { id: 'small' as const, label: 'Kichik', desc: '10 kg gacha', Icon: Package },
          { id: 'medium' as const, label: 'O‘rta', desc: '20 kg gacha', Icon: Box },
          { id: 'cargo' as const, label: 'Yuk', desc: 'Damas / Labo', Icon: Truck },
        ].map(({ id, label, desc, Icon }) => {
          const active = size === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setSize(id)}
              className={`p-2.5 rounded-2xl border text-left transition ${
                active
                  ? 'bg-white dark:bg-[#23272F] border-[#1C1C1E] dark:border-[#FCE000] ring-2 ring-[#FCE000]'
                  : 'bg-[#F3F2ED] dark:bg-[#1E2128] border-transparent hover:bg-[#EAE8E1]'
              }`}
            >
              <Icon className="w-4 h-4 mb-1.5 text-[#1C1C1E] dark:text-[#FCE000]" />
              <div className="text-xs font-bold text-[#1C1C1E] dark:text-white">{label}</div>
              <div className="text-[11px] text-neutral-500 dark:text-neutral-400">{desc}</div>
            </button>
          );
        })}
      </div>

      {/* Door to door toggle */}
      <label className="flex items-center justify-between p-3 rounded-2xl bg-[#F3F2ED] dark:bg-[#23272F] cursor-pointer">
        <div>
          <div className="text-xs font-bold text-[#1C1C1E] dark:text-white">
            Eshikdan eshikkacha
          </div>
          <div className="text-[11px] text-neutral-500 dark:text-neutral-400">
            Kuryer xonadongacha chiqib topshiradi (+7 000 so‘m)
          </div>
        </div>
        <input
          type="checkbox"
          checked={doorToDoor}
          onChange={(e) => setDoorToDoor(e.target.checked)}
          className="w-5 h-5 accent-[#1C1C1E]"
        />
      </label>

      {/* Recipient info */}
      <div className="space-y-2">
        <input
          type="text"
          value={recipientName}
          onChange={(e) => setRecipientName(e.target.value)}
          placeholder="Qabul qiluvchining ismi"
          aria-label="Qabul qiluvchining ismi"
          className="w-full h-10 px-3.5 rounded-xl bg-[#F3F2ED] dark:bg-[#23272F] text-sm text-[#1C1C1E] dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FCE000]"
        />
        <input
          type="tel"
          value={recipientPhone}
          onChange={(e) => setRecipientPhone(e.target.value)}
          placeholder="+998 90 123 45 67"
          aria-label="Qabul qiluvchining telefon raqami"
          className="w-full h-10 px-3.5 rounded-xl bg-[#F3F2ED] dark:bg-[#23272F] text-sm font-mono-num text-[#1C1C1E] dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FCE000]"
        />
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Jo‘natma haqida qisqa izoh (ixtiyoriy)"
          className="w-full h-9 px-3.5 rounded-xl bg-[#F3F2ED] dark:bg-[#23272F] text-xs text-[#1C1C1E] dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FCE000]"
        />
      </div>

      {error && (
        <p className="text-xs font-medium text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        className="w-full h-12 rounded-2xl bg-[#FCE000] hover:bg-[#F2D200] text-[#1C1C1E] text-sm font-extrabold flex items-center justify-between px-5 transition active:scale-[0.98]"
      >
        <span>Kuryer chaqirish</span>
        <span className="font-mono-num">{samePoint ? '—' : formatSom(fare)}</span>
      </button>
    </form>
  );
}
