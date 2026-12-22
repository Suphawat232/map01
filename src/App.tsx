import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Map as MapIcon,
  MapPin,
  Moon,
  RotateCcw,
  Search,
  Sun,
  Sunrise,
  Sunset,
  X,
} from 'lucide-react';
import { MAP_LOCATIONS, ZONES, type MapLocation, type ZoneId } from './scene/locations';
import {
  createSchoolMapScene,
  type LabelMode,
  type SceneController,
} from './scene/createSchoolMapScene';

function formatHour(hour: number): string {
  const normalized = ((hour % 24) + 24) % 24;
  const h = Math.floor(normalized);
  const m = Math.round((normalized - h) * 60);
  const adjH = m === 60 ? (h + 1) % 24 : h;
  const adjM = m === 60 ? 0 : m;
  return `${String(adjH).padStart(2, '0')}:${String(adjM).padStart(2, '0')}`;
}

function getTimePhase(hour: number): { label: string; isNight: boolean; isSunset: boolean } {
  const h = ((hour % 24) + 24) % 24;
  if (h >= 6 && h < 10) return { label: 'ยามเช้า', isNight: false, isSunset: false };
  if (h >= 10 && h < 16.5) return { label: 'กลางวัน', isNight: false, isSunset: false };
  if (h >= 16.5 && h < 18.8) return { label: 'ยามเย็น', isNight: false, isSunset: true };
  return { label: 'กลางคืน', isNight: true, isSunset: false };
}

const TIME_PRESETS = [
  { label: 'เช้า', hour: 7.2, icon: Sunrise },
  { label: 'กลางวัน', hour: 11.2, icon: Sun },
  { label: 'เย็น', hour: 17.6, icon: Sunset },
  { label: 'กลางคืน', hour: 21.0, icon: Moon },
] as const;

