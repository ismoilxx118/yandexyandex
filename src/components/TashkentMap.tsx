import { useEffect, useMemo, useRef, useState } from 'react';
import { Crosshair, Minus, Plus } from 'lucide-react';
import {
  AMBIENT_CAR_ROUTES,
  MAP_HEIGHT,
  MAP_WIDTH,
  STREET_LABELS,
  TASHKENT_AREAS,
  TASHKENT_BLOCKS,
  TASHKENT_EDGES,
  TASHKENT_NODES,
  type MapNode,
  type ScooterSeed,
} from '../data/tashkentMap';
import {
  findNearestNode,
  findShortestPath,
  getRouteMidpoint,
  interpolateAlongPolyline,
  type RouteResult,
} from '../utils/routing';

export type ActiveMapService = 'taxi' | 'delivery' | 'food' | 'scooter';

interface TashkentMapProps {
  activeService: ActiveMapService;
  darkMode: boolean;
  pickupNodeId: string;
  dropoffNodeId: string;
  route: RouteResult | null;
  pinPickerMode: 'pickup' | 'dropoff' | null;
  onPickNode: (node: MapNode) => void;
  driverPosition?: { x: number; y: number; angleDeg: number } | null;
  driverLabel?: string;
  scooters: ScooterSeed[];
  selectedScooterId: string | null;
  onSelectScooter: (id: string) => void;
  showRouteLabels?: boolean;
  rideStage?: 'idle' | 'searching' | 'approaching' | 'waiting' | 'in_trip' | 'completed';
}

