import { useEffect, useState } from 'react';
import { BatteryCharging, Pause, Play, Square, Zap } from 'lucide-react';
import { TASHKENT_NODES, type ScooterSeed } from '../data/tashkentMap';
import { calculateScooterCost, formatSom } from '../utils/routing';

interface ScooterPanelProps {
  scooters: ScooterSeed[];
  selectedScooterId: string | null;
  onSelectScooter: (id: string) => void;
  onScooterRideComplete: (record: {
    title: string;
    subtitle: string;
    amount: number;
  }) => void;
}

export function ScooterPanel({
  scooters,
  selectedScooterId,
  onSelectScooter,
  onScooterRideComplete,
}: ScooterPanelProps) {
  const [activeScooterId, setActiveScooterId] = useState<string | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const selectedScooter =
    scooters.find((s) => s.id === (activeScooterId ?? selectedScooterId)) ?? scooters[0];
  const nodeName =
    TASHKENT_NODES.find((n) => n.id === selectedScooter?.nodeId)?.shortName ?? 'Markaz';

  useEffect(() => {
    if (!activeScooterId || isPaused) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeScooterId, isPaused]);

  const currentCost = selectedScooter
    ? calculateScooterCost(elapsedSeconds, selectedScooter.unlockFee, selectedScooter.perMinuteRate)
    : 0;

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (activeScooterId && selectedScooter) {
    return (
      <div className="space-y-4 animate-yg-in">
        <div>
          <span className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
            {isPaused ? 'Pauzada' : 'Faol safar'} · {selectedScooter.code}
          </span>
          <h2 className="text-3xl font-extrabold font-mono-num tracking-tight text-[#1C1C1E] dark:text-white mt-1">
            {formatTimer(elapsedSeconds)}
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl bg-[#F3F2ED] dark:bg-[#23272F] p-3">
            <div className="text-[11px] text-neutral-500 dark:text-neutral-400">Joriy narx</div>
            <div className="text-base font-extrabold font-mono-num text-[#1C1C1E] dark:text-[#FCE000] mt-0.5">
              {formatSom(currentCost)}
            </div>
          </div>
          <div className="rounded-2xl bg-[#F3F2ED] dark:bg-[#23272F] p-3">
            <div className="text-[11px] text-neutral-500 dark:text-neutral-400">Zaryad</div>
            <div className="text-base font-extrabold font-mono-num text-[#1C1C1E] dark:text-white mt-0.5">
              {selectedScooter.battery}% · {selectedScooter.rangeKm} km
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setIsPaused((v) => !v)}
            className="flex-1 h-11 rounded-2xl bg-[#F3F2ED] dark:bg-[#262A33] text-[#1C1C1E] dark:text-white text-sm font-bold flex items-center justify-center gap-2 hover:bg-[#E7E4DC] dark:hover:bg-[#313641] transition"
          >
            {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            {isPaused ? 'Davom ettirish' : 'Pauza'}
          </button>
          <button
            type="button"
            onClick={() => {
              onScooterRideComplete({
                title: `Skuter ${selectedScooter.code} (${nodeName})`,
                subtitle: `${formatTimer(elapsedSeconds)} davom etdi`,
                amount: currentCost,
              });
              setActiveScooterId(null);
              setElapsedSeconds(0);
              setIsPaused(false);
            }}
            className="flex-1 h-11 rounded-2xl bg-[#FCE000] hover:bg-[#F2D200] text-[#1C1C1E] text-sm font-extrabold flex items-center justify-center gap-2 transition active:scale-[0.98]"
          >
            <Square className="w-4 h-4 fill-current" />
            Yakunlash
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-extrabold tracking-tight text-[#1C1C1E] dark:text-white">
          Elektro-skuterlar
        </h1>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
          Xaritadan skuter tanlang · Olish 3 000 so‘m + 1 200 so‘m/daq
        </p>
      </div>

      <div className="space-y-2 max-h-[300px] overflow-y-auto panel-scroll pr-1">
        {scooters.map((sc) => {
          const loc = TASHKENT_NODES.find((n) => n.id === sc.nodeId)?.shortName ?? 'Markaz';
          const isSelected = sc.id === selectedScooter?.id;
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => onSelectScooter(sc.id)}
              className={`w-full text-left p-3 rounded-2xl border transition flex items-center justify-between gap-3 ${
                isSelected
                  ? 'bg-white dark:bg-[#23272F] border-[#1C1C1E] dark:border-[#FCE000] ring-2 ring-[#FCE000]'
                  : 'bg-[#F3F2ED] dark:bg-[#1E2128] border-transparent hover:bg-[#EAE8E1]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#FCE000] text-[#1C1C1E] flex items-center justify-center shrink-0">
                  <Zap className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#1C1C1E] dark:text-white font-mono-num">
                    {sc.code}
                  </div>
                  <div className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                    {loc} · {sc.rangeKm} km zaxira
                  </div>
                </div>
              </div>
              <div className="inline-flex items-center gap-1 text-xs font-bold font-mono-num text-[#1C1C1E] dark:text-white shrink-0">
                <BatteryCharging className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                {sc.battery}%
              </div>
            </button>
          );
        })}
      </div>

      {selectedScooter && (
        <button
          type="button"
          onClick={() => {
            setActiveScooterId(selectedScooter.id);
            setElapsedSeconds(0);
            setIsPaused(false);
          }}
          className="w-full h-12 rounded-2xl bg-[#FCE000] hover:bg-[#F2D200] text-[#1C1C1E] text-sm font-extrabold flex items-center justify-between px-5 transition active:scale-[0.98]"
        >
          <span>{selectedScooter.code} ni boshlash</span>
          <span className="font-mono-num">3 000 so‘m</span>
        </button>
      )}
    </div>
  );
}