const LABEL_MODES: Array<{ id: LabelMode; label: string }> = [
  { id: 'important', label: 'จุดหลัก' },
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'off', label: 'ซ่อน' },
];

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<SceneController | null>(null);
  const labelElsRef = useRef<Map<string, HTMLButtonElement>>(new Map());

  const [selectedLoc, setSelectedLoc] = useState<MapLocation | null>(null);
  const [timeOfDay, setTimeOfDay] = useState<number>(10.8);
  const [leftOpen, setLeftOpen] = useState<boolean>(true);
  const [rightOpen, setRightOpen] = useState<boolean>(true);
  const [labelMode, setLabelMode] = useState<LabelMode>('important');
  const [autoRotate, setAutoRotate] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeZone, setActiveZone] = useState<ZoneId | 'all'>('all');

  const phase = getTimePhase(timeOfDay);
  const isDarkUi = phase.isNight;

  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const controller = createSchoolMapScene(mount, {
      onSelectLocation: (loc) => {
        setSelectedLoc(loc);
      },
    });
    controllerRef.current = controller;

    labelElsRef.current.forEach((el, id) => {
      controller.registerLabelEl(id, el);
    });
    controller.setTimeOfDay(timeOfDay);
    controller.setLabelMode(labelMode);

    return () => {
      controller.dispose();
      controllerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    controllerRef.current?.setTimeOfDay(timeOfDay);
  }, [timeOfDay]);

  useEffect(() => {
    controllerRef.current?.setLabelMode(labelMode);
  }, [labelMode]);

  useEffect(() => {
    controllerRef.current?.setAutoRotate(autoRotate);
  }, [autoRotate]);

  const handleSelectLocation = (loc: MapLocation) => {
    setSelectedLoc(loc);
    setAutoRotate(false);
    controllerRef.current?.focusLocation(loc.id);
  };

  const handleResetView = () => {
    setSelectedLoc(null);
    controllerRef.current?.resetView();
  };

  const handleTopDownView = () => {
    setSelectedLoc(null);
    setAutoRotate(false);
    controllerRef.current?.setTopDownView();
  };

  const handleStepLocation = (delta: number) => {
    if (!selectedLoc) return;
    const idx = MAP_LOCATIONS.findIndex((l) => l.id === selectedLoc.id);
    if (idx === -1) return;
    const next = MAP_LOCATIONS[(idx + delta + MAP_LOCATIONS.length) % MAP_LOCATIONS.length];
    handleSelectLocation(next);
  };

  const filteredLocations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MAP_LOCATIONS.filter((loc) => {
      if (activeZone !== 'all' && loc.zone !== activeZone) return false;
      if (!q) return true;
      return loc.name.toLowerCase().includes(q) || loc.description.toLowerCase().includes(q);
    });
  }, [activeZone, searchQuery]);

  const groupedLocations = useMemo(() => {
    return ZONES.map((zone) => ({
      zone,
      items: filteredLocations.filter((l) => l.zone === zone.id),
    })).filter((g) => g.items.length > 0);
  }, [filteredLocations]);

  const panelSurface = isDarkUi
    ? 'bg-slate-900/92 text-slate-100 border-slate-700/80 shadow-[0_14px_38px_rgba(0,0,0,0.5)]'
    : 'bg-white/92 text-slate-800 border-slate-200/90 shadow-[0_12px_32px_rgba(15,23,42,0.14)]';

  const subtleBorder = isDarkUi ? 'border-slate-700/70' : 'border-slate-200/80';
  const mutedText = isDarkUi ? 'text-slate-400' : 'text-slate-500';
  const hoverItem = isDarkUi ? 'hover:bg-slate-800/90' : 'hover:bg-emerald-50/80';

  return (
    <div className={`relative h-screen w-screen overflow-hidden select-none ${isDarkUi ? 'dark' : ''}`}>
      {/* Isolated WebGL 3D Canvas */}
      <div
        ref={canvasMountRef}
        className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing"
      />

      {/* Crisp Floating Thai Pins (Stem + Tag) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {MAP_LOCATIONS.map((loc) => {
          const isSelected = selectedLoc?.id === loc.id;
          const zoneColor = ZONES.find((z) => z.id === loc.zone)?.accent ?? '#059669';
          return (
            <button
              key={loc.id}
              type="button"
              ref={(el) => {
                if (el) labelElsRef.current.set(loc.id, el);
                else labelElsRef.current.delete(loc.id);
                controllerRef.current?.registerLabelEl(loc.id, el);
              }}
              onClick={() => handleSelectLocation(loc)}
              className="group absolute left-0 top-0 flex flex-col items-center focus-visible:outline-none"
              style={{ willChange: 'transform, opacity' }}
            >
              <span
                className={`font-display flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors duration-150 ${
                  isSelected
                    ? 'border-amber-400 bg-amber-500 text-slate-950 shadow-[0_6px_20px_rgba(245,158,11,0.45)]'
                    : isDarkUi
                    ? 'border-slate-600/90 bg-slate-900/90 text-slate-100 shadow-[0_4px_14px_rgba(0,0,0,0.48)] group-hover:border-amber-400 group-hover:bg-slate-800'
                    : 'border-white bg-white/94 text-slate-800 shadow-[0_4px_14px_rgba(15,23,42,0.18)] group-hover:border-emerald-500 group-hover:bg-emerald-50'
                }`}
              >
                <span
                  className="inline-block h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: isSelected ? '#1e293b' : zoneColor }}
                />
                <span>{loc.name}</span>
              </span>
              <span
                className="h-2.5 w-0.5 rounded-full"
                style={{ backgroundColor: isSelected ? '#f59e0b' : zoneColor, opacity: 0.78 }}
              />
            </button>
          );
        })}
      </div>

      {/* Minimal Top-Center Title */}
      <div className="pointer-events-none absolute left-1/2 top-4 z-20 -translate-x-1/2">
        <div
          className={`pointer-events-auto flex items-center gap-2.5 rounded-xl border px-4 py-2 transition-colors duration-300 ${panelSurface}`}
        >
          <MapPin className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <div className="whitespace-nowrap">
            <h1 className="font-display text-sm font-semibold leading-tight sm:text-base">
              แผนที่ชีววิถี 3 มิติ
            </h1>
            <p className={`text-[11px] leading-tight ${mutedText}`}>
              ศูนย์การเรียนรู้เศรษฐกิจพอเพียง
            </p>
          </div>
        </div>
      </div>

      {/* LEFT SIDEBAR: Compact Location Directory */}
      <div className="pointer-events-none absolute bottom-4 left-4 top-4 z-30 flex items-start gap-2">
        <aside
          className={`pointer-events-auto flex max-h-full w-60 flex-col rounded-2xl border transition-all duration-200 sm:w-64 ${panelSurface} ${
            leftOpen ? 'opacity-100' : 'hidden opacity-0'
          }`}
        >
          <div className={`flex items-center justify-between border-b px-3.5 py-2.5 ${subtleBorder}`}>
            <div>
              <h2 className="font-display text-sm font-semibold">สถานที่ทั้งหมด</h2>
              <p className={`text-[11px] ${mutedText}`}>{MAP_LOCATIONS.length} จุดเรียนรู้</p>
            </div>
            <button
              type="button"
              onClick={() => setLeftOpen(false)}
              title="ซ่อนเมนูด้านซ้าย"
              className={`rounded-lg p-1.5 transition-colors ${hoverItem} ${mutedText}`}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>

          <div className={`border-b px-3 py-2 ${subtleBorder}`}>
            <div
              className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs ${
                isDarkUi
                  ? 'border-slate-700 bg-slate-800/80 text-slate-100'
                  : 'border-slate-200 bg-slate-50 text-slate-800'
              }`}
            >
              <Search className={`h-3.5 w-3.5 shrink-0 ${mutedText}`} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหาอาคาร..."
                className="w-full bg-transparent text-xs outline-none placeholder:text-slate-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className={mutedText}
                  aria-label="ล้างคำค้นหา"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="mt-2 flex flex-wrap gap-1">
              <button
                type="button"
                onClick={() => setActiveZone('all')}
                className={`whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors ${
                  activeZone === 'all'
                    ? 'bg-emerald-600 text-white'
                    : isDarkUi
                    ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                ทั้งหมด
              </button>
              {ZONES.map((z) => (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => setActiveZone(z.id)}
                  className={`whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors ${
                    activeZone === z.id
                      ? 'bg-emerald-600 text-white'
                      : isDarkUi
                      ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {z.id === 'front' ? 'ด้านหน้า' : z.label}
                </button>
              ))}
            </div>
          </div>

          <div className="map-scroll flex-1 overflow-y-auto px-2 py-1.5">
            {groupedLocations.length === 0 ? (
              <p className={`py-8 text-center text-xs ${mutedText}`}>ไม่พบสถานที่ที่ค้นหา</p>
            ) : (
              groupedLocations.map(({ zone, items }) => (
                <div key={zone.id} className="mb-2.5 last:mb-1">
                  <div className="flex items-center justify-between px-2 pb-1 pt-1">
                    <span className={`font-display text-[11px] font-semibold ${mutedText}`}>
                      {zone.label}
                    </span>
                    <span className={`text-[10px] tabular-nums ${mutedText}`}>{items.length}</span>
                  </div>
                  <div className="space-y-0.5">
                    {items.map((loc) => {
                      const active = selectedLoc?.id === loc.id;
                      return (
                        <button
                          key={loc.id}
                          type="button"
                          onClick={() => handleSelectLocation(loc)}
                          className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                            active ? 'bg-emerald-600 font-medium text-white' : hoverItem
                          }`}
                        >
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: active ? '#fef08a' : zone.accent }}
                          />
                          <span className="truncate">{loc.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Label density selector & quick camera views */}
          <div className={`space-y-2 border-t p-2.5 ${subtleBorder}`}>
            <div className="grid grid-cols-3 gap-1">
              {LABEL_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setLabelMode(m.id)}
                  className={`whitespace-nowrap rounded-md px-1.5 py-1 text-[11px] font-medium transition-colors ${
                    labelMode === m.id
                      ? 'bg-emerald-600 text-white'
                      : isDarkUi
                      ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={handleResetView}
                className={`flex items-center justify-center gap-1 whitespace-nowrap rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors ${
                  isDarkUi
                    ? 'border-slate-700 bg-slate-800 hover:bg-slate-700'
                    : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                }`}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                3 มิติ
              </button>
              <button
                type="button"
                onClick={handleTopDownView}
                className={`flex items-center justify-center gap-1 whitespace-nowrap rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors ${
                  isDarkUi
                    ? 'border-slate-700 bg-slate-800 hover:bg-slate-700'
                    : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                }`}
              >
                <MapIcon className="h-3.5 w-3.5" />
                มุมบน
              </button>
            </div>
          </div>
        </aside>

        {!leftOpen && (
          <button
            type="button"
            onClick={() => setLeftOpen(true)}
            className={`pointer-events-auto flex items-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-medium transition-colors ${panelSurface}`}
          >
            <ChevronRight className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <span className="font-display">สถานที่</span>
          </button>
        )}
      </div>

      {/* RIGHT PANEL: Day / Night Time Control */}
      <div className="pointer-events-none absolute right-4 top-4 z-30 flex items-start gap-2">
        {!rightOpen && (
          <button
            type="button"
            onClick={() => setRightOpen(true)}
            className={`pointer-events-auto flex items-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-medium transition-colors ${panelSurface}`}
          >
            {isDarkUi ? (
              <Moon className="h-4 w-4 text-amber-300" />
            ) : (
              <Sun className="h-4 w-4 text-amber-500" />
            )}
            <span className="font-display tabular-nums">{formatHour(timeOfDay)}</span>
          </button>
        )}

        <aside
          className={`pointer-events-auto w-56 rounded-2xl border transition-all duration-200 sm:w-60 ${panelSurface} ${
            rightOpen ? 'opacity-100' : 'hidden opacity-0'
          }`}
        >
          <div className={`flex items-center justify-between border-b px-3.5 py-2.5 ${subtleBorder}`}>
            <div className="flex items-center gap-2">
              {phase.isNight ? (
                <Moon className="h-4 w-4 text-amber-300" />
              ) : phase.isSunset ? (
                <Sunset className="h-4 w-4 text-orange-500" />
              ) : (
                <Sun className="h-4 w-4 text-amber-500" />
              )}
              <div>
                <h2 className="font-display text-xs font-semibold leading-tight">
                  กลางวัน / กลางคืน
                </h2>
                <p className={`text-[11px] leading-tight ${mutedText}`}>{phase.label}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setRightOpen(false)}
              title="ซ่อนแถบเวลา"
              className={`rounded-lg p-1.5 transition-colors ${hoverItem} ${mutedText}`}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="px-3.5 py-3">
            <div className="mb-1.5 flex items-baseline justify-between">
              <span className={`text-[11px] ${mutedText}`}>เวลา</span>
              <span className="font-display text-lg font-semibold tabular-nums">
                {formatHour(timeOfDay)} น.
              </span>
            </div>

            <input
              type="range"
              min={0}
              max={24}
              step={0.1}
              value={timeOfDay}
              onChange={(e) => setTimeOfDay(parseFloat(e.target.value))}
              aria-label="ปรับเวลากลางวันและกลางคืน"
              className="time-slider w-full"
              style={{
                background:
                  'linear-gradient(90deg, #1e293b 0%, #334155 20%, #f59e0b 28%, #38bdf8 50%, #f97316 74%, #1e293b 86%, #0f172a 100%)',
              }}
            />
            <div className={`mt-1 flex justify-between text-[10px] tabular-nums ${mutedText}`}>
              <span>00</span>
              <span>06</span>
              <span>12</span>
              <span>18</span>
              <span>24</span>
            </div>

            <div className="mt-2.5 grid grid-cols-2 gap-1.5">
              {TIME_PRESETS.map((preset) => {
                const Icon = preset.icon;
                const isClose = Math.abs(timeOfDay - preset.hour) < 1.1;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setTimeOfDay(preset.hour)}
                    className={`flex items-center justify-center gap-1 whitespace-nowrap rounded-lg border px-2 py-1.5 text-[11px] font-medium transition-colors ${
                      isClose
                        ? 'border-amber-500 bg-amber-500 text-slate-950'
                        : isDarkUi
                        ? 'border-slate-700 bg-slate-800/80 text-slate-200 hover:bg-slate-700'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{preset.label}</span>
                  </button>
                );
              })}
            </div>

            <div className={`mt-2.5 border-t pt-2.5 ${subtleBorder}`}>
              <button
                type="button"
                onClick={() => setAutoRotate((v) => !v)}
                className={`flex w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                  autoRotate
                    ? 'border-emerald-500 bg-emerald-600 text-white'
                    : isDarkUi
                    ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Compass className="h-3.5 w-3.5" />
                <span>{autoRotate ? 'หยุดหมุนอัตโนมัติ' : 'หมุนกล้องอัตโนมัติ'}</span>
              </button>
              <p className={`mt-2 text-center text-[10px] leading-snug ${mutedText}`}>
                {phase.isNight
                  ? 'ไฟอาคาร ไฟถนน และหิ่งห้อยเปิดสว่างแล้ว'
                  : 'ลากหมุน • เลื่อนซูม • คลิกขวาเลื่อนมุมมอง'}
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* Selected Building Info Card */}
      {selectedLoc && (
        <div className="pointer-events-none absolute bottom-5 left-1/2 z-30 w-[min(92vw,420px)] -translate-x-1/2">
          <div className={`pointer-events-auto rounded-2xl border p-4 transition-colors ${panelSurface}`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className={`text-[11px] font-medium ${mutedText}`}>
                  {ZONES.find((z) => z.id === selectedLoc.zone)?.label}
                </p>
                <h3 className="font-display text-base font-semibold leading-snug">
                  {selectedLoc.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={handleResetView}
                title="กลับสู่ภาพรวม"
                className={`rounded-lg p-1.5 transition-colors ${hoverItem} ${mutedText}`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className={`mt-1.5 text-xs leading-relaxed ${isDarkUi ? 'text-slate-300' : 'text-slate-600'}`}>
              {selectedLoc.description}
            </p>
            <div className={`mt-3 flex items-center justify-between border-t pt-2.5 ${subtleBorder}`}>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleStepLocation(-1)}
                  className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    isDarkUi
                      ? 'border-slate-700 bg-slate-800 hover:bg-slate-700'
                      : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                  }`}
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  ก่อนหน้า
                </button>
                <button
                  type="button"
                  onClick={() => handleStepLocation(1)}
                  className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    isDarkUi
                      ? 'border-slate-700 bg-slate-800 hover:bg-slate-700'
                      : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                  }`}
                >
                  ถัดไป
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <button
                type="button"
                onClick={handleResetView}
                className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-emerald-700"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                ภาพรวมทั้งหมด
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