export function TashkentMap({
  activeService,
  darkMode,
  pickupNodeId,
  dropoffNodeId,
  route,
  pinPickerMode,
  onPickNode,
  driverPosition,
  driverLabel,
  scooters,
  selectedScooterId,
  onSelectScooter,
  rideStage = 'idle',
}: TashkentMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const getDefaultTransform = () => {
    const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 1024;
    return isDesktop ? { zoom: 1.0, pan: { x: 160, y: -10 } } : { zoom: 1.08, pan: { x: -30, y: -10 } };
  };
  const initialTransform = getDefaultTransform();
  const [zoom, setZoom] = useState(initialTransform.zoom);
  const [pan, setPan] = useState(initialTransform.pan);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ clientX: number; clientY: number; panX: number; panY: number; moved: boolean } | null>(null);
  const [hoverNodeId, setHoverNodeId] = useState<string | null>(null);

  // Ambient moving taxis along realistic Tashkent avenues
  const ambientPaths = useMemo(() => {
    return AMBIENT_CAR_ROUTES.map((ids) => {
      const pts: Array<{ x: number; y: number }> = [];
      for (let i = 0; i < ids.length - 1; i++) {
        const res = findShortestPath(ids[i], ids[i + 1], TASHKENT_NODES, TASHKENT_EDGES);
        if (res) {
          pts.push(...(i === 0 ? res.points : res.points.slice(1)));
        }
      }
      return pts;
    }).filter((p) => p.length > 1);
  }, []);

  const [tick, setTick] = useState(0);
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    let lastTime = performance.now();
    const loop = (now: number) => {
      if (now - lastTime > 65) {
        setTick((t) => (t + 0.0022) % 1);
        lastTime = now;
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const nodeMap = useMemo(() => new Map(TASHKENT_NODES.map((n) => [n.id, n])), []);
  const pickupNode = nodeMap.get(pickupNodeId);
  const dropoffNode = nodeMap.get(dropoffNodeId);

  const routePolylineString = useMemo(() => {
    if (!route || route.points.length < 2) return '';
    return route.points.map((p) => `${p.x},${p.y}`).join(' ');
  }, [route]);

  const routeMid = useMemo(() => {
    if (!route || route.points.length < 2) return null;
    return getRouteMidpoint(route.points);
  }, [route]);

  // Smoothly focus view when user selects a scooter
  useEffect(() => {
    if (activeService !== 'scooter' || !selectedScooterId) return;
    const sc = scooters.find((s) => s.id === selectedScooterId);
    if (!sc) return;
    const node = nodeMap.get(sc.nodeId);
    if (!node) return;
    setPan({
      x: 450 - (node.x + sc.offsetX) * 0.45,
      y: 260 - (node.y + sc.offsetY) * 0.45,
    });
  }, [activeService, selectedScooterId, scooters, nodeMap]);

  const handleResetView = () => {
    const next = getDefaultTransform();
    setZoom(next.zoom);
    setPan(next.pan);
  };

  const handleZoom = (delta: number) => {
    setZoom((z) => Math.max(0.8, Math.min(2.1, Number((z + delta).toFixed(2)))));
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    setIsDragging(true);
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      panX: pan.x,
      panY: pan.y,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const start = dragStartRef.current;
    if (!start) return;
    const dx = e.clientX - start.clientX;
    const dy = e.clientY - start.clientY;
    if (Math.hypot(dx, dy) > 5) {
      start.moved = true;
    }
    const nextX = Math.max(-520, Math.min(480, start.panX + dx));
    const nextY = Math.max(-360, Math.min(340, start.panY + dy));
    setPan({ x: nextX, y: nextY });
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    const start = dragStartRef.current;
    dragStartRef.current = null;
    setIsDragging(false);

    if (start && !start.moved && pinPickerMode) {
      // Convert screen click into SVG map coordinates
      const svg = e.currentTarget;
      const pt = svg.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      const ctm = svg.getScreenCTM();
      if (!ctm) return;
      const local = pt.matrixTransform(ctm.inverse());
      const mapX = (local.x - pan.x) / zoom;
      const mapY = (local.y - pan.y) / zoom;
      const nearest = findNearestNode(mapX, mapY, TASHKENT_NODES, true);
      onPickNode(nearest);
    }
  };

  const colors = darkMode
    ? {
        bg: '#15181C',
        block: '#1F2329',
        blockStroke: '#262B33',
        park: '#1B2D24',
        campus: '#1C2420',
        water: '#172F45',
        waterStroke: '#224563',
        highwayCasing: '#0F1115',
        highway: '#383D47',
        avenueCasing: '#111419',
        avenue: '#2D323B',
        street: '#242830',
        label: '#8E95A2',
        landmarkText: '#E5E7EB',
        landmarkHalo: '#15181C',
        routeGlow: 'rgba(252, 224, 0, 0.25)',
        routeMain: '#FCE000',
        routeDash: '#1C1C1E',
      }
    : {
        bg: '#F4F3EE',
        block: '#E8E6DF',
        blockStroke: '#DFDDD5',
        park: '#D9ECD2',
        campus: '#E3ECD9',
        water: '#C2DFF5',
        waterStroke: '#A7CEE9',
        highwayCasing: '#E2D8B8',
        highway: '#FFF2C6',
        avenueCasing: '#DFDDD5',
        avenue: '#FFFFFF',
        street: '#FAFAF7',
        label: '#86837A',
        landmarkText: '#1C1C1E',
        landmarkHalo: '#FFFFFF',
        routeGlow: 'rgba(28, 28, 30, 0.16)',
        routeMain: '#1C1C1E',
        routeDash: '#FCE000',
      };

  const landmarks = useMemo(() => TASHKENT_NODES.filter((n) => n.isLandmark), []);

  return (
    <div
      ref={containerRef}
      data-testid="tashkent-map"
      className="relative w-full h-full overflow-hidden select-none"
      style={{ backgroundColor: colors.bg }}
    >
      {/* Active pin picker banner */}
      {pinPickerMode && (
        <div className="pointer-events-none fixed top-20 left-1/2 -translate-x-1/2 z-30 lg:left-[calc(50%+190px)]">
          <div className="bg-[#1C1C1E] text-white dark:bg-[#FCE000] dark:text-[#1C1C1E] text-xs font-semibold px-4 py-2 rounded-xl shadow-lg whitespace-nowrap">
            {pinPickerMode === 'pickup'
              ? 'Xaritadan olib ketish nuqtasini tanlang'
              : 'Xaritadan borish manzilini tanlang'}
          </div>
        </div>
      )}

      <svg
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        preserveAspectRatio="xMidYMid slice"
        className={`w-full h-full touch-none ${
          pinPickerMode ? 'cursor-crosshair' : isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => {
          dragStartRef.current = null;
          setIsDragging(false);
        }}
        role="img"
        aria-label="Toshkent shahri interaktiv xaritasi"
      >
        <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
          {/* Base canvas */}
          <rect x={-400} y={-400} width={MAP_WIDTH + 800} height={MAP_HEIGHT + 800} fill={colors.bg} />

          {/* Urban district blocks */}
          {TASHKENT_BLOCKS.map((b, i) => (
            <rect
              key={i}
              x={b.x}
              y={b.y}
              width={b.w}
              height={b.h}
              rx={b.r ?? 4}
              fill={colors.block}
              stroke={colors.blockStroke}
              strokeWidth={1}
            />
          ))}

          {/* Parks, campuses & canals */}
          {TASHKENT_AREAS.map((area) => (
            <g key={area.id}>
              <polygon
                points={area.points}
                fill={
                  area.kind === 'water'
                    ? colors.water
                    : area.kind === 'campus'
                    ? colors.campus
                    : colors.park
                }
                stroke={area.kind === 'water' ? colors.waterStroke : 'none'}
                strokeWidth={area.kind === 'water' ? 1.5 : 0}
              />
              {area.label && area.labelX && area.labelY && (
                <text
                  x={area.labelX}
                  y={area.labelY}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="600"
                  fill={area.kind === 'water' ? (darkMode ? '#6EB0E6' : '#3B78A6') : darkMode ? '#6FA881' : '#538252'}
                  className="pointer-events-none"
                >
                  {area.label}
                </text>
              )}
            </g>
          ))}

          {/* Road casings (underlay for authentic cartographic intersections) */}
          {TASHKENT_EDGES.map((edge, i) => {
            const a = nodeMap.get(edge.from);
            const b = nodeMap.get(edge.to);
            if (!a || !b) return null;
            const width = edge.roadClass === 'highway' ? 11.5 : edge.roadClass === 'avenue' ? 8.5 : 6;
            return (
              <line
                key={`casing-${i}`}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={edge.roadClass === 'highway' ? colors.highwayCasing : colors.avenueCasing}
                strokeWidth={width}
                strokeLinecap="round"
              />
            );
          })}

          {/* Road fills */}
          {TASHKENT_EDGES.map((edge, i) => {
            const a = nodeMap.get(edge.from);
            const b = nodeMap.get(edge.to);
            if (!a || !b) return null;
            const width = edge.roadClass === 'highway' ? 8.5 : edge.roadClass === 'avenue' ? 6 : 4;
            const fill =
              edge.roadClass === 'highway'
                ? colors.highway
                : edge.roadClass === 'avenue'
                ? colors.avenue
                : colors.street;
            return (
              <line
                key={`road-${i}`}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={fill}
                strokeWidth={width}
                strokeLinecap="round"
              />
            );
          })}

          {/* Subtle street name labels */}
          {STREET_LABELS.map((lbl, idx) => (
            <text
              key={idx}
              x={lbl.x}
              y={lbl.y}
              fontSize="9.5"
              fontWeight="600"
              fill={colors.label}
              transform={`rotate(${lbl.rotate} ${lbl.x} ${lbl.y})`}
              textAnchor="middle"
              className="pointer-events-none"
            >
              {lbl.text}
            </text>
          ))}

          {/* Ambient moving Yandex Go taxis */}
          {activeService !== 'scooter' &&
            ambientPaths.map((pts, idx) => {
              const offset = (tick + idx * 0.21) % 1;
              const pos = interpolateAlongPolyline(pts, offset);
              return (
                <g
                  key={`amb-${idx}`}
                  transform={`translate(${pos.x}, ${pos.y}) rotate(${pos.angleDeg})`}
                  className="pointer-events-none"
                >
                  <rect
                    x={-8.5}
                    y={-4.8}
                    width={17}
                    height={9.6}
                    rx={3}
                    fill="#FCE000"
                    stroke="#1C1C1E"
                    strokeWidth={1.1}
                  />
                  <rect x={-2.5} y={-3.4} width={6.5} height={6.8} rx={1.2} fill="#1C1C1E" />
                </g>
              );
            })}

          {/* Active Route Polyline (Taxi / Delivery) */}
          {(activeService === 'taxi' || activeService === 'delivery') && routePolylineString && (
            <g className="pointer-events-none">
              <polyline
                points={routePolylineString}
                fill="none"
                stroke={colors.routeGlow}
                strokeWidth={13}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polyline
                points={routePolylineString}
                fill="none"
                stroke={colors.routeMain}
                strokeWidth={5.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polyline
                points={routePolylineString}
                fill="none"
                stroke={colors.routeDash}
                strokeWidth={2}
                strokeDasharray="1 10"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          )}

          {/* Electric Scooter Markers when Scooter tab is active */}
          {activeService === 'scooter' &&
            scooters.map((sc) => {
              const baseNode = nodeMap.get(sc.nodeId);
              if (!baseNode) return null;
              const sx = baseNode.x + sc.offsetX;
              const sy = baseNode.y + sc.offsetY;
              const isSelected = selectedScooterId === sc.id;
              return (
                <g
                  key={sc.id}
                  transform={`translate(${sx}, ${sy})`}
                  className="cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectScooter(sc.id);
                  }}
                >
                  {isSelected && (
                    <circle r={20} fill="#FCE000" fillOpacity={0.32} />
                  )}
                  <circle
                    r={isSelected ? 13 : 10.5}
                    fill={isSelected ? '#1C1C1E' : '#FCE000'}
                    stroke={isSelected ? '#FCE000' : '#1C1C1E'}
                    strokeWidth={2}
                  />
                  <text
                    y={3.5}
                    textAnchor="middle"
                    fontSize="8.5"
                    fontWeight="800"
                    fill={isSelected ? '#FCE000' : '#1C1C1E'}
                  >
                    {sc.battery}%
                  </text>
                </g>
              );
            })}

          {/* Interactive Tashkent Landmark & Metro Pins */}
          {landmarks.map((node) => {
            const isPickup = node.id === pickupNodeId && (activeService === 'taxi' || activeService === 'delivery');
            const isDropoff = node.id === dropoffNodeId && (activeService === 'taxi' || activeService === 'delivery');
            if (isPickup || isDropoff) return null;
            const isHovered = hoverNodeId === node.id;

            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                className="cursor-pointer"
                onMouseEnter={() => setHoverNodeId(node.id)}
                onMouseLeave={() => setHoverNodeId(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  onPickNode(node);
                }}
              >
                <circle
                  r={isHovered ? 7 : node.isMetro ? 5 : 3.8}
                  fill={
                    node.isMetro
                      ? node.metroLine === 'chilonzor'
                        ? '#DC2626'
                        : node.metroLine === 'ozbekiston'
                        ? '#2563EB'
                        : '#16A34A'
                      : darkMode
                      ? '#9CA3AF'
                      : '#6B7280'
                  }
                  stroke={darkMode ? '#15181C' : '#FFFFFF'}
                  strokeWidth={1.8}
                />
                <text
                  x={0}
                  y={-10}
                  textAnchor="middle"
                  fontSize={isHovered ? '11.5' : '10.2'}
                  fontWeight={isHovered ? '800' : '600'}
                  fill={colors.landmarkText}
                  stroke={colors.landmarkHalo}
                  strokeWidth={3.5}
                  paintOrder="stroke"
                >
                  {node.shortName ?? node.name}
                </text>
              </g>
            );
          })}

          {/* Route distance callout midpoint */}
          {(activeService === 'taxi' || activeService === 'delivery') &&
            route &&
            route.distanceKm > 0 &&
            routeMid && (
              <g transform={`translate(${routeMid.x}, ${routeMid.y - 22})`} className="pointer-events-none">
                <rect
                  x={-48}
                  y={-13}
                  width={96}
                  height={24}
                  rx={8}
                  fill={darkMode ? '#FCE000' : '#1C1C1E'}
                />
                <text
                  y={2.5}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="700"
                  fill={darkMode ? '#1C1C1E' : '#FFFFFF'}
                >
                  {route.durationMin} daq · {route.distanceKm} km
                </text>
              </g>
            )}

          {/* Pickup Marker (A - Yandex Yellow) */}
          {(activeService === 'taxi' || activeService === 'delivery') && pickupNode && (
            <g transform={`translate(${pickupNode.x}, ${pickupNode.y})`} className="pointer-events-none">
              {rideStage === 'searching' && (
                <circle r={24} fill="#FCE000" fillOpacity={0.45} className="animate-yg-radar" />
              )}
              <circle r={13} fill="#FCE000" stroke="#1C1C1E" strokeWidth={2.5} />
              <text y={4} textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1C1C1E">
                A
              </text>
              <text
                y={-18}
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill={colors.landmarkText}
                stroke={colors.landmarkHalo}
                strokeWidth={4}
                paintOrder="stroke"
              >
                {pickupNode.shortName ?? pickupNode.name}
              </text>
            </g>
          )}

          {/* Dropoff Marker (B - Obsidian Charcoal) */}
          {(activeService === 'taxi' || activeService === 'delivery') &&
            dropoffNode &&
            dropoffNode.id !== pickupNodeId && (
              <g transform={`translate(${dropoffNode.x}, ${dropoffNode.y})`} className="pointer-events-none">
                <circle r={13} fill="#1C1C1E" stroke="#FCE000" strokeWidth={2.5} />
                <text y={4} textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#FCE000">
                  B
                </text>
                <text
                  y={-18}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill={colors.landmarkText}
                  stroke={colors.landmarkHalo}
                  strokeWidth={4}
                  paintOrder="stroke"
                >
                  {dropoffNode.shortName ?? dropoffNode.name}
                </text>
              </g>
            )}

          {/* Assigned Active Driver Car */}
          {driverPosition && (
            <g
              transform={`translate(${driverPosition.x}, ${driverPosition.y})`}
              className="pointer-events-none"
            >
              <circle r={18} fill="#FCE000" fillOpacity={0.28} />
              <g transform={`rotate(${driverPosition.angleDeg})`}>
                <rect
                  x={-13}
                  y={-7.5}
                  width={26}
                  height={15}
                  rx={4.5}
                  fill="#FCE000"
                  stroke="#1C1C1E"
                  strokeWidth={2}
                />
                <rect x={-3} y={-5.2} width={8.5} height={10.4} rx={1.6} fill="#1C1C1E" />
                <rect x={9} y={-5} width={2.5} height={3} rx={0.8} fill="#FFFFFF" />
                <rect x={9} y={2} width={2.5} height={3} rx={0.8} fill="#FFFFFF" />
              </g>
              {driverLabel && (
                <g transform="translate(0, -24)">
                  <rect
                    x={-44}
                    y={-11}
                    width={88}
                    height={20}
                    rx={6}
                    fill="#1C1C1E"
                  />
                  <text y={2.5} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#FCE000">
                    {driverLabel}
                  </text>
                </g>
              )}
            </g>
          )}
        </g>
      </svg>

      {/* Map zoom & recenter controls */}
      <div className="absolute right-3 top-3 lg:top-auto lg:right-4 lg:bottom-6 z-20 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={() => handleZoom(0.2)}
          aria-label="Xaritani yaqinlashtirish"
          className="w-10 h-10 rounded-xl bg-white dark:bg-[#1E2127] text-[#1C1C1E] dark:text-white border border-black/10 dark:border-white/10 shadow-md flex items-center justify-center hover:bg-neutral-50 dark:hover:bg-[#272B33] active:scale-95 transition"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => handleZoom(-0.2)}
          aria-label="Xaritani uzoqlashtirish"
          className="w-10 h-10 rounded-xl bg-white dark:bg-[#1E2127] text-[#1C1C1E] dark:text-white border border-black/10 dark:border-white/10 shadow-md flex items-center justify-center hover:bg-neutral-50 dark:hover:bg-[#272B33] active:scale-95 transition"
        >
          <Minus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleResetView}
          aria-label="Xaritani markazlashtirish"
          className="w-10 h-10 rounded-xl bg-white dark:bg-[#1E2127] text-[#1C1C1E] dark:text-white border border-black/10 dark:border-white/10 shadow-md flex items-center justify-center hover:bg-neutral-50 dark:hover:bg-[#272B33] active:scale-95 transition mt-1"
        >
          <Crosshair className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
