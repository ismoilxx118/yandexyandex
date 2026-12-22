import { useMemo, useState } from 'react';
import { ArrowUpDown, LocateFixed, MapPin, Search, X } from 'lucide-react';
import { TASHKENT_NODES, type MapNode } from '../data/tashkentMap';
import type { SavedPlace } from '../data/catalog';

interface AddressPickerProps {
  pickupNodeId: string;
  dropoffNodeId: string;
  onChangePickup: (nodeId: string) => void;
  onChangeDropoff: (nodeId: string) => void;
  onSwap: () => void;
  pinPickerMode: 'pickup' | 'dropoff' | null;
  onTogglePinPicker: (mode: 'pickup' | 'dropoff' | null) => void;
  savedPlaces: SavedPlace[];
  pickupLabel?: string;
  dropoffLabel?: string;
}

export function AddressPicker({
  pickupNodeId,
  dropoffNodeId,
  onChangePickup,
  onChangeDropoff,
  onSwap,
  pinPickerMode,
  onTogglePinPicker,
  savedPlaces,
  pickupLabel = 'Qayerdan',
  dropoffLabel = 'Qayerga',
}: AddressPickerProps) {
  const [activeField, setActiveField] = useState<'pickup' | 'dropoff' | null>(null);
  const [query, setQuery] = useState('');

  const landmarks = useMemo(() => TASHKENT_NODES.filter((n) => n.isLandmark), []);
  const nodeMap = useMemo(() => new Map(TASHKENT_NODES.map((n) => [n.id, n])), []);

  const pickupNode = nodeMap.get(pickupNodeId);
  const dropoffNode = nodeMap.get(dropoffNodeId);

  const filteredNodes = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return landmarks.slice(0, 7);
    return landmarks
      .filter(
        (n) =>
          n.name.toLowerCase().includes(q) ||
          n.address.toLowerCase().includes(q) ||
          n.district.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [landmarks, query]);

  const handleSelect = (node: MapNode) => {
    if (activeField === 'pickup') {
      onChangePickup(node.id);
    } else if (activeField === 'dropoff') {
      onChangeDropoff(node.id);
    }
    setActiveField(null);
    setQuery('');
    onTogglePinPicker(null);
  };

  return (
    <div className="space-y-2.5">
      <div className="relative rounded-2xl bg-[#F3F2ED] dark:bg-[#23272F] border border-black/8 dark:border-white/8 overflow-visible">
        {/* Pickup row */}
        <div className="flex items-center gap-2.5 px-3.5 py-2.5 border-b border-black/8 dark:border-white/8">
          <span className="w-3 h-3 rounded-full border-[3.5px] border-[#FCE000] bg-[#1C1C1E] shrink-0" aria-hidden="true" />
          <div className="flex-1 min-w-0">
            <label htmlFor="pickup-input" className="block text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
              {pickupLabel}
            </label>
            <input
              id="pickup-input"
              type="text"
              value={activeField === 'pickup' ? query : pickupNode?.name ?? ''}
              onFocus={() => {
                setActiveField('pickup');
                setQuery('');
              }}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Manzilni yozing..."
              autoComplete="off"
              className="w-full bg-transparent text-sm font-semibold text-[#1C1C1E] dark:text-white placeholder:text-neutral-400 focus:outline-none truncate"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              onTogglePinPicker(pinPickerMode === 'pickup' ? null : 'pickup');
              setActiveField(null);
            }}
            aria-label="Olib ketish nuqtasini xaritadan tanlash"
            title="Xaritadan tanlash"
            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition ${
              pinPickerMode === 'pickup'
                ? 'bg-[#FCE000] text-[#1C1C1E]'
                : 'text-neutral-500 hover:bg-black/6 dark:hover:bg-white/10'
            }`}
          >
            <LocateFixed className="w-4 h-4" />
          </button>
        </div>

        {/* Dropoff row */}
        <div className="flex items-center gap-2.5 px-3.5 py-2.5 pr-12">
          <span className="w-3 h-3 rounded-full bg-[#1C1C1E] dark:bg-white ring-2 ring-[#FCE000] shrink-0" aria-hidden="true" />
          <div className="flex-1 min-w-0">
            <label htmlFor="dropoff-input" className="block text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
              {dropoffLabel}
            </label>
            <input
              id="dropoff-input"
              type="text"
              value={activeField === 'dropoff' ? query : dropoffNode?.name ?? ''}
              onFocus={() => {
                setActiveField('dropoff');
                setQuery('');
              }}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Qayerga borasiz?"
              autoComplete="off"
              className="w-full bg-transparent text-sm font-semibold text-[#1C1C1E] dark:text-white placeholder:text-neutral-400 focus:outline-none truncate"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              onTogglePinPicker(pinPickerMode === 'dropoff' ? null : 'dropoff');
              setActiveField(null);
            }}
            aria-label="Borish manzilini xaritadan tanlash"
            title="Xaritadan tanlash"
            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition ${
              pinPickerMode === 'dropoff'
                ? 'bg-[#1C1C1E] text-[#FCE000] dark:bg-[#FCE000] dark:text-[#1C1C1E]'
                : 'text-neutral-500 hover:bg-black/6 dark:hover:bg-white/10'
            }`}
          >
            <MapPin className="w-4 h-4" />
          </button>
        </div>

        {/* Swap Button */}
        <button
          type="button"
          onClick={onSwap}
          aria-label="Manzillarni almashtirish"
          title="Manzillarni almashtirish"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white dark:bg-[#1A1D23] border border-black/10 dark:border-white/10 shadow-sm flex items-center justify-center text-[#1C1C1E] dark:text-white hover:bg-[#FCE000] hover:text-[#1C1C1E] transition"
        >
          <ArrowUpDown className="w-3.5 h-3.5" />
        </button>

        {/* Autocomplete Dropdown */}
        {activeField && (
          <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-40 rounded-2xl bg-white dark:bg-[#1B1E24] border border-black/10 dark:border-white/10 shadow-xl overflow-hidden animate-yg-in">
            <div className="flex items-center justify-between px-3.5 py-2 border-b border-black/6 dark:border-white/8 text-xs text-neutral-500 dark:text-neutral-400">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Search className="w-3.5 h-3.5" />
                {activeField === 'pickup' ? 'Olib ketish manzilini tanlang' : 'Borish manzilini tanlang'}
              </span>
              <button
                type="button"
                onClick={() => {
                  setActiveField(null);
                  setQuery('');
                }}
                aria-label="Ro‘yxatni yopish"
                className="p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/10"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="max-h-56 overflow-y-auto panel-scroll">
              {filteredNodes.length === 0 ? (
                <div className="px-4 py-5 text-center text-xs text-neutral-500">
                  Bunday manzil topilmadi
                </div>
              ) : (
                filteredNodes.map((node) => (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => handleSelect(node)}
                    className="w-full text-left px-3.5 py-2.5 flex items-center gap-3 hover:bg-[#F6F5F1] dark:hover:bg-[#262A33] transition border-b border-black/4 dark:border-white/4 last:border-b-0"
                  >
                    <MapPin className="w-4 h-4 text-neutral-400 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-[#1C1C1E] dark:text-white truncate">
                        {node.name}
                      </div>
                      <div className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                        {node.address} · {node.district}
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Quick saved destination chips (interactive buttons) */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
        {savedPlaces.map((place) => {
          const target = nodeMap.get(place.nodeId);
          if (!target) return null;
          const isSelected = dropoffNodeId === place.nodeId;
          return (
            <button
              key={place.id}
              type="button"
              onClick={() => onChangeDropoff(place.nodeId)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition border ${
                isSelected
                  ? 'bg-[#1C1C1E] text-[#FCE000] border-[#1C1C1E] dark:bg-[#FCE000] dark:text-[#1C1C1E] dark:border-[#FCE000]'
                  : 'bg-[#F3F2ED] text-[#1C1C1E] border-transparent hover:bg-[#E9E7DF] dark:bg-[#23272F] dark:text-neutral-200 dark:hover:bg-[#2C313B]'
              }`}
            >
              {place.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
