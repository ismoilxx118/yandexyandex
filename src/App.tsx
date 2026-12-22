import { useEffect, useMemo, useState } from 'react';
import { Car, Clock, Package, Utensils, Zap } from 'lucide-react';
import {
  DEFAULT_SAVED_PLACES,
  DRIVER_POOL,
  INITIAL_HISTORY,
  PAYMENT_METHODS,
  TARIFFS,
  type DriverProfile,
  type HistoryRecord,
} from './data/catalog';
import {
  SCOOTER_SEEDS,
  TASHKENT_EDGES,
  TASHKENT_NODES,
  type MapNode,
} from './data/tashkentMap';
import {
  calculateFare,
  findShortestPath,
  interpolateAlongPolyline,
  validatePromoCode,
  type PromoValidation,
  type RideOptions,
  type TariffId,
} from './utils/routing';
import { DeliveryPanel } from './components/DeliveryPanel';
import { FoodWorkspace } from './components/FoodWorkspace';
import { HistoryDrawer } from './components/HistoryDrawer';
import { YandexGoLogo } from './components/Icons';
import { ScooterPanel } from './components/ScooterPanel';
import { TashkentMap, type ActiveMapService } from './components/TashkentMap';
import { TaxiPanel, type RideStage } from './components/TaxiPanel';

const STORAGE_KEYS = {
  history: 'yandex_go_uz_history_v1',
  darkMode: 'yandex_go_uz_dark_v1',
} as const;

