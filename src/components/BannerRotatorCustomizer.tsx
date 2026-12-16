import {
  Check,
  Clock,
  Monitor,
  Moon,
  MousePointerClick,
  Palette,
  RefreshCw,
  RotateCcw,
  Shuffle,
  SlidersHorizontal,
  Smartphone,
  Sun,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  BANNER_BASE_COLOR_PRESETS,
  clearBannerRotatorCache,
  computeBannerSlotTheme,
  createDefaultBannerSlot,
  normalizeBannerRotatorConfig,
} from '../lib/bannerRotator';
import { normalizeHexColor } from '../lib/heroThemes';
import { isEnglishLang } from '../lib/i18n';
import type {
  BannerRotatorAfterDisappear,
  BannerRotatorButtonAction,
  BannerRotatorConfig,
  BannerRotatorOrder,
  BannerRotatorReappearRule,
  BannerRotatorSlot,
  DevLogConfig,
} from '../types/note';
import { BannerCardLayout } from './BannerRotatorDisplay';

interface BannerRotatorCustomizerProps {
  site: DevLogConfig['site'];
  isDark: boolean;
  onUpdateBannerRotator: (next: BannerRotatorConfig, immediateRemote?: boolean) => void;
}

export function BannerRotatorCustomizer({
  site,
  isDark,
  onUpdateBannerRotator,
}: BannerRotatorCustomizerProps) {
  const en = isEnglishLang(site.language);
  const rotator = useMemo(
    () => normalizeBannerRotatorConfig(site.bannerRotator, en),
    [site.bannerRotator, en]
  );

  const [selectedSlotId, setSelectedSlotId] = useState<number>(1);
  const [previewDark, setPreviewDark] = useState<boolean>(isDark);
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [cacheNotice, setCacheNotice] = useState<string | null>(null);
  const [simulatingSecondsLeft, setSimulatingSecondsLeft] = useState<number | null>(null);
  const [previewDismissed, setPreviewDismissed] = useState(false);

  useEffect(() => {
    setPreviewDark(isDark);
  }, [isDark]);

  // Reset simulation state when switching slots
  useEffect(() => {
    setSimulatingSecondsLeft(null);
    setPreviewDismissed(false);
  }, [selectedSlotId]);

  const activeSlot: BannerRotatorSlot =
    rotator.slots.find((s) => s.id === selectedSlotId) || rotator.slots[0];

  const activeTheme = useMemo(
    () => computeBannerSlotTheme(activeSlot, previewDark, site.palette, site.heroAccentOverride),
    [activeSlot, previewDark, site.palette, site.heroAccentOverride]
  );

  const enabledSlotsCount = rotator.slots.filter((s) => s.enabled).length;

  useEffect(() => {
    if (simulatingSecondsLeft === null) return;
    if (simulatingSecondsLeft <= 0) {
      setSimulatingSecondsLeft(null);
      setPreviewDismissed(true);
      return;
    }
    const timer = window.setTimeout(() => {
      setSimulatingSecondsLeft((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [simulatingSecondsLeft]);

  const updateGlobal = (
    patch: Partial<Omit<BannerRotatorConfig, 'slots'>>,
    immediateRemote = true
  ) => {
    onUpdateBannerRotator(
      {
        ...rotator,
        ...patch,
      },
      immediateRemote
    );
  };

  const updateSelectedSlot = (
    patch: Partial<BannerRotatorSlot>,
    immediateRemote = false
  ) => {
    const nextSlots = rotator.slots.map((s) =>
      s.id === activeSlot.id ? { ...s, ...patch } : s
    );
    onUpdateBannerRotator(
      {
        ...rotator,
        slots: nextSlots,
      },
      immediateRemote
    );
  };

  const handleJumpNextActiveSlot = () => {
    const activePool = rotator.slots.filter((s) => s.enabled);
    const pool = activePool.length > 0 ? activePool : rotator.slots;
    const idx = pool.findIndex((s) => s.id === selectedSlotId);
    const next = idx >= 0 ? pool[(idx + 1) % pool.length] : pool[0];
    if (next) {
      setSelectedSlotId(next.id);
    }
  };

  const handleClearCache = () => {
    clearBannerRotatorCache();
    setCacheNotice(
      en
        ? 'Rotation pointer & dismissal memory cleared.'
        : 'Memori rotasi & riwayat tutup banner dibersihkan.'
    );
    window.setTimeout(() => setCacheNotice(null), 3000);
  };

  return (
    <div className="space-y-5">
      {/* MASTER CONTROLS BAR — Indigo Surface */}
      <div className="rounded-xl border border-indigo-200/90 dark:border-indigo-800/60 bg-indigo-50/80 dark:bg-indigo-950/25 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={rotator.enabled}
              onChange={(e) => updateGlobal({ enabled: e.target.checked }, true)}
              className="mt-0.5 rounded border-slate-300 dark:border-slate-700"
            />
            <span>
              <span className="block text-sm font-display font-bold text-slate-900 dark:text-white">
                {en
                  ? 'Enable Banner Rotator on Public Pages'
                  : 'Aktifkan Banner Rotator di Halaman Publik'}
              </span>
              <span className="block text-xs text-slate-600 dark:text-slate-400">
                {en
                  ? `${enabledSlotsCount} of 10 slots active · Uses the exact floating bottom layout of the privacy notice banner.`
                  : `${enabledSlotsCount} dari 10 slot aktif · Memakai tata letak mengambang yang sama persis dengan banner cookie privasi.`}
              </span>
            </span>
          </label>

          <button
            type="button"
            onClick={handleClearCache}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{en ? 'Reset Rotation Cache' : 'Reset Memori Rotasi'}</span>
          </button>
        </div>

        {cacheNotice && (
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            {cacheNotice}
          </p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-slate-200/80 dark:border-slate-800">
          <div>
            <label
              htmlFor="banner-rotation-order"
              className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1"
            >
              {en ? 'Slot Rotation Order' : 'Urutan Rotasi Kemunculan'}
            </label>
            <select
              id="banner-rotation-order"
              value={rotator.rotationOrder}
              onChange={(e) =>
                updateGlobal({ rotationOrder: e.target.value as BannerRotatorOrder }, true)
              }
              className="w-full px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
            >
              <option value="sequential">
                {en
                  ? 'Sequential (Rotate Slot 1 → 10 in order)'
                  : 'Berurutan (Rotasi Slot 1 → 10 bergiliran)'}
              </option>
              <option value="random">
                {en ? 'Random among active slots' : 'Acak dari slot yang aktif'}
              </option>
            </select>
          </div>

          <div>
            <label
              htmlFor="banner-after-disappear"
              className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1"
            >
              {en ? 'Behavior After Auto-Disappear' : 'Setelah Durasi Auto-Hilang Habis'}
            </label>
            <select
              id="banner-after-disappear"
              value={rotator.afterDisappear}
              onChange={(e) =>
                updateGlobal(
                  { afterDisappear: e.target.value as BannerRotatorAfterDisappear },
                  true
                )
              }
              className="w-full px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
            >
              <option value="stay-hidden">
                {en
                  ? 'Stay hidden until next visit (Rotate on next page load)'
                  : 'Tetap hilang sampai kunjungan berikutnya (Rotasi tiap muat ulang)'}
              </option>
              <option value="rotate-next">
                {en
                  ? 'Automatically rotate to next active slot after short pause'
                  : 'Otomatis munculkan slot aktif berikutnya setelah jeda singkat'}
              </option>
            </select>
          </div>
        </div>
      </div>

      {/* 10-SLOT TAB GRID — Teal Surface */}
      <div className="rounded-xl border border-teal-200/90 dark:border-teal-800/60 bg-teal-50/75 dark:bg-teal-950/20 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            {en ? 'Select Banner Slot to Configure (10 Slots)' : 'Pilih Slot Banner (10 Slot Tersedia)'}
          </span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            {en
              ? `Editing Slot #${activeSlot.id} · ${enabledSlotsCount}/10 enabled`
              : `Menyunting Slot #${activeSlot.id} · ${enabledSlotsCount}/10 aktif`}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {rotator.slots.map((slot) => {
            const isSelected = slot.id === activeSlot.id;
            return (
              <button
                key={slot.id}
                type="button"
                onClick={() => setSelectedSlotId(slot.id)}
                aria-pressed={isSelected}
                className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between gap-1.5 ${
                  isSelected
                    ? 'ml-accent-border ring-2 ring-[var(--ml-accent)] bg-white dark:bg-slate-900 shadow-xs'
                    : 'border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/70 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5 w-full">
                  <span className="inline-flex items-center gap-1.5 min-w-0">
                    <span
                      className="w-3 h-3 rounded-sm border border-slate-400/50 shrink-0"
                      style={{ backgroundColor: slot.bgColor || '#ffffff' }}
                      aria-hidden="true"
                    />
                    <span className="text-xs font-display font-bold text-slate-900 dark:text-white truncate tabular-nums">
                      #{slot.id} {slot.label}
                    </span>
                  </span>
                </div>
                <div className="flex items-center justify-between gap-1 text-[10px] tabular-nums">
                  <span
                    className={
                      slot.enabled
                        ? 'font-semibold text-emerald-700 dark:text-emerald-400'
                        : 'text-slate-400 dark:text-slate-500'
                    }
                  >
                    {slot.enabled ? (en ? 'Active' : 'Aktif') : en ? 'Off' : 'Nonaktif'}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    {slot.dismissMode === 'auto-disappear'
                      ? `${slot.autoHideSeconds}s`
                      : en
                      ? 'Click'
                      : 'Klik'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* LIVE BANNER PREVIEW — Amber Warm Surface */}
      <div className="rounded-xl border border-amber-200/90 dark:border-amber-800/60 bg-amber-50/75 dark:bg-amber-950/20 p-5 space-y-3">
      <div className="rounded-xl border border-slate-300/80 dark:border-slate-700 overflow-hidden bg-slate-100 dark:bg-slate-950">
        <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-100">
            <span>
              {en
                ? `Live Preview — Slot #${activeSlot.id}`
                : `Pratinjau Langsung — Slot #${activeSlot.id}`}
            </span>
            <span aria-hidden="true" className="text-slate-400">
              ·
            </span>
            <span className="text-slate-500 dark:text-slate-400 font-normal">
              {activeSlot.label}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeSlot.dismissMode === 'auto-disappear' && (
              <button
                type="button"
                onClick={() => {
                  setPreviewDismissed(false);
                  setSimulatingSecondsLeft(activeSlot.autoHideSeconds);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap tabular-nums"
              >
                <Clock className="w-3 h-3" />
                <span>
                  {simulatingSecondsLeft !== null
                    ? en
                      ? `Hiding in ${simulatingSecondsLeft}s`
                      : `Hilang dlm ${simulatingSecondsLeft}d`
                    : en
                    ? `Test ${activeSlot.autoHideSeconds}s Timer`
                    : `Uji Timer ${activeSlot.autoHideSeconds}d`}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={handleJumpNextActiveSlot}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
            >
              <Shuffle className="w-3 h-3" />
              <span>{en ? 'Next Slot' : 'Slot Berikutnya'}</span>
            </button>

            <div className="inline-flex items-center gap-1 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setPreviewDark(false)}
                className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap ${
                  !previewDark
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Sun className="w-3 h-3" />
                <span>{en ? 'Light' : 'Terang'}</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewDark(true)}
                className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap ${
                  previewDark
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Moon className="w-3 h-3" />
                <span>{en ? 'Dark' : 'Gelap'}</span>
              </button>
            </div>

            <div className="inline-flex items-center gap-1 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setPreviewViewport('desktop')}
                className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap ${
                  previewViewport === 'desktop'
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Monitor className="w-3 h-3" />
                <span>Desktop</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewViewport('mobile')}
                className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap ${
                  previewViewport === 'mobile'
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Smartphone className="w-3 h-3" />
                <span>Mobile</span>
              </button>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-5 flex justify-center">
          <div
            className={`w-full rounded-xl border transition-all duration-200 p-4 sm:p-5 ${
              previewViewport === 'mobile' ? 'max-w-[390px]' : ''
            } ${
              previewDark
                ? 'bg-[#090d16] border-slate-800'
                : 'bg-slate-50 border-slate-200'
            }`}
          >
            {previewDismissed ? (
              <div className="py-3 text-center space-y-2">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {en
                    ? 'Banner closed in preview (timer finished or button clicked).'
                    : 'Banner tertutup di pratinjau (durasi habis atau tombol diklik).'}
                </p>
                <button
                  type="button"
                  onClick={() => setPreviewDismissed(false)}
                  className="px-3 py-1 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
                >
                  {en ? 'Show Preview Again' : 'Tampilkan Pratinjau Lagi'}
                </button>
              </div>
            ) : (
              <BannerCardLayout
                slot={activeSlot}
                paletteId={site.palette}
                isDark={previewDark}
                heroAccentOverride={site.heroAccentOverride}
                baseUrl={site.baseUrl}
                language={site.language}
                mode="preview"
                onButtonTrigger={(action) => {
                  if (action === 'next-slot') {
                    handleJumpNextActiveSlot();
                  } else {
                    setSimulatingSecondsLeft(null);
                    setPreviewDismissed(true);
                  }
                }}
              />
            )}
          </div>
        </div>
      </div>
      </div>

      {/* SELECTED SLOT CONFIGURATION FORM */}
      <div className="space-y-4">
        {/* Slot Header + Warna Dasar & Tombol — Rose Surface */}
        <div className="rounded-xl border border-rose-200/90 dark:border-rose-800/60 bg-rose-50/75 dark:bg-rose-950/20 p-5 space-y-4">
        {/* Slot Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={activeSlot.enabled}
                onChange={(e) => updateSelectedSlot({ enabled: e.target.checked }, true)}
                className="rounded border-slate-300 dark:border-slate-700"
              />
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                {en ? `Slot #${activeSlot.id} Active` : `Aktifkan Slot #${activeSlot.id}`}
              </span>
            </label>

            <input
              type="text"
              value={activeSlot.label}
              onChange={(e) => updateSelectedSlot({ label: e.target.value })}
              placeholder={`Slot ${activeSlot.id}`}
              aria-label={en ? 'Slot internal label' : 'Nama label slot'}
              className="px-2.5 py-1 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white w-44"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              const resetSlot = createDefaultBannerSlot(activeSlot.id, en);
              updateSelectedSlot(resetSlot, true);
            }}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{en ? `Reset Slot #${activeSlot.id}` : `Reset Slot #${activeSlot.id}`}</span>
          </button>
        </div>

        {/* 1. Warna Dasar & Tombol */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Palette className="w-4 h-4 ml-accent-text shrink-0" />
              <span className="text-xs font-semibold text-slate-900 dark:text-white">
                {en
                  ? 'Base Background Color & Button Accent'
                  : 'Warna Dasar Banner & Warna Aksen Tombol'}
              </span>
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
              {en ? 'Text Contrast:' : 'Kontras Teks:'} {activeTheme.contrastRatio}:1 (AA)
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {BANNER_BASE_COLOR_PRESETS.map((preset) => {
              const isMatch =
                normalizeHexColor(activeSlot.bgColor) === normalizeHexColor(preset.bgHex);
              return (
                <button
                  key={preset.id}
                  type="button"
                  title={en ? preset.labelEn : preset.labelId}
                  onClick={() =>
                    updateSelectedSlot(
                      { bgColor: preset.bgHex, accentColor: preset.accentHex },
                      true
                    )
                  }
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium rounded-lg border transition-all ${
                    isMatch
                      ? 'ml-accent-border ring-2 ring-[var(--ml-accent)] bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:border-slate-400'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-sm border border-slate-400/50 shrink-0"
                    style={{ backgroundColor: preset.bgHex }}
                  />
                  <span>{en ? preset.labelEn : preset.labelId}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="flex items-center gap-2.5">
              <label
                htmlFor="banner-bg-color-picker"
                className="text-xs font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap"
              >
                {en ? 'Base Color:' : 'Warna Dasar:'}
              </label>
              <input
                id="banner-bg-color-picker"
                type="color"
                value={normalizeHexColor(activeSlot.bgColor) || '#ffffff'}
                onChange={(e) => updateSelectedSlot({ bgColor: e.target.value }, true)}
                className="w-9 h-8 p-0.5 rounded border border-slate-300 dark:border-slate-700 bg-transparent cursor-pointer shrink-0"
              />
              <input
                type="text"
                value={activeSlot.bgColor}
                onChange={(e) => updateSelectedSlot({ bgColor: e.target.value })}
                placeholder="#ffffff"
                aria-label={en ? 'Base hex color' : 'Kode hex warna dasar'}
                className="w-28 px-2.5 py-1.5 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>

            <div className="flex items-center gap-2.5">
              <label
                htmlFor="banner-accent-color-picker"
                className="text-xs font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap"
              >
                {en ? 'Button & Link:' : 'Tombol & Link:'}
              </label>
              <input
                id="banner-accent-color-picker"
                type="color"
                value={normalizeHexColor(activeSlot.accentColor) || '#0f172a'}
                onChange={(e) => updateSelectedSlot({ accentColor: e.target.value }, true)}
                className="w-9 h-8 p-0.5 rounded border border-slate-300 dark:border-slate-700 bg-transparent cursor-pointer shrink-0"
              />
              <input
                type="text"
                value={activeSlot.accentColor}
                onChange={(e) => updateSelectedSlot({ accentColor: e.target.value })}
                placeholder="#0f172a"
                aria-label={en ? 'Accent hex color' : 'Kode hex warna tombol & link'}
                className="w-28 px-2.5 py-1.5 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
          </div>
        </div>
        </div>

        {/* 2. Isi Kalimat & Links — Sky Blue Surface */}
        <div className="rounded-xl border border-sky-200/90 dark:border-sky-800/60 bg-sky-50/80 dark:bg-sky-950/25 p-5 space-y-3">
          <div>
            <label
              htmlFor="banner-message-input"
              className="block text-xs font-semibold text-slate-900 dark:text-white mb-1.5"
            >
              {en ? 'Banner Message Sentence' : 'Isi Kalimat Banner'}
            </label>
            <textarea
              id="banner-message-input"
              rows={2}
              value={activeSlot.message}
              onChange={(e) => updateSelectedSlot({ message: e.target.value })}
              placeholder={
                en
                  ? 'Write a concise announcement, notice, or callout sentence...'
                  : 'Tulis kalimat pengumuman, pemberitahuan, atau ajakan singkat...'
              }
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <div className="md:col-span-4">
              <label className="block text-xs font-semibold mb-1">
                {en ? 'Inline Link Label (Optional)' : 'Teks Link Inline (Opsional)'}
              </label>
              <input
                type="text"
                value={activeSlot.linkLabel}
                onChange={(e) => updateSelectedSlot({ linkLabel: e.target.value })}
                placeholder={en ? 'e.g. Read Guide' : 'Misal: Lihat Panduan'}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <div className="md:col-span-5">
              <label className="block text-xs font-semibold mb-1">
                {en ? 'Inline Link URL (/page or https://...)' : 'URL Link (/halaman atau https://...)'}
              </label>
              <input
                type="text"
                value={activeSlot.linkUrl}
                onChange={(e) => updateSelectedSlot({ linkUrl: e.target.value })}
                placeholder="/about"
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <div className="md:col-span-3 pb-2">
              <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={activeSlot.linkNewTab}
                  onChange={(e) => updateSelectedSlot({ linkNewTab: e.target.checked }, true)}
                  className="rounded border-slate-300 dark:border-slate-700"
                />
                <span>{en ? 'Open in new tab' : 'Buka di tab baru'}</span>
              </label>
            </div>
          </div>
        </div>

        {/* 3. Konfigurasi Tombol Utama & Tombol Opsi — Violet Surface */}
        <div className="rounded-xl border border-violet-200/90 dark:border-violet-800/60 bg-violet-50/75 dark:bg-violet-950/20 p-5 grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Secondary Option Button */}
          <div className="p-3.5 rounded-xl border border-violet-200/70 dark:border-slate-800 bg-white/90 dark:bg-slate-950/60 space-y-2.5">
            <span className="block text-xs font-bold text-slate-900 dark:text-white">
              {en ? 'Secondary Option Button (Optional)' : 'Tombol Opsi Sekunder (Opsional)'}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold mb-1">
                  {en ? 'Button Label' : 'Teks Tombol Opsi'}
                </label>
                <input
                  type="text"
                  value={activeSlot.secondaryBtnLabel}
                  onChange={(e) => updateSelectedSlot({ secondaryBtnLabel: e.target.value })}
                  placeholder={en ? 'Leave empty to hide' : 'Kosongkan jika tak dipakai'}
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">
                  {en ? 'Action on Click' : 'Aksi Saat Diklik'}
                </label>
                <select
                  value={activeSlot.secondaryBtnAction}
                  onChange={(e) =>
                    updateSelectedSlot(
                      { secondaryBtnAction: e.target.value as BannerRotatorButtonAction },
                      true
                    )
                  }
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  <option value="dismiss">{en ? 'Close banner' : 'Tutup banner'}</option>
                  <option value="next-slot">
                    {en ? 'Rotate to next banner' : 'Lanjut ke slot berikutnya'}
                  </option>
                  <option value="open-url">{en ? 'Open Link URL' : 'Buka Link URL'}</option>
                </select>
              </div>
            </div>
            {activeSlot.secondaryBtnAction === 'open-url' && (
              <div>
                <label className="block text-[11px] font-semibold mb-1">
                  {en ? 'Button Target URL' : 'URL Tujuan Tombol Opsi'}
                </label>
                <input
                  type="text"
                  value={activeSlot.secondaryBtnUrl}
                  onChange={(e) => updateSelectedSlot({ secondaryBtnUrl: e.target.value })}
                  placeholder="/privacy"
                  className="w-full px-2.5 py-1.5 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
            )}
          </div>

          {/* Primary CTA Button */}
          <div className="p-3.5 rounded-xl border border-violet-200/70 dark:border-slate-800 bg-white/90 dark:bg-slate-950/60 space-y-2.5">
            <span className="block text-xs font-bold text-slate-900 dark:text-white">
              {en ? 'Primary Action Button' : 'Tombol Utama (CTA)'}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold mb-1">
                  {en ? 'Button Label' : 'Teks Tombol Utama'}
                </label>
                <input
                  type="text"
                  value={activeSlot.primaryBtnLabel}
                  onChange={(e) => updateSelectedSlot({ primaryBtnLabel: e.target.value })}
                  placeholder={en ? 'e.g. Got It' : 'Misal: Mengerti'}
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">
                  {en ? 'Action on Click' : 'Aksi Saat Diklik'}
                </label>
                <select
                  value={activeSlot.primaryBtnAction}
                  onChange={(e) =>
                    updateSelectedSlot(
                      { primaryBtnAction: e.target.value as BannerRotatorButtonAction },
                      true
                    )
                  }
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  <option value="dismiss">{en ? 'Close banner' : 'Tutup banner'}</option>
                  <option value="next-slot">
                    {en ? 'Rotate to next banner' : 'Lanjut ke slot berikutnya'}
                  </option>
                  <option value="open-url">{en ? 'Open Link URL' : 'Buka Link URL'}</option>
                </select>
              </div>
            </div>
            {activeSlot.primaryBtnAction === 'open-url' && (
              <div>
                <label className="block text-[11px] font-semibold mb-1">
                  {en ? 'Button Target URL' : 'URL Tujuan Tombol Utama'}
                </label>
                <input
                  type="text"
                  value={activeSlot.primaryBtnUrl}
                  onChange={(e) => updateSelectedSlot({ primaryBtnUrl: e.target.value })}
                  placeholder="/contact"
                  className="w-full px-2.5 py-1.5 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
            )}
          </div>
        </div>

        {/* 4. Durasi Muncul & Opsi Kemunculan Ulang — Emerald Surface */}
        <div className="rounded-xl border border-emerald-200/90 dark:border-emerald-800/60 bg-emerald-50/75 dark:bg-emerald-950/20 p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-7 space-y-2.5">
            <div className="flex items-center gap-1.5">
              <SlidersHorizontal className="w-4 h-4 ml-accent-text shrink-0" />
              <span className="text-xs font-semibold text-slate-900 dark:text-white">
                {en
                  ? 'Display Duration & Dismiss Rule'
                  : 'Durasi Muncul & Cara Hilang Banner'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => updateSelectedSlot({ dismissMode: 'click-only' }, true)}
                aria-pressed={activeSlot.dismissMode === 'click-only'}
                className={`p-3 rounded-xl border text-left transition-all flex items-start gap-2.5 ${
                  activeSlot.dismissMode === 'click-only'
                    ? 'ml-accent-border ring-2 ring-[var(--ml-accent)] bg-slate-50 dark:bg-slate-950'
                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                }`}
              >
                <MousePointerClick className="w-4 h-4 mt-0.5 ml-accent-text shrink-0" />
                <div>
                  <span className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                    <span>{en ? 'Click Button to Close' : 'Hilang Jika Diklik Tombol'}</span>
                    {activeSlot.dismissMode === 'click-only' && (
                      <Check className="w-3.5 h-3.5 ml-accent-text" />
                    )}
                  </span>
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {en
                      ? 'Stays pinned until visitor clicks a banner button.'
                      : 'Tetap tampil sampai pengunjung mengklik tombol.'}
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => updateSelectedSlot({ dismissMode: 'auto-disappear' }, true)}
                aria-pressed={activeSlot.dismissMode === 'auto-disappear'}
                className={`p-3 rounded-xl border text-left transition-all flex items-start gap-2.5 ${
                  activeSlot.dismissMode === 'auto-disappear'
                    ? 'ml-accent-border ring-2 ring-[var(--ml-accent)] bg-slate-50 dark:bg-slate-950'
                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                }`}
              >
                <Clock className="w-4 h-4 mt-0.5 ml-accent-text shrink-0" />
                <div>
                  <span className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                    <span>{en ? 'Auto Disappear After...' : 'Hilang Otomatis Setelah...'}</span>
                    {activeSlot.dismissMode === 'auto-disappear' && (
                      <Check className="w-3.5 h-3.5 ml-accent-text" />
                    )}
                  </span>
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {en
                      ? 'Fades out automatically after set seconds (pauses on hover).'
                      : 'Otomatis hilang setelah detik tercapai (jeda saat kursor di atasnya).'}
                  </span>
                </div>
              </button>
            </div>

            {activeSlot.dismissMode === 'auto-disappear' && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <label
                  htmlFor="banner-duration-input"
                  className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  {en ? 'Auto disappear after (seconds):' : 'Durasi hilang otomatis (detik):'}
                </label>
                <input
                  id="banner-duration-input"
                  type="number"
                  min={2}
                  max={120}
                  value={activeSlot.autoHideSeconds}
                  onChange={(e) =>
                    updateSelectedSlot({
                      autoHideSeconds: Math.max(2, Math.min(120, Number(e.target.value) || 10)),
                    })
                  }
                  className="w-20 px-2.5 py-1.5 text-xs font-mono font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 tabular-nums"
                />
                <div className="flex flex-wrap items-center gap-1">
                  {[5, 8, 12, 20, 30].map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => updateSelectedSlot({ autoHideSeconds: sec }, true)}
                      className={`px-2 py-1 text-[11px] font-semibold rounded-md border tabular-nums ${
                        activeSlot.autoHideSeconds === sec
                          ? 'ml-accent-bg border-transparent'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 space-y-2">
            <label
              htmlFor="banner-reappear-rule"
              className="block text-xs font-semibold text-slate-900 dark:text-white"
            >
              {en ? 'Reappearance Option After Closing' : 'Opsi Kemunculan Ulang Setelah Ditutup'}
            </label>
            <select
              id="banner-reappear-rule"
              value={activeSlot.reappearRule}
              onChange={(e) =>
                updateSelectedSlot(
                  { reappearRule: e.target.value as BannerRotatorReappearRule },
                  true
                )
              }
              className="w-full px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
            >
              <option value="every-visit">
                {en
                  ? 'Every page visit / reload (Always eligible)'
                  : 'Setiap kunjungan / muat ulang (Selalu siap rotasi)'}
              </option>
              <option value="once-per-session">
                {en
                  ? 'Once per browser session'
                  : 'Sekali per sesi browser (Tidak ulang di tab yang sama)'}
              </option>
              <option value="once-per-day">
                {en ? 'Once every 24 hours per slot' : 'Sekali per 24 jam untuk slot ini'}
              </option>
            </select>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {en
                ? 'Controls how soon this specific slot can rotate back for the same visitor.'
                : 'Mengatur kapan slot ini boleh muncul kembali pada pengunjung yang sama.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
