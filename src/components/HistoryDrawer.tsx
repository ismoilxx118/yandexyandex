import { Car, Check, Moon, Package, Sun, Tag, Trash2, Utensils, X, Zap } from 'lucide-react';
import { PAYMENT_METHODS, type HistoryRecord } from '../data/catalog';
import { formatSom, PROMO_CODES } from '../utils/routing';

interface HistoryDrawerProps {
  open: boolean;
  onClose: () => void;
  history: HistoryRecord[];
  onClearHistory: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onPickPromoCode: (code: string) => void;
}

export function HistoryDrawer({
  open,
  onClose,
  history,
  onClearHistory,
  darkMode,
  onToggleDarkMode,
  onPickPromoCode,
}: HistoryDrawerProps) {
  if (!open) return null;

  const UZ_MONTHS = ['yan', 'fev', 'mar', 'apr', 'may', 'iyun', 'iyul', 'avg', 'sen', 'okt', 'noy', 'dek'];

  const formatDate = (iso: string) => {
    try {
      const d = new Date(iso);
      const day = d.getDate();
      const month = UZ_MONTHS[d.getMonth()] ?? '';
      const hh = String(d.getHours()).padStart(2, '0');
      const mm = String(d.getMinutes()).padStart(2, '0');
      return `${day} ${month}, ${hh}:${mm}`;
    } catch {
      return '';
    }
  };

  const renderIcon = (service: HistoryRecord['service']) => {
    if (service === 'food') return <Utensils className="w-4 h-4" />;
    if (service === 'delivery') return <Package className="w-4 h-4" />;
    if (service === 'scooter') return <Zap className="w-4 h-4" />;
    return <Car className="w-4 h-4" />;
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <dialog
        open
        aria-label="Safarlar tarixi va sozlamalar"
        className="relative m-0 h-full w-full max-w-md bg-white dark:bg-[#191C22] text-[#1C1C1E] dark:text-white shadow-2xl flex flex-col animate-yg-in"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-black/8 dark:border-white/8">
          <div>
            <h2 className="text-lg font-extrabold tracking-tight">Tarix va profil</h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Buyurtmalar, promo-kodlar va mavzu
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Panelni yopish"
            className="w-9 h-9 rounded-xl bg-[#F3F2ED] dark:bg-[#252932] flex items-center justify-center hover:bg-[#E7E4DC] dark:hover:bg-[#313642] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto panel-scroll p-5 space-y-6">
          {/* Theme toggle */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#F3F2ED] dark:bg-[#23272F]">
            <div>
              <div className="text-sm font-bold">Xarita va ilova mavzusi</div>
              <div className="text-xs text-neutral-500 dark:text-neutral-400">
                {darkMode ? 'Tungi navigator rejimi' : 'Kunduzgi yorug‘ rejim'}
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleDarkMode}
              className="h-9 px-3.5 rounded-xl bg-white dark:bg-[#16191F] border border-black/10 dark:border-white/10 text-xs font-bold flex items-center gap-1.5"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5 text-[#FCE000]" /> : <Moon className="w-3.5 h-3.5" />}
              {darkMode ? 'Kunduzgi' : 'Tungi'}
            </button>
          </div>

          {/* Available Promo Codes */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-bold text-neutral-500 dark:text-neutral-400 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5" />
              Faol promo-kodlar (bosing va qo‘llang)
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(PROMO_CODES).map(([code, meta]) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    onPickPromoCode(code);
                    onClose();
                  }}
                  className="text-left p-3 rounded-2xl bg-[#F3F2ED] dark:bg-[#23272F] hover:bg-[#FCE000]/25 transition border border-transparent hover:border-[#D9B800]"
                >
                  <div className="font-mono-num text-xs font-bold text-[#1C1C1E] dark:text-[#FCE000]">
                    {code}
                  </div>
                  <div className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                    {meta.label}
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Payment Cards */}
          <section className="space-y-2">
            <h3 className="text-xs font-bold text-neutral-500 dark:text-neutral-400">
              To‘lov usullari
            </h3>
            <div className="space-y-1.5">
              {PAYMENT_METHODS.map((pm, idx) => (
                <div
                  key={pm.id}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F3F2ED] dark:bg-[#23272F] text-sm"
                >
                  <div>
                    <div className="font-semibold text-xs">{pm.label}</div>
                    <div className="text-[11px] text-neutral-500">{pm.detail}</div>
                  </div>
                  {idx === 0 && <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
                </div>
              ))}
            </div>
          </section>

          {/* History List */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-neutral-500 dark:text-neutral-400">
                Safarlar va buyurtmalar ({history.length})
              </h3>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={onClearHistory}
                  className="text-xs font-medium text-neutral-500 hover:text-red-600 flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Tozalash
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <div className="rounded-2xl bg-[#F3F2ED] dark:bg-[#23272F] p-6 text-center text-xs text-neutral-500">
                Hali yakunlangan buyurtmalar yo‘q
              </div>
            ) : (
              <div className="space-y-2">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-2xl bg-[#F3F2ED] dark:bg-[#23272F] space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-xl bg-white dark:bg-[#191C22] flex items-center justify-center shrink-0 mt-0.5">
                          {renderIcon(item.service)}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold truncate">{item.title}</div>
                          <div className="text-[11px] text-neutral-500 dark:text-neutral-400 line-clamp-2">
                            {item.subtitle}
                          </div>
                        </div>
                      </div>
                      <span className="font-mono-num text-xs font-extrabold whitespace-nowrap shrink-0">
                        {formatSom(item.amount)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-neutral-500 dark:text-neutral-400 pt-1">
                      <span>
                        {item.status} · {item.paymentLabel}
                      </span>
                      <span>{formatDate(item.dateIso)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </dialog>
    </div>
  );
}