export default function App() {
  const [activeService, setActiveService] = useState<ActiveMapService>('taxi');
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.darkMode) === '1';
    } catch {
      return false;
    }
  });

  const [history, setHistory] = useState<HistoryRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.history);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed as HistoryRecord[];
      }
    } catch {
      // Fallback to seed history
    }
    return INITIAL_HISTORY;
  });

  const [historyOpen, setHistoryOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Route & Booking State
  const [pickupNodeId, setPickupNodeId] = useState('amir_temur');
  const [dropoffNodeId, setDropoffNodeId] = useState('toshkent_city');
  const [pinPickerMode, setPinPickerMode] = useState<'pickup' | 'dropoff' | null>(null);

  // Taxi booking state
  const [selectedTariffId, setSelectedTariffId] = useState<TariffId>('comfort');
  const [options, setOptions] = useState<RideOptions>({
    airConditioning: false,
    childSeat: false,
    petFriendly: false,
    quietDriver: false,
  });
  const [paymentId, setPaymentId] = useState('uzcard_4821');
  const [comment, setComment] = useState('');
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<PromoValidation | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);

  // Live Ride Simulation State
  const [rideStage, setRideStage] = useState<RideStage>('idle');
  const [assignedDriver, setAssignedDriver] = useState<DriverProfile | null>(null);
  const [stageProgress, setStageProgress] = useState(0);
  const [waitingSecondsLeft, setWaitingSecondsLeft] = useState(180);
  const [activeFare, setActiveFare] = useState(0);

  // Scooter State
  const [selectedScooterId, setSelectedScooterId] = useState<string | null>(SCOOTER_SEEDS[0].id);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem(STORAGE_KEYS.darkMode, darkMode ? '1' : '0');
    } catch {
      // Ignore storage quota errors
    }
  }, [darkMode]);

  // Persist history
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Computed Shortest Road Route
  const route = useMemo(
    () => findShortestPath(pickupNodeId, dropoffNodeId, TASHKENT_NODES, TASHKENT_EDGES),
    [pickupNodeId, dropoffNodeId]
  );

  // Realistic slight surge for airport or long rush trips
  const surgeMultiplier = useMemo(() => {
    if (dropoffNodeId === 'aeroport' || pickupNodeId === 'aeroport') return 1.15;
    return 1.0;
  }, [pickupNodeId, dropoffNodeId]);

  // Driver approach path (from a nearby landmark to pickup)
  const approachRoute = useMemo(() => {
    if (!assignedDriver) return null;
    const nearbyId =
      pickupNodeId === 'mustaqillik'
        ? 'paxtakor'
        : pickupNodeId === 'amir_temur'
        ? 'minor'
        : 'mustaqillik';
    return findShortestPath(nearbyId, pickupNodeId, TASHKENT_NODES, TASHKENT_EDGES);
  }, [assignedDriver, pickupNodeId]);

  // Smooth ride simulation progression timer
  useEffect(() => {
    if (rideStage === 'idle' || rideStage === 'completed') return;

    const timer = window.setInterval(() => {
      if (rideStage === 'searching') {
        setStageProgress((p) => {
          if (p >= 1) {
            setRideStage('approaching');
            return 0;
          }
          return p + 0.14;
        });
      } else if (rideStage === 'approaching') {
        setStageProgress((p) => {
          if (p >= 1) {
            setRideStage('waiting');
            setWaitingSecondsLeft(180);
            showToast('Haydovchi manzilda sizni kutmoqda!');
            return 1;
          }
          return p + 0.055;
        });
      } else if (rideStage === 'waiting') {
        setWaitingSecondsLeft((s) => Math.max(0, s - 1));
      } else if (rideStage === 'in_trip') {
        setStageProgress((p) => {
          if (p >= 1) {
            setRideStage('completed');
            return 1;
          }
          return p + 0.045;
        });
      }
    }, 350);

    return () => window.clearInterval(timer);
  }, [rideStage]);

  // Compute animated driver marker position along real road polyline
  const driverPosition = useMemo(() => {
    if (rideStage === 'approaching' && approachRoute && approachRoute.points.length > 1) {
      return interpolateAlongPolyline(approachRoute.points, stageProgress);
    }
    if (rideStage === 'waiting' && route && route.points.length > 0) {
      const p = route.points[0];
      return { x: p.x, y: p.y, angleDeg: 0 };
    }
    if (rideStage === 'in_trip' && route && route.points.length > 1) {
      return interpolateAlongPolyline(route.points, stageProgress);
    }
    return null;
  }, [rideStage, approachRoute, route, stageProgress]);

  const driverMapLabel =
    rideStage === 'approaching'
      ? assignedDriver?.plate
      : rideStage === 'waiting'
      ? 'Kutmoqda'
      : rideStage === 'in_trip'
      ? 'Safarda'
      : undefined;

  const handlePickNodeFromMap = (node: MapNode) => {
    if (pinPickerMode === 'pickup') {
      setPickupNodeId(node.id);
      setPinPickerMode(null);
      showToast(`Olib ketish: ${node.shortName ?? node.name}`);
    } else if (pinPickerMode === 'dropoff') {
      setDropoffNodeId(node.id);
      setPinPickerMode(null);
      showToast(`Borish manzili: ${node.shortName ?? node.name}`);
    } else {
      // Convenient default: clicking a landmark updates destination if idle
      if (rideStage === 'idle' && (activeService === 'taxi' || activeService === 'delivery')) {
        setDropoffNodeId(node.id);
        showToast(`Manzil tanlandi: ${node.shortName ?? node.name}`);
      }
    }
  };

  const handleApplyPromo = () => {
    const res = validatePromoCode(promoCodeInput);
    if (!res.valid) {
      setPromoError(res.message);
      setAppliedPromo(null);
      return;
    }
    setPromoError(null);
    setAppliedPromo(res);
    showToast(res.message);
  };

  const handleOrderRide = () => {
    if (!route || pickupNodeId === dropoffNodeId) return;
    const tariff = TARIFFS.find((t) => t.id === selectedTariffId) ?? TARIFFS[1];
    const fareInfo = calculateFare(
      tariff,
      route.distanceKm,
      route.durationMin,
      surgeMultiplier,
      options,
      appliedPromo?.valid ? appliedPromo.discountPercent : 0
    );
    const matchedDriver =
      DRIVER_POOL.find((d) => d.tariffIds.includes(tariff.id)) ?? DRIVER_POOL[0];

    setAssignedDriver(matchedDriver);
    setActiveFare(fareInfo.finalFare);
    setStageProgress(0.1);
    setRideStage('searching');
  };

  const handleAdvanceStage = () => {
    if (rideStage === 'searching') {
      setRideStage('approaching');
      setStageProgress(0.15);
    } else if (rideStage === 'approaching') {
      setRideStage('waiting');
      setWaitingSecondsLeft(180);
      setStageProgress(1);
    } else if (rideStage === 'waiting') {
      setRideStage('in_trip');
      setStageProgress(0.08);
    } else if (rideStage === 'in_trip') {
      setRideStage('completed');
      setStageProgress(1);
    }
  };

  const handleCancelRide = () => {
    setRideStage('idle');
    setAssignedDriver(null);
    setStageProgress(0);
    showToast('Buyurtma bekor qilindi');
  };

  const pushHistory = (entry: Omit<HistoryRecord, 'id' | 'dateIso' | 'status'>) => {
    const newRecord: HistoryRecord = {
      ...entry,
      id: `hist_${Date.now()}`,
      dateIso: new Date().toISOString(),
      status: 'Yakunlandi',
    };
    setHistory((prev) => [newRecord, ...prev]);
  };

  const handleCompleteFeedback = (rating: number, tip: number) => {
    const pickupName = TASHKENT_NODES.find((n) => n.id === pickupNodeId)?.name ?? 'Toshkent';
    const dropoffName = TASHKENT_NODES.find((n) => n.id === dropoffNodeId)?.name ?? 'Toshkent';
    const tariffName = TARIFFS.find((t) => t.id === selectedTariffId)?.name ?? 'Komfort';
    const payLabel = PAYMENT_METHODS.find((p) => p.id === paymentId)?.label ?? 'Karta';

    pushHistory({
      service: 'taxi',
      title: `${pickupName} → ${dropoffName}`,
      subtitle: `${tariffName} · ${route?.distanceKm ?? 0} km · ${route?.durationMin ?? 0} daq`,
      amount: activeFare + tip,
      paymentLabel: payLabel,
      rating,
      distanceKm: route?.distanceKm,
      driverOrCourier: assignedDriver
        ? `${assignedDriver.name} · ${assignedDriver.plate}`
        : undefined,
    });
    showToast('Rahmat! Safar tarixga saqlandi');
  };

  const pickupAddressText =
    TASHKENT_NODES.find((n) => n.id === pickupNodeId)?.name ?? 'Amir Temur xiyoboni';

  const navItems: Array<{ id: ActiveMapService; label: string; Icon: typeof Car }> = [
    { id: 'taxi', label: 'Taksi', Icon: Car },
    { id: 'delivery', label: 'Yetkazish', Icon: Package },
    { id: 'food', label: 'Taom', Icon: Utensils },
    { id: 'scooter', label: 'Skuter', Icon: Zap },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F5F1] dark:bg-[#141619] text-[#1C1C1E] dark:text-white">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8 bg-white/95 dark:bg-[#181B21]/95 backdrop-blur-md border-b border-black/8 dark:border-white/8 shrink-0">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => setActiveService('taxi')}
          className="whitespace-nowrap shrink-0 text-[#1C1C1E] dark:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FCE000] rounded-lg"
        >
          <YandexGoLogo />
        </button>

        {/* Zone 2: 4 concise single-line nav links (desktop) */}
        <nav
          aria-label="Asosiy xizmatlar"
          className="hidden md:flex items-center gap-7 text-sm font-semibold"
        >
          {navItems.map(({ id, label }) => {
            const active = activeService === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setActiveService(id);
                  setPinPickerMode(null);
                }}
                className={`relative py-2 whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'text-[#1C1C1E] dark:text-white'
                    : 'text-neutral-500 hover:text-[#1C1C1E] dark:text-neutral-400 dark:hover:text-white'
                }`}
              >
                {label}
                {active && (
                  <span
                    className="absolute left-0 right-0 -bottom-[14px] h-[3px] bg-[#FCE000] rounded-t-full"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            className="h-10 px-4 rounded-xl bg-[#F3F2ED] dark:bg-[#252932] hover:bg-[#FCE000] hover:text-[#1C1C1E] text-xs font-bold text-[#1C1C1E] dark:text-white flex items-center gap-2 whitespace-nowrap shrink-0 transition"
          >
            <Clock className="w-3.5 h-3.5" />
            Tarix ({history.length})
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 relative">
        {activeService === 'food' ? (
          <FoodWorkspace
            deliveryAddress={pickupAddressText}
            paymentId={paymentId}
            onNotify={showToast}
            onOrderComplete={(rec) => {
              pushHistory({
                service: 'food',
                title: rec.title,
                subtitle: rec.subtitle,
                amount: rec.amount,
                paymentLabel: rec.paymentLabel,
              });
              showToast('Buyurtma tarixga saqlandi!');
            }}
          />
        ) : (
          <div className="relative w-full h-[calc(100vh-4rem)] min-h-[600px] flex flex-col lg:block">
            {/* Full-bleed Interactive Tashkent Map */}
            <div className="relative w-full h-[38vh] min-h-[230px] lg:h-full lg:w-full shrink-0">
              <TashkentMap
                activeService={activeService}
                darkMode={darkMode}
                pickupNodeId={pickupNodeId}
                dropoffNodeId={dropoffNodeId}
                route={route}
                pinPickerMode={pinPickerMode}
                onPickNode={handlePickNodeFromMap}
                driverPosition={activeService === 'taxi' ? driverPosition : null}
                driverLabel={driverMapLabel}
                scooters={SCOOTER_SEEDS}
                selectedScooterId={selectedScooterId}
                onSelectScooter={(id) => {
                  setSelectedScooterId(id);
                  const sc = SCOOTER_SEEDS.find((s) => s.id === id);
                  if (sc) showToast(`Skuter ${sc.code} tanlandi (${sc.battery}%)`);
                }}
                rideStage={rideStage}
              />
            </div>

            {/* Floating Booking Card (Desktop left rail) / Bottom Sheet (Mobile) */}
            <section
              aria-label="Buyurtma paneli"
              className="flex-1 lg:flex-none overflow-y-auto panel-scroll bg-white dark:bg-[#191C22] border-t lg:border border-black/10 dark:border-white/10 rounded-t-3xl lg:rounded-3xl shadow-2xl p-5 pb-24 lg:pb-5 lg:w-[400px] lg:max-h-[calc(100%-32px)] lg:absolute lg:top-4 lg:left-4 z-20 -mt-5 lg:mt-0 relative"
            >
              {/* Mobile grab handle */}
              <div className="w-10 h-1 bg-neutral-300 dark:bg-neutral-700 rounded-full mx-auto mb-3 lg:hidden" />

              {activeService === 'taxi' && (
                <TaxiPanel
                  pickupNodeId={pickupNodeId}
                  dropoffNodeId={dropoffNodeId}
                  onChangePickup={setPickupNodeId}
                  onChangeDropoff={setDropoffNodeId}
                  onSwap={() => {
                    setPickupNodeId(dropoffNodeId);
                    setDropoffNodeId(pickupNodeId);
                  }}
                  pinPickerMode={pinPickerMode}
                  onTogglePinPicker={setPinPickerMode}
                  savedPlaces={DEFAULT_SAVED_PLACES}
                  route={route}
                  selectedTariffId={selectedTariffId}
                  onSelectTariff={setSelectedTariffId}
                  options={options}
                  onChangeOptions={setOptions}
                  paymentId={paymentId}
                  onChangePayment={setPaymentId}
                  comment={comment}
                  onChangeComment={setComment}
                  promoCodeInput={promoCodeInput}
                  onChangePromoInput={setPromoCodeInput}
                  appliedPromo={appliedPromo}
                  promoError={promoError}
                  onApplyPromo={handleApplyPromo}
                  onClearPromo={() => {
                    setAppliedPromo(null);
                    setPromoCodeInput('');
                    setPromoError(null);
                  }}
                  surgeMultiplier={surgeMultiplier}
                  rideStage={rideStage}
                  assignedDriver={assignedDriver}
                  stageProgress={stageProgress}
                  waitingSecondsLeft={waitingSecondsLeft}
                  activeFare={activeFare}
                  onOrderRide={handleOrderRide}
                  onCancelRide={handleCancelRide}
                  onAdvanceStage={handleAdvanceStage}
                  onCompleteFeedback={handleCompleteFeedback}
                  onResetAfterTrip={() => {
                    setRideStage('idle');
                    setAssignedDriver(null);
                    setStageProgress(0);
                  }}
                  onNotify={showToast}
                />
              )}

              {activeService === 'delivery' && (
                <DeliveryPanel
                  pickupNodeId={pickupNodeId}
                  dropoffNodeId={dropoffNodeId}
                  onChangePickup={setPickupNodeId}
                  onChangeDropoff={setDropoffNodeId}
                  onSwap={() => {
                    setPickupNodeId(dropoffNodeId);
                    setDropoffNodeId(pickupNodeId);
                  }}
                  pinPickerMode={pinPickerMode}
                  onTogglePinPicker={setPinPickerMode}
                  savedPlaces={DEFAULT_SAVED_PLACES}
                  route={route}
                  appliedPromo={appliedPromo}
                  onDeliveryComplete={(rec) => {
                    pushHistory({
                      service: 'delivery',
                      title: rec.title,
                      subtitle: rec.subtitle,
                      amount: rec.amount,
                      distanceKm: rec.distanceKm,
                      driverOrCourier: rec.driverOrCourier,
                      paymentLabel:
                        PAYMENT_METHODS.find((p) => p.id === paymentId)?.label ?? 'Karta',
                    });
                    showToast('Yetkazish tarixga saqlandi!');
                  }}
                />
              )}

              {activeService === 'scooter' && (
                <ScooterPanel
                  scooters={SCOOTER_SEEDS}
                  selectedScooterId={selectedScooterId}
                  onSelectScooter={setSelectedScooterId}
                  onScooterRideComplete={(rec) => {
                    pushHistory({
                      service: 'scooter',
                      title: rec.title,
                      subtitle: rec.subtitle,
                      amount: rec.amount,
                      paymentLabel:
                        PAYMENT_METHODS.find((p) => p.id === paymentId)?.label ?? 'Karta',
                    });
                    showToast('Skuter safari tarixga saqlandi!');
                  }}
                />
              )}
            </section>
          </div>
        )}
      </main>

      {/* Mobile Compact Bottom Tab Bar (under 15% cap: 58px height) */}
      <nav
        aria-label="Mobil xizmatlar"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-[58px] bg-white/95 dark:bg-[#181B21]/95 backdrop-blur-md border-t border-black/10 dark:border-white/10 grid grid-cols-4"
      >
        {navItems.map(({ id, label, Icon }) => {
          const active = activeService === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                setActiveService(id);
                setPinPickerMode(null);
              }}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition ${
                active
                  ? 'text-[#1C1C1E] dark:text-[#FCE000]'
                  : 'text-neutral-500 dark:text-neutral-400'
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? 'text-[#1C1C1E] dark:text-[#FCE000]' : ''}`} />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Toast feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#1C1C1E] text-white dark:bg-[#FCE000] dark:text-[#1C1C1E] text-xs font-bold shadow-xl whitespace-nowrap animate-yg-in"
        >
          {toast}
        </div>
      )}

      {/* History & Profile Drawer */}
      <HistoryDrawer
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        history={history}
        onClearHistory={() => {
          setHistory([]);
          showToast('Tarix tozalandi');
        }}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((v) => !v)}
        onPickPromoCode={(code) => {
          setPromoCodeInput(code);
          const res = validatePromoCode(code);
          if (res.valid) {
            setAppliedPromo(res);
            setPromoError(null);
            showToast(res.message);
          }
        }}
      />
    </div>
  );
}
