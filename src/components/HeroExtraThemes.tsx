import { ArrowRight } from 'lucide-react';
import type { HeroHighlightSplit, HarmonizedHeroPalette } from '../lib/heroThemes';
import type { HeroStyleId } from '../types/note';
import { HeroHeadingTag } from './HeroHeadingTag';

export interface HeroExtraNoteSnippet {
  title: string;
  slug: string;
  tag?: string;
}

export interface HeroExtraThemeProps {
  heroStyle: HeroStyleId;
  isDark: boolean;
  en: boolean;
  compactMobile: boolean;
  cleanTitle: string;
  cleanDesc: string;
  cleanKicker: string;
  showKicker: boolean;
  cleanAuthor: string;
  resolvedFont: string;
  parts: HeroHighlightSplit;
  hp: HarmonizedHeroPalette;
  topTags: string[];
  selectedTag: string;
  totalNotesCount: number;
  recentNoteTitles: HeroExtraNoteSnippet[];
  baseTextPrimary: string;
  baseTextSecondary: string;
  baseMuted: string;
  baseBorder: string;
  onSelectTag?: (tag: string) => void;
  onOpenNote?: (slug: string) => void;
  onScrollToFeed?: () => void;
  triggerFeedScroll: () => void;
  heroTitleTargetSlug?: string;
  heroTitleTargetNoteTitle?: string;
  baseUrl?: string;
}

export function renderExtraHeroTheme(props: HeroExtraThemeProps) {
  const {
    heroStyle,
    isDark,
    en,
    compactMobile,
    cleanDesc,
    cleanKicker,
    showKicker,
    cleanAuthor,
    resolvedFont,
    parts,
    hp,
    topTags,
    selectedTag,
    totalNotesCount,
    recentNoteTitles,
    baseTextPrimary,
    baseTextSecondary,
    baseMuted,
    baseBorder,
    onSelectTag,
    onOpenNote,
    onScrollToFeed,
    triggerFeedScroll,
    heroTitleTargetSlug,
    heroTitleTargetNoteTitle,
    baseUrl,
  } = props;

  // 20. Idul Fitri (Emerald Ketupat, Rub el Hizb 8-Point Star & Gold, El Messiri & Amiri)
  if (heroStyle === 'idul-fitri') {
    const eidEmerald = hp.isManualOverride ? hp.primary : '#047857';
    const eidGold = '#D4AF37';
    const eidNotes =
      recentNoteTitles.length > 0
        ? recentNoteTitles.slice(0, 2)
        : [
            {
              title: en ? 'Reflections of Gratitude & Renewal' : 'Refleksi Kemenangan & Silaturahmi',
              slug: '',
              tag: en ? 'eid' : 'idul-fitri',
            },
            {
              title: en ? 'Notes on Grace & Community' : 'Catatan Maaf, Syukur & Kebersamaan',
              slug: '',
              tag: en ? 'notes' : 'syawal',
            },
          ];

    return (
      <section
        className={`relative overflow-hidden rounded-2xl border-2 transition-colors ${
          compactMobile ? 'mb-6' : 'mb-10'
        }`}
        style={{
          backgroundColor: isDark ? '#071611' : '#FAF9F2',
          borderColor: isDark ? 'rgba(212, 175, 55, 0.34)' : 'rgba(4, 120, 87, 0.25)',
          backgroundImage: isDark
            ? 'radial-gradient(circle at 86% 16%, rgba(4, 120, 87, 0.28) 0%, transparent 56%)'
            : 'radial-gradient(circle at 86% 16%, rgba(4, 120, 87, 0.08) 0%, transparent 56%)',
        }}
      >
        <div className="w-full">
          <div className="h-2.5 w-full" style={{ backgroundColor: eidEmerald }} />
          <div className="h-[2px] w-full" style={{ backgroundColor: eidGold }} />
        </div>

        {/* 8-Point Rub el Hizb corner filigree */}
        <svg
          viewBox="0 0 80 80"
          className="absolute right-5 top-5 w-16 h-16 pointer-events-none opacity-15"
          fill="none"
          aria-hidden="true"
        >
          <rect x="20" y="20" width="40" height="40" stroke={eidEmerald} strokeWidth="2" />
          <rect
            x="20"
            y="20"
            width="40"
            height="40"
            transform="rotate(45 40 40)"
            stroke={eidGold}
            strokeWidth="2"
          />
          <circle cx="40" cy="40" r="9" stroke={eidGold} strokeWidth="1.5" />
        </svg>

        <div
          className={`${compactMobile ? 'p-4 m-2' : 'p-6 sm:p-8 lg:p-10 m-2.5 sm:m-3'} rounded-xl border`}
          style={{ borderColor: isDark ? 'rgba(212, 175, 55, 0.2)' : 'rgba(4, 120, 87, 0.16)' }}
        >
          <div
            className={`grid ${
              compactMobile ? 'grid-cols-1 gap-5' : 'grid-cols-1 lg:grid-cols-12 gap-8 items-center'
            }`}
          >
            <div className={compactMobile ? '' : 'lg:col-span-8'}>
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <div
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-md border"
                  style={{
                    backgroundColor: isDark ? 'rgba(4, 120, 87, 0.25)' : '#FFFFFF',
                    borderColor: isDark ? 'rgba(212, 175, 55, 0.35)' : 'rgba(4, 120, 87, 0.25)',
                  }}
                >
                  {/* Ketupat Diamond SVG */}
                  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" aria-hidden="true">
                    <path d="M12 3L20 11L12 19L4 11L12 3Z" fill={eidEmerald} stroke={eidGold} strokeWidth="1.3" />
                    <path d="M8 7L16 15M16 7L8 15" stroke={eidGold} strokeWidth="1" opacity="0.85" />
                    <path d="M10 19L8 22M14 19L16 22" stroke={eidEmerald} strokeWidth="1.4" strokeLinecap="round" />
                  </svg>
                  <span
                    className="text-xs font-bold tracking-wider"
                    style={{
                      fontFamily: 'var(--font-messiri)',
                      color: isDark ? '#FDE68A' : eidEmerald,
                    }}
                  >
                    {cleanAuthor}
                  </span>
                </div>

                {showKicker && cleanKicker && (
                  <span
                    className={`text-sm font-medium ${isDark ? 'text-emerald-200/85' : 'text-stone-700'}`}
                    style={{ fontFamily: 'var(--font-amiri)' }}
                  >
                    ✦ {cleanKicker}
                  </span>
                )}
              </div>

              <HeroHeadingTag
                targetSlug={heroTitleTargetSlug}
                targetTitle={heroTitleTargetNoteTitle}
                baseUrl={baseUrl}
                onOpenNote={onOpenNote}
                en={en}
                style={{ fontFamily: resolvedFont }}
                className={`${
                  compactMobile ? 'text-[1.8rem]' : 'text-3xl sm:text-5xl lg:text-[3.3rem]'
                } font-bold tracking-[-0.01em] leading-[1.12] text-balance ${baseTextPrimary}`}
              >
                <span>{parts.before}</span>
                {parts.keyword && (
                  <span
                    className="inline-block px-3.5 py-0.5 mx-1 rounded-md text-white border-b-2 align-baseline"
                    style={{ backgroundColor: eidEmerald, borderBottomColor: eidGold }}
                  >
                    {parts.keyword}
                  </span>
                )}
                <span>{parts.after}</span>
              </HeroHeadingTag>

              {cleanDesc && (
                <p
                  style={{ fontFamily: 'var(--font-amiri)' }}
                  className={`mt-4 ${
                    compactMobile ? 'text-base' : 'text-lg sm:text-[1.2rem]'
                  } leading-relaxed max-w-2xl ${baseTextSecondary}`}
                >
                  {cleanDesc}
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {onScrollToFeed && (
                  <button
                    type="button"
                    onClick={triggerFeedScroll}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-xs font-bold uppercase tracking-[0.12em] text-white border transition-transform hover:-translate-y-0.5"
                    style={{
                      fontFamily: 'var(--font-messiri)',
                      backgroundColor: eidEmerald,
                      borderColor: eidGold,
                    }}
                  >
                    <span>{en ? 'Read Eid Notes' : 'Baca Catatan Fitri'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md border text-xs font-semibold ${baseBorder} ${baseMuted}`}
                  style={{ fontFamily: 'var(--font-amiri)' }}
                >
                  <span style={{ color: eidGold }}>✦</span>
                  <span>
                    {en ? `${Math.max(1, totalNotesCount)} Eid Entries` : `${Math.max(1, totalNotesCount)} Catatan`}
                  </span>
                </span>
              </div>
            </div>

            {!compactMobile && (
              <aside
                className="lg:col-span-4 rounded-xl border overflow-hidden shadow-xs"
                style={{
                  backgroundColor: isDark ? 'rgba(9, 26, 20, 0.92)' : '#FFFFFF',
                  borderColor: isDark ? 'rgba(212, 175, 55, 0.28)' : 'rgba(4, 120, 87, 0.2)',
                }}
              >
                <div
                  className="px-4 py-2.5 flex items-center justify-between text-white border-b-2"
                  style={{ backgroundColor: eidEmerald, borderBottomColor: eidGold }}
                >
                  <span className="text-xs font-bold tracking-wider" style={{ fontFamily: 'var(--font-messiri)' }}>
                    {en ? 'Eid Dispatch' : 'Lembar Silaturahmi'}
                  </span>
                  <span
                    className="px-1.5 py-0.5 rounded-xs text-[10px] font-bold text-slate-950"
                    style={{ backgroundColor: eidGold, fontFamily: 'var(--font-messiri)' }}
                  >
                    SYAWAL
                  </span>
                </div>

                <div className="p-4 space-y-3">
                  {eidNotes.map((item, idx) => (
                    <button
                      key={`${item.title}-${idx}`}
                      type="button"
                      disabled={!item.slug || !onOpenNote}
                      onClick={() => item.slug && onOpenNote?.(item.slug)}
                      className={`w-full text-left flex items-start gap-2.5 pb-2.5 border-b last:border-b-0 last:pb-0 transition-opacity ${
                        isDark ? 'border-emerald-950/80' : 'border-stone-200/80'
                      } ${item.slug && onOpenNote ? 'hover:opacity-80 cursor-pointer' : 'cursor-default'}`}
                    >
                      <span
                        className="text-xs font-bold pt-0.5 shrink-0"
                        style={{ color: isDark ? eidGold : eidEmerald, fontFamily: 'var(--font-messiri)' }}
                      >
                        ✦ 0{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-bold leading-snug line-clamp-2 ${baseTextPrimary}`}
                          style={{ fontFamily: 'var(--font-amiri)' }}
                        >
                          {item.title}
                        </p>
                        {item.tag && <span className={`mt-1 inline-block text-[10px] font-mono ${baseMuted}`}>#{item.tag}</span>}
                      </div>
                    </button>
                  ))}

                  {topTags.length > 0 && (
                    <div className={`pt-2.5 border-t ${isDark ? 'border-emerald-950/80' : 'border-stone-200/80'}`}>
                      <p className={`text-[10px] font-bold uppercase tracking-[0.14em] mb-1.5 ${baseMuted}`} style={{ fontFamily: 'var(--font-messiri)' }}>
                        {en ? 'Topics' : 'Topik Pilihan'}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {topTags.slice(0, 3).map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => onSelectTag?.(tag)}
                            className={`px-2 py-0.5 rounded-xs border text-xs font-medium transition-colors ${
                              selectedTag === tag
                                ? 'text-white border-transparent'
                                : isDark
                                ? 'border-emerald-900/60 bg-emerald-950/40 text-slate-200 hover:border-amber-400/50'
                                : 'border-stone-200 bg-stone-50 text-stone-700 hover:border-emerald-600/40'
                            }`}
                            style={{
                              fontFamily: 'var(--font-amiri)',
                              ...(selectedTag === tag ? { backgroundColor: eidEmerald } : {}),
                            }}
                          >
                            #{tag}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </aside>
            )}
          </div>
        </div>
      </section>
    );
  }

  // 21. Ramadhan (Midnight Indigo, Crescent Moon & Fanous Lantern Gold, Amiri & Philosopher)
  if (heroStyle === 'ramadhan') {
    const nightIndigo = hp.isManualOverride ? hp.primary : '#1E1B4B';
    const lanternGold = '#EAB308';
    const ramadhanNotes =
      recentNoteTitles.length > 0
        ? recentNoteTitles.slice(0, 2)
        : [
            {
              title: en ? 'Midnight Reflections & Quiet Intentions' : 'Renungan Malam & Catatan Ramadhan',
              slug: '',
              tag: 'ramadhan',
            },
            {
              title: en ? 'Daily Gratitude & Spiritual Notes' : 'Hikmah Puasa & Jurnal Harian',
              slug: '',
              tag: en ? 'journal' : 'jurnal',
            },
          ];

    return (
      <section
        className={`relative overflow-hidden rounded-2xl border-2 transition-colors ${
          compactMobile ? 'mb-6' : 'mb-10'
        }`}
        style={{
          backgroundColor: isDark ? '#090D1C' : '#F6F5FB',
          borderColor: isDark ? 'rgba(234, 179, 8, 0.34)' : 'rgba(30, 27, 75, 0.24)',
          backgroundImage: isDark
            ? 'radial-gradient(circle at 86% 18%, rgba(234, 179, 8, 0.14) 0%, transparent 50%), radial-gradient(circle at 18% 82%, rgba(49, 46, 129, 0.35) 0%, transparent 55%)'
            : 'radial-gradient(circle at 86% 18%, rgba(234, 179, 8, 0.12) 0%, transparent 52%)',
        }}
      >
        <div className="w-full">
          <div className="h-2.5 w-full" style={{ backgroundColor: nightIndigo }} />
          <div className="h-[2px] w-full" style={{ backgroundColor: lanternGold }} />
        </div>

        {/* Hanging Lantern Fanous SVG */}
        <svg
          viewBox="0 0 64 96"
          className="absolute right-6 top-2 w-12 h-20 pointer-events-none opacity-25"
          fill="none"
          aria-hidden="true"
        >
          <line x1="32" y1="0" x2="32" y2="18" stroke={lanternGold} strokeWidth="2" />
          <path d="M24 18H40L44 26H20L24 18Z" stroke={lanternGold} strokeWidth="1.8" />
          <rect x="20" y="26" width="24" height="32" rx="3" stroke={lanternGold} strokeWidth="2" />
          <path d="M32 33L34 39L40 41L34 43L32 49L30 43L24 41L30 39Z" fill={lanternGold} />
          <path d="M22 58H42L36 68H28L22 58Z" stroke={lanternGold} strokeWidth="1.8" />
        </svg>

        <div className={compactMobile ? 'p-5' : 'p-6 sm:p-10 lg:p-11'}>
          <div
            className={`grid ${
              compactMobile ? 'grid-cols-1 gap-5' : 'grid-cols-1 lg:grid-cols-12 gap-8 items-center'
            }`}
          >
            <div className={compactMobile ? '' : 'lg:col-span-8'}>
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <div
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full border"
                  style={{
                    backgroundColor: nightIndigo,
                    borderColor: lanternGold,
                  }}
                >
                  <svg viewBox="0 0 20 20" className="w-3.5 h-3.5 shrink-0" fill="none" aria-hidden="true">
                    <path
                      d="M12.5 3.5A6.5 6.5 0 1 0 16.5 14A5.2 5.2 0 1 1 12.5 3.5Z"
                      fill={lanternGold}
                    />
                  </svg>
                  <span
                    className="text-xs font-bold tracking-wider text-amber-100"
                    style={{ fontFamily: 'var(--font-philosopher)' }}
                  >
                    {cleanAuthor}
                  </span>
                </div>

                {showKicker && cleanKicker && (
                  <span
                    className={`text-sm italic ${isDark ? 'text-amber-200/85' : 'text-indigo-950/75'}`}
                    style={{ fontFamily: 'var(--font-amiri)' }}
                  >
                    ☽ {cleanKicker}
                  </span>
                )}
              </div>

              <HeroHeadingTag
                targetSlug={heroTitleTargetSlug}
                targetTitle={heroTitleTargetNoteTitle}
                baseUrl={baseUrl}
                onOpenNote={onOpenNote}
                en={en}
                style={{ fontFamily: resolvedFont }}
                className={`${
                  compactMobile ? 'text-[1.85rem]' : 'text-3xl sm:text-5xl lg:text-[3.4rem]'
                } font-bold tracking-[-0.01em] leading-[1.15] text-balance ${baseTextPrimary}`}
              >
                <span>{parts.before}</span>
                {parts.keyword && (
                  <span
                    className="inline-block px-3.5 py-0.5 mx-1 rounded-md text-white border-b-2 align-baseline"
                    style={{ backgroundColor: nightIndigo, borderBottomColor: lanternGold }}
                  >
                    {parts.keyword}
                  </span>
                )}
                <span>{parts.after}</span>
              </HeroHeadingTag>

              {cleanDesc && (
                <p
                  style={{ fontFamily: 'var(--font-philosopher)' }}
                  className={`mt-4 ${
                    compactMobile ? 'text-sm' : 'text-base sm:text-[1.08rem]'
                  } leading-relaxed max-w-2xl ${baseTextSecondary}`}
                >
                  {cleanDesc}
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {onScrollToFeed && (
                  <button
                    type="button"
                    onClick={triggerFeedScroll}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-xs font-bold uppercase tracking-[0.14em] text-white border transition-transform hover:-translate-y-0.5"
                    style={{
                      fontFamily: 'var(--font-philosopher)',
                      backgroundColor: nightIndigo,
                      borderColor: lanternGold,
                    }}
                  >
                    <span>{en ? 'Read Ramadhan Notes' : 'Baca Catatan Ramadhan'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md border text-xs font-semibold ${baseBorder} ${baseMuted}`}
                  style={{ fontFamily: 'var(--font-amiri)' }}
                >
                  <span style={{ color: lanternGold }}>☽</span>
                  <span>
                    {en ? `${Math.max(1, totalNotesCount)} Reflections` : `${Math.max(1, totalNotesCount)} Catatan`}
                  </span>
                </span>
              </div>
            </div>

            {!compactMobile && (
              <aside
                className="lg:col-span-4 rounded-xl border overflow-hidden shadow-xs"
                style={{
                  backgroundColor: isDark ? 'rgba(15, 20, 44, 0.92)' : '#FFFFFF',
                  borderColor: isDark ? 'rgba(234, 179, 8, 0.3)' : 'rgba(30, 27, 75, 0.2)',
                }}
              >
                <div
                  className="px-4 py-2.5 flex items-center justify-between text-white border-b-2"
                  style={{ backgroundColor: nightIndigo, borderBottomColor: lanternGold }}
                >
                  <span className="text-xs font-bold tracking-wider" style={{ fontFamily: 'var(--font-philosopher)' }}>
                    {en ? 'Ramadhan Journal' : 'Catatan Ramadhan'}
                  </span>
                  <span
                    className="px-1.5 py-0.5 rounded-xs text-[10px] font-bold text-slate-950"
                    style={{ backgroundColor: lanternGold, fontFamily: 'var(--font-philosopher)' }}
                  >
                    ☽ 1447H
                  </span>
                </div>

                <div className="p-4 space-y-3">
                  {ramadhanNotes.map((item, idx) => (
                    <button
                      key={`${item.title}-${idx}`}
                      type="button"
                      disabled={!item.slug || !onOpenNote}
                      onClick={() => item.slug && onOpenNote?.(item.slug)}
                      className={`w-full text-left flex items-start gap-2.5 pb-2.5 border-b last:border-b-0 last:pb-0 transition-opacity ${
                        isDark ? 'border-indigo-950' : 'border-slate-200/80'
                      } ${item.slug && onOpenNote ? 'hover:opacity-80 cursor-pointer' : 'cursor-default'}`}
                    >
                      <span
                        className="text-xs font-bold pt-0.5 shrink-0"
                        style={{ color: isDark ? lanternGold : nightIndigo, fontFamily: 'var(--font-philosopher)' }}
                      >
                        ☽ 0{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-bold leading-snug line-clamp-2 ${baseTextPrimary}`}
                          style={{ fontFamily: 'var(--font-amiri)' }}
                        >
                          {item.title}
                        </p>
                        {item.tag && <span className={`mt-1 inline-block text-[10px] font-mono ${baseMuted}`}>#{item.tag}</span>}
                      </div>
                    </button>
                  ))}

                  {topTags.length > 0 && (
                    <div className={`pt-2.5 border-t ${isDark ? 'border-indigo-950' : 'border-slate-200/80'}`}>
                      <p className={`text-[10px] font-bold uppercase tracking-[0.14em] mb-1.5 ${baseMuted}`} style={{ fontFamily: 'var(--font-philosopher)' }}>
                        {en ? 'Topics' : 'Topik Pilihan'}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {topTags.slice(0, 3).map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => onSelectTag?.(tag)}
                            className={`px-2 py-0.5 rounded-xs border text-xs font-medium transition-colors ${
                              selectedTag === tag
                                ? 'text-white border-transparent'
                                : isDark
                                ? 'border-indigo-900/70 bg-indigo-950/50 text-slate-200 hover:border-amber-400/50'
                                : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-400'
                            }`}
                            style={{
                              fontFamily: 'var(--font-philosopher)',
                              ...(selectedTag === tag ? { backgroundColor: nightIndigo } : {}),
                            }}
                          >
                            #{tag}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </aside>
            )}
          </div>
        </div>
      </section>
    );
  }

  // 22. Idul Adha (Desert Bronze #92400E, Charcoal Ka'bah #1C1917 & Gold, Mihrab Arch SVG)
  if (heroStyle === 'idul-adha') {
    const desertBronze = hp.isManualOverride ? hp.primary : '#92400E';
    const sanctuaryCharcoal = '#1C1917';
    const adhaGold = '#D4AF37';
    const adhaNotes =
      recentNoteTitles.length > 0
        ? recentNoteTitles.slice(0, 2)
        : [
            {
              title: en ? 'Sacrifice, Sincerity & Pilgrimage Notes' : 'Hikmah Keikhlasan & Pengorbanan',
              slug: '',
              tag: 'idul-adha',
            },
            {
              title: en ? 'Reflections on Devotion & Service' : 'Catatan Keteladanan & Berbagi',
              slug: '',
              tag: en ? 'wisdom' : 'hikmah',
            },
          ];

    return (
      <section
        className={`relative overflow-hidden rounded-2xl border-2 transition-colors ${
          compactMobile ? 'mb-6' : 'mb-10'
        }`}
        style={{
          backgroundColor: isDark ? '#120E0A' : '#FBF8F3',
          borderColor: isDark ? 'rgba(212, 175, 55, 0.3)' : 'rgba(146, 64, 14, 0.25)',
          backgroundImage: isDark
            ? 'radial-gradient(circle at 86% 16%, rgba(146, 64, 14, 0.24) 0%, transparent 55%)'
            : 'radial-gradient(circle at 86% 16%, rgba(180, 83, 9, 0.08) 0%, transparent 55%)',
        }}
      >
        <div className="grid grid-cols-12 h-2.5 w-full">
          <div className="col-span-5" style={{ backgroundColor: desertBronze }} />
          <div className="col-span-2" style={{ backgroundColor: adhaGold }} />
          <div className="col-span-5" style={{ backgroundColor: sanctuaryCharcoal }} />
        </div>

        <div className={compactMobile ? 'p-5' : 'p-6 sm:p-10 lg:p-11'}>
          <div
            className={`grid ${
              compactMobile ? 'grid-cols-1 gap-5' : 'grid-cols-1 lg:grid-cols-12 gap-8 items-center'
            }`}
          >
            <div className={compactMobile ? '' : 'lg:col-span-8'}>
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <div
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-md border"
                  style={{
                    backgroundColor: isDark ? 'rgba(146, 64, 14, 0.25)' : '#FFFFFF',
                    borderColor: isDark ? 'rgba(212, 175, 55, 0.35)' : 'rgba(146, 64, 14, 0.25)',
                  }}
                >
                  {/* Mihrab Arch SVG */}
                  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" aria-hidden="true">
                    <path
                      d="M5 20V11C5 6.8 8.5 4 12 3C15.5 4 19 6.8 19 11V20"
                      stroke={desertBronze}
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                    <path d="M9 20V12C9 10 10.4 8.5 12 8C13.6 8.5 15 10 15 12V20" stroke={adhaGold} strokeWidth="1.4" />
                  </svg>
                  <span
                    className="text-xs font-bold tracking-wider"
                    style={{ fontFamily: 'var(--font-messiri)', color: isDark ? '#FDE68A' : desertBronze }}
                  >
                    {cleanAuthor}
                  </span>
                </div>

                {showKicker && cleanKicker && (
                  <span
                    className={`text-xs italic font-semibold ${isDark ? 'text-amber-100/80' : 'text-stone-700'}`}
                    style={{ fontFamily: 'var(--font-proklamasi)' }}
                  >
                    ✦ {cleanKicker}
                  </span>
                )}
              </div>

              <HeroHeadingTag
                targetSlug={heroTitleTargetSlug}
                targetTitle={heroTitleTargetNoteTitle}
                baseUrl={baseUrl}
                onOpenNote={onOpenNote}
                en={en}
                style={{ fontFamily: resolvedFont }}
                className={`${
                  compactMobile ? 'text-[1.8rem]' : 'text-3xl sm:text-5xl lg:text-[3.3rem]'
                } font-bold tracking-[-0.01em] leading-[1.12] text-balance ${baseTextPrimary}`}
              >
                <span>{parts.before}</span>
                {parts.keyword && (
                  <span
                    className="inline-block px-3.5 py-0.5 mx-1 rounded-md text-white border-b-2 align-baseline"
                    style={{ backgroundColor: desertBronze, borderBottomColor: adhaGold }}
                  >
                    {parts.keyword}
                  </span>
                )}
                <span>{parts.after}</span>
              </HeroHeadingTag>

              {cleanDesc && (
                <p
                  style={{ fontFamily: 'var(--font-proklamasi)' }}
                  className={`mt-4 ${
                    compactMobile ? 'text-sm' : 'text-base sm:text-[1.08rem]'
                  } leading-relaxed max-w-2xl ${baseTextSecondary}`}
                >
                  {cleanDesc}
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {onScrollToFeed && (
                  <button
                    type="button"
                    onClick={triggerFeedScroll}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-xs font-bold uppercase tracking-[0.12em] text-white border transition-transform hover:-translate-y-0.5"
                    style={{
                      fontFamily: 'var(--font-messiri)',
                      backgroundColor: sanctuaryCharcoal,
                      borderColor: adhaGold,
                    }}
                  >
                    <span>{en ? 'Read Reflections' : 'Baca Catatan Hikmah'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md border text-xs font-semibold ${baseBorder} ${baseMuted}`}
                  style={{ fontFamily: 'var(--font-proklamasi)' }}
                >
                  <span style={{ color: adhaGold }}>✦</span>
                  <span>
                    {en ? `${Math.max(1, totalNotesCount)} Dispatches` : `${Math.max(1, totalNotesCount)} Catatan`}
                  </span>
                </span>
              </div>
            </div>

            {!compactMobile && (
              <aside
                className="lg:col-span-4 rounded-xl border overflow-hidden shadow-xs"
                style={{
                  backgroundColor: isDark ? 'rgba(24, 18, 13, 0.92)' : '#FFFFFF',
                  borderColor: isDark ? 'rgba(212, 175, 55, 0.28)' : 'rgba(146, 64, 14, 0.2)',
                }}
              >
                <div
                  className="px-4 py-2.5 flex items-center justify-between text-white border-b-2"
                  style={{ backgroundColor: sanctuaryCharcoal, borderBottomColor: adhaGold }}
                >
                  <span className="text-xs font-bold tracking-wider" style={{ fontFamily: 'var(--font-messiri)' }}>
                    {en ? 'Hikmah Dispatch' : 'Catatan Hikmah'}
                  </span>
                  <span
                    className="px-1.5 py-0.5 rounded-xs text-[10px] font-bold text-slate-950"
                    style={{ backgroundColor: adhaGold, fontFamily: 'var(--font-messiri)' }}
                  >
                    10·DHU
                  </span>
                </div>

                <div className="p-4 space-y-3">
                  {adhaNotes.map((item, idx) => (
                    <button
                      key={`${item.title}-${idx}`}
                      type="button"
                      disabled={!item.slug || !onOpenNote}
                      onClick={() => item.slug && onOpenNote?.(item.slug)}
                      className={`w-full text-left flex items-start gap-2.5 pb-2.5 border-b last:border-b-0 last:pb-0 transition-opacity ${
                        isDark ? 'border-amber-950/60' : 'border-stone-200/80'
                      } ${item.slug && onOpenNote ? 'hover:opacity-80 cursor-pointer' : 'cursor-default'}`}
                    >
                      <span
                        className="text-xs font-bold pt-0.5 shrink-0"
                        style={{ color: isDark ? adhaGold : desertBronze, fontFamily: 'var(--font-messiri)' }}
                      >
                        0{idx + 1}.
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`text-xs font-bold leading-snug line-clamp-2 ${baseTextPrimary}`}
                          style={{ fontFamily: 'var(--font-proklamasi)' }}
                        >
                          {item.title}
                        </p>
                        {item.tag && <span className={`mt-1 inline-block text-[10px] font-mono ${baseMuted}`}>#{item.tag}</span>}
                      </div>
                    </button>
                  ))}

                  {topTags.length > 0 && (
                    <div className={`pt-2.5 border-t ${isDark ? 'border-amber-950/60' : 'border-stone-200/80'}`}>
                      <p className={`text-[10px] font-bold uppercase tracking-[0.14em] mb-1.5 ${baseMuted}`} style={{ fontFamily: 'var(--font-messiri)' }}>
                        {en ? 'Topics' : 'Topik Pilihan'}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {topTags.slice(0, 3).map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => onSelectTag?.(tag)}
                            className={`px-2 py-0.5 rounded-xs border text-[11px] font-medium transition-colors ${
                              selectedTag === tag
                                ? 'text-white border-transparent'
                                : isDark
                                ? 'border-amber-900/50 bg-stone-900 text-slate-200 hover:border-amber-400/50'
                                : 'border-stone-200 bg-stone-50 text-stone-700 hover:border-amber-700/40'
                            }`}
                            style={{
                              fontFamily: 'var(--font-proklamasi)',
                              ...(selectedTag === tag ? { backgroundColor: desertBronze } : {}),
                            }}
                          >
                            #{tag}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </aside>
            )}
          </div>
        </div>
      </section>
    );
  }

  // 23. Imlek (Imperial Vermilion #C8102E, Dragon Gold #E5A93C, Lantern SVG, Philosopher & Source Serif 4)
  if (heroStyle === 'imlek') {
    const vermilionRed = hp.isManualOverride ? hp.primary : '#C8102E';
    const imperialGold = '#E5A93C';
    const lunarNotes =
      recentNoteTitles.length > 0
        ? recentNoteTitles.slice(0, 2)
        : [
            {
              title: en ? 'Spring Renewal & Prosperity Chronicles' : 'Harapan Musim Semi & Catatan Baru',
              slug: '',
              tag: en ? 'lunar' : 'imlek',
            },
            {
              title: en ? 'Heritage Stories & Family Wisdom' : 'Kisah Tradisi & Kebersamaan',
              slug: '',
              tag: en ? 'heritage' : 'tradisi',
            },
          ];

    return (
      <section
        className={`relative overflow-hidden rounded-2xl border-2 transition-colors ${
          compactMobile ? 'mb-6' : 'mb-10'
        }`}
        style={{
          backgroundColor: isDark ? '#190709' : '#FFF8F0',
          borderColor: isDark ? 'rgba(229, 169, 60, 0.36)' : 'rgba(200, 16, 46, 0.25)',
          backgroundImage: isDark
            ? 'radial-gradient(circle at 86% 16%, rgba(200, 16, 46, 0.24) 0%, transparent 55%)'
            : 'radial-gradient(circle at 86% 16%, rgba(229, 169, 60, 0.14) 0%, transparent 55%)',
        }}
      >
        <div className="w-full">
          <div className="h-2.5 w-full" style={{ backgroundColor: vermilionRed }} />
          <div className="h-[2px] w-full" style={{ backgroundColor: imperialGold }} />
        </div>

        <div
          className={`${compactMobile ? 'p-4 m-2' : 'p-6 sm:p-8 lg:p-10 m-2.5 sm:m-3'} rounded-xl border`}
          style={{ borderColor: isDark ? 'rgba(229, 169, 60, 0.22)' : 'rgba(200, 16, 46, 0.16)' }}
        >
          <div
            className={`grid ${
              compactMobile ? 'grid-cols-1 gap-5' : 'grid-cols-1 lg:grid-cols-12 gap-8 items-center'
            }`}
          >
            <div className={compactMobile ? '' : 'lg:col-span-8'}>
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <div
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-md border"
                  style={{
                    backgroundColor: vermilionRed,
                    borderColor: imperialGold,
                  }}
                >
                  {/* Chinese Lantern SVG */}
                  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" aria-hidden="true">
                    <line x1="12" y1="2" x2="12" y2="5" stroke={imperialGold} strokeWidth="1.6" />
                    <ellipse cx="12" cy="12" rx="6" ry="6.5" fill="#991B1B" stroke={imperialGold} strokeWidth="1.4" />
                    <line x1="12" y1="5.5" x2="12" y2="18.5" stroke={imperialGold} strokeWidth="1" />
                    <line x1="12" y1="18.5" x2="12" y2="22" stroke={imperialGold} strokeWidth="1.6" />
                  </svg>
                  <span
                    className="text-xs font-bold tracking-wider text-amber-100"
                    style={{ fontFamily: 'var(--font-philosopher)' }}
                  >
                    {cleanAuthor}
                  </span>
                </div>

                {showKicker && cleanKicker && (
                  <span
                    className={`text-xs font-semibold ${isDark ? 'text-amber-200/85' : 'text-red-900/75'}`}
                    style={{ fontFamily: 'var(--font-europa)' }}
                  >
                    ❖ {cleanKicker}
                  </span>
                )}
              </div>

              <HeroHeadingTag
                targetSlug={heroTitleTargetSlug}
                targetTitle={heroTitleTargetNoteTitle}
                baseUrl={baseUrl}
                onOpenNote={onOpenNote}
                en={en}
                style={{ fontFamily: resolvedFont }}
                className={`${
                  compactMobile ? 'text-[1.8rem]' : 'text-3xl sm:text-5xl lg:text-[3.3rem]'
                } font-bold tracking-[-0.015em] leading-[1.12] text-balance ${baseTextPrimary}`}
              >
                <span>{parts.before}</span>
                {parts.keyword && (
                  <span
                    className="inline-block px-3.5 py-0.5 mx-1 rounded-sm text-white border align-baseline"
                    style={{ backgroundColor: vermilionRed, borderColor: imperialGold }}
                  >
                    {parts.keyword}
                  </span>
                )}
                <span>{parts.after}</span>
              </HeroHeadingTag>

              {cleanDesc && (
                <p
                  style={{ fontFamily: 'var(--font-europa)' }}
                  className={`mt-4 ${
                    compactMobile ? 'text-sm' : 'text-base sm:text-[1.08rem]'
                  } leading-relaxed max-w-2xl ${baseTextSecondary}`}
                >
                  {cleanDesc}
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {onScrollToFeed && (
                  <button
                    type="button"
                    onClick={triggerFeedScroll}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm text-xs font-bold uppercase tracking-[0.14em] text-white border transition-transform hover:-translate-y-0.5"
                    style={{
                      fontFamily: 'var(--font-philosopher)',
                      backgroundColor: vermilionRed,
                      borderColor: imperialGold,
                    }}
                  >
                    <span>{en ? 'Explore Spring Notes' : 'Baca Catatan Imlek'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-sm border text-xs font-semibold ${baseBorder} ${baseMuted}`}
                  style={{ fontFamily: 'var(--font-europa)' }}
                >
                  <span style={{ color: imperialGold }}>福</span>
                  <span>
                    {en ? `${Math.max(1, totalNotesCount)} Notes` : `${Math.max(1, totalNotesCount)} Catatan`}
                  </span>
                </span>
              </div>
            </div>

            {!compactMobile && (
              <aside
                className="lg:col-span-4 rounded-xl border overflow-hidden shadow-xs"
                style={{
                  backgroundColor: isDark ? 'rgba(30, 10, 13, 0.92)' : '#FFFFFF',
                  borderColor: isDark ? 'rgba(229, 169, 60, 0.3)' : 'rgba(200, 16, 46, 0.2)',
                }}
              >
                <div
                  className="px-4 py-2.5 flex items-center justify-between text-white border-b-2"
                  style={{ backgroundColor: vermilionRed, borderBottomColor: imperialGold }}
                >
                  <span className="text-xs font-bold tracking-wider" style={{ fontFamily: 'var(--font-philosopher)' }}>
                    {en ? 'Spring Chronicle' : 'Catatan Musim Semi'}
                  </span>
                  <span
                    className="px-1.5 py-0.5 rounded-xs text-[10px] font-bold text-slate-950"
                    style={{ backgroundColor: imperialGold, fontFamily: 'var(--font-philosopher)' }}
                  >
                    春 · FU
                  </span>
                </div>

                <div className="p-4 space-y-3">
                  {lunarNotes.map((item, idx) => (
                    <button
                      key={`${item.title}-${idx}`}
                      type="button"
                      disabled={!item.slug || !onOpenNote}
                      onClick={() => item.slug && onOpenNote?.(item.slug)}
                      className={`w-full text-left flex items-start gap-2.5 pb-2.5 border-b last:border-b-0 last:pb-0 transition-opacity ${
                        isDark ? 'border-red-950/70' : 'border-stone-200/80'
                      } ${item.slug && onOpenNote ? 'hover:opacity-80 cursor-pointer' : 'cursor-default'}`}
                    >
                      <span
                        className="text-xs font-bold pt-0.5 shrink-0"
                        style={{ color: isDark ? imperialGold : vermilionRed, fontFamily: 'var(--font-philosopher)' }}
                      >
                        ❖ 0{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`text-xs font-bold leading-snug line-clamp-2 ${baseTextPrimary}`}
                          style={{ fontFamily: 'var(--font-europa)' }}
                        >
                          {item.title}
                        </p>
                        {item.tag && <span className={`mt-1 inline-block text-[10px] font-mono ${baseMuted}`}>#{item.tag}</span>}
                      </div>
                    </button>
                  ))}

                  {topTags.length > 0 && (
                    <div className={`pt-2.5 border-t ${isDark ? 'border-red-950/70' : 'border-stone-200/80'}`}>
                      <p className={`text-[10px] font-bold uppercase tracking-[0.14em] mb-1.5 ${baseMuted}`} style={{ fontFamily: 'var(--font-philosopher)' }}>
                        {en ? 'Topics' : 'Topik Pilihan'}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {topTags.slice(0, 3).map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => onSelectTag?.(tag)}
                            className={`px-2 py-0.5 rounded-xs border text-[11px] font-medium transition-colors ${
                              selectedTag === tag
                                ? 'text-white border-transparent'
                                : isDark
                                ? 'border-red-900/60 bg-red-950/40 text-amber-100 hover:border-amber-400/50'
                                : 'border-stone-200 bg-stone-50 text-stone-700 hover:border-red-400'
                            }`}
                            style={{
                              fontFamily: 'var(--font-europa)',
                              ...(selectedTag === tag ? { backgroundColor: vermilionRed } : {}),
                            }}
                          >
                            #{tag}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </aside>
            )}
          </div>
        </div>
      </section>
    );
  }

  // 24. Nyepi (Silent Basalt #44403C, Sandstone & Frangipani Gold #CA8A04, Prata & Cardo)
  if (heroStyle === 'nyepi') {
    const basaltStone = hp.isManualOverride ? hp.primary : '#44403C';
    const frangipaniGold = '#CA8A04';
    const nyepiNotes =
      recentNoteTitles.length > 0
        ? recentNoteTitles.slice(0, 2)
        : [
            {
              title: en ? 'Silence, Stillness & Inner Clarity' : 'Hening, Kontemplasi & Kejernihan Batin',
              slug: '',
              tag: 'nyepi',
            },
            {
              title: en ? 'Minimalist Notes for Quiet Days' : 'Catatan Teduh di Hari Suci Nyepi',
              slug: '',
              tag: en ? 'reflection' : 'hening',
            },
          ];

    return (
      <section
        className={`relative overflow-hidden rounded-2xl border transition-colors ${
          compactMobile ? 'mb-6' : 'mb-10'
        }`}
        style={{
          backgroundColor: isDark ? '#0D0D0C' : '#F7F7F5',
          borderColor: isDark ? 'rgba(168, 162, 158, 0.24)' : 'rgba(68, 64, 60, 0.2)',
        }}
      >
        <div className="h-1.5 w-full" style={{ backgroundColor: basaltStone }} />

        <div className={compactMobile ? 'p-5' : 'p-7 sm:p-11 lg:p-12'}>
          <div
            className={`grid ${
              compactMobile ? 'grid-cols-1 gap-5' : 'grid-cols-1 lg:grid-cols-12 gap-8 items-center'
            }`}
          >
            <div className={compactMobile ? '' : 'lg:col-span-8'}>
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <div
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full border"
                  style={{
                    backgroundColor: isDark ? '#1C1917' : '#FFFFFF',
                    borderColor: isDark ? 'rgba(202, 138, 4, 0.35)' : 'rgba(68, 64, 60, 0.22)',
                  }}
                >
                  {/* 5-Petal Frangipani (Kamboja Bali) SVG */}
                  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" aria-hidden="true">
                    {[0, 72, 144, 216, 288].map((deg) => (
                      <ellipse
                        key={deg}
                        cx="12"
                        cy="6.5"
                        rx="2.3"
                        ry="4.2"
                        transform={`rotate(${deg} 12 12)`}
                        stroke={isDark ? '#E7E5E4' : basaltStone}
                        strokeWidth="1.3"
                      />
                    ))}
                    <circle cx="12" cy="12" r="2" fill={frangipaniGold} />
                  </svg>
                  <span
                    className="text-xs font-semibold tracking-wide"
                    style={{ fontFamily: 'var(--font-elegy)', color: isDark ? '#E7E5E4' : basaltStone }}
                  >
                    {cleanAuthor}
                  </span>
                </div>

                {showKicker && cleanKicker && (
                  <span className={`text-xs italic ${baseMuted}`} style={{ fontFamily: 'var(--font-elegy)' }}>
                    — {cleanKicker}
                  </span>
                )}
              </div>

              <HeroHeadingTag
                targetSlug={heroTitleTargetSlug}
                targetTitle={heroTitleTargetNoteTitle}
                baseUrl={baseUrl}
                onOpenNote={onOpenNote}
                en={en}
                style={{ fontFamily: resolvedFont }}
                className={`${
                  compactMobile ? 'text-[1.75rem]' : 'text-3xl sm:text-5xl lg:text-[3.2rem]'
                } font-normal tracking-[-0.015em] leading-[1.16] text-balance ${baseTextPrimary}`}
              >
                <span>{parts.before}</span>
                {parts.keyword && (
                  <span
                    className="inline-block px-3 py-0.5 mx-1 rounded-sm border-b-2 align-baseline"
                    style={{
                      backgroundColor: isDark ? '#292524' : '#E7E5E4',
                      color: isDark ? '#FAFAF9' : '#1C1917',
                      borderBottomColor: frangipaniGold,
                    }}
                  >
                    {parts.keyword}
                  </span>
                )}
                <span>{parts.after}</span>
              </HeroHeadingTag>

              {cleanDesc && (
                <p
                  style={{ fontFamily: 'var(--font-elegy)' }}
                  className={`mt-4 ${
                    compactMobile ? 'text-sm' : 'text-base sm:text-[1.1rem]'
                  } leading-relaxed max-w-2xl ${baseTextSecondary}`}
                >
                  {cleanDesc}
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {onScrollToFeed && (
                  <button
                    type="button"
                    onClick={triggerFeedScroll}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm text-xs font-semibold uppercase tracking-[0.14em] text-white transition-opacity hover:opacity-90"
                    style={{ backgroundColor: basaltStone, fontFamily: 'var(--font-elegy)' }}
                  >
                    <span>{en ? 'Read Quietly' : 'Baca dalam Hening'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                <span className={`text-xs ${baseMuted}`} style={{ fontFamily: 'var(--font-elegy)' }}>
                  {en ? `${Math.max(1, totalNotesCount)} Silent Notes` : `${Math.max(1, totalNotesCount)} Catatan Hening`}
                </span>
              </div>
            </div>

            {!compactMobile && (
              <aside
                className="lg:col-span-4 rounded-xl border overflow-hidden"
                style={{
                  backgroundColor: isDark ? 'rgba(28, 25, 23, 0.88)' : '#FFFFFF',
                  borderColor: isDark ? 'rgba(168, 162, 158, 0.2)' : 'rgba(68, 64, 60, 0.16)',
                }}
              >
                <div
                  className="px-4 py-2.5 flex items-center justify-between text-stone-100 border-b"
                  style={{ backgroundColor: basaltStone, borderBottomColor: frangipaniGold }}
                >
                  <span className="text-xs font-semibold uppercase tracking-[0.14em]" style={{ fontFamily: 'var(--font-elegy)' }}>
                    {en ? 'Silent Reflections' : 'Hening Semesta'}
                  </span>
                  <span className="text-[11px]" style={{ color: '#FDE68A' }}>
                    ❀
                  </span>
                </div>

                <div className="p-4 space-y-3">
                  {nyepiNotes.map((item, idx) => (
                    <button
                      key={`${item.title}-${idx}`}
                      type="button"
                      disabled={!item.slug || !onOpenNote}
                      onClick={() => item.slug && onOpenNote?.(item.slug)}
                      className={`w-full text-left flex items-start gap-2.5 pb-2.5 border-b last:border-b-0 last:pb-0 transition-opacity ${
                        isDark ? 'border-stone-800' : 'border-stone-200/80'
                      } ${item.slug && onOpenNote ? 'hover:opacity-80 cursor-pointer' : 'cursor-default'}`}
                    >
                      <span className="text-xs font-semibold pt-0.5 shrink-0" style={{ color: frangipaniGold }}>
                        0{idx + 1}.
                      </span>
                      <div className="min-w-0">
                        <p className={`text-sm leading-snug line-clamp-2 ${baseTextPrimary}`} style={{ fontFamily: 'var(--font-elegy)' }}>
                          {item.title}
                        </p>
                        {item.tag && <span className={`mt-1 inline-block text-[10px] font-mono ${baseMuted}`}>#{item.tag}</span>}
                      </div>
                    </button>
                  ))}

                  {topTags.length > 0 && (
                    <div className={`pt-2.5 border-t ${isDark ? 'border-stone-800' : 'border-stone-200/80'}`}>
                      <div className="flex flex-wrap gap-1.5">
                        {topTags.slice(0, 3).map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => onSelectTag?.(tag)}
                            className={`px-2 py-0.5 rounded-xs border text-[11px] font-medium transition-colors ${
                              selectedTag === tag
                                ? 'text-white border-transparent'
                                : isDark
                                ? 'border-stone-700 bg-stone-900 text-stone-300'
                                : 'border-stone-200 bg-stone-50 text-stone-700'
                            }`}
                            style={{
                              fontFamily: 'var(--font-elegy)',
                              ...(selectedTag === tag ? { backgroundColor: basaltStone } : {}),
                            }}
                          >
                            #{tag}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </aside>
            )}
          </div>
        </div>
      </section>
    );
  }

  // 25. Waisak (Sacred Lotus & Saffron Gold #D97706, 5-Band Buddhist Ribbon, Philosopher & Alice)
  if (heroStyle === 'waisak') {
    const saffronAmber = hp.isManualOverride ? hp.primary : '#B45309';
    const lotusGold = '#EAB308';
    const waisakNotes =
      recentNoteTitles.length > 0
        ? recentNoteTitles.slice(0, 2)
        : [
            {
              title: en ? 'Compassion, Mindfulness & Dharma Notes' : 'Cinta Kasih, Kesadaran & Lembar Dharma',
              slug: '',
              tag: 'waisak',
            },
            {
              title: en ? 'Quiet Wisdom & Everyday Peace' : 'Kebijaksanaan & Kedamaian Batin',
              slug: '',
              tag: 'dharma',
            },
          ];

    return (
      <section
        className={`relative overflow-hidden rounded-2xl border-2 transition-colors ${
          compactMobile ? 'mb-6' : 'mb-10'
        }`}
        style={{
          backgroundColor: isDark ? '#141008' : '#FDFBF4',
          borderColor: isDark ? 'rgba(234, 179, 8, 0.34)' : 'rgba(180, 83, 9, 0.24)',
          backgroundImage: isDark
            ? 'radial-gradient(circle at 86% 16%, rgba(217, 119, 6, 0.16) 0%, transparent 55%)'
            : 'radial-gradient(circle at 86% 16%, rgba(234, 179, 8, 0.14) 0%, transparent 55%)',
        }}
      >
        {/* 5-Band Buddhist Flag Hairline */}
        <div className="grid grid-cols-5 h-2 w-full">
          <div style={{ backgroundColor: '#1D4ED8' }} />
          <div style={{ backgroundColor: '#EAB308' }} />
          <div style={{ backgroundColor: '#DC2626' }} />
          <div className="bg-white" />
          <div style={{ backgroundColor: '#EA580C' }} />
        </div>

        <div className={compactMobile ? 'p-5' : 'p-6 sm:p-10 lg:p-11'}>
          <div
            className={`grid ${
              compactMobile ? 'grid-cols-1 gap-5' : 'grid-cols-1 lg:grid-cols-12 gap-8 items-center'
            }`}
          >
            <div className={compactMobile ? '' : 'lg:col-span-8'}>
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <div
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full border"
                  style={{
                    backgroundColor: isDark ? 'rgba(180, 83, 9, 0.24)' : '#FFFFFF',
                    borderColor: isDark ? 'rgba(234, 179, 8, 0.35)' : 'rgba(180, 83, 9, 0.25)',
                  }}
                >
                  {/* Blooming Lotus SVG */}
                  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" aria-hidden="true">
                    <path d="M12 4C14.5 7.5 14.5 13 12 16.5C9.5 13 9.5 7.5 12 4Z" fill={saffronAmber} />
                    <path d="M6.5 8.5C9.5 10 11 13.5 11.5 16.5C8 15.5 6 12.5 6.5 8.5Z" fill={lotusGold} opacity="0.85" />
                    <path d="M17.5 8.5C14.5 10 13 13.5 12.5 16.5C16 15.5 18 12.5 17.5 8.5Z" fill={lotusGold} opacity="0.85" />
                    <path d="M4 17.5H20" stroke={saffronAmber} strokeWidth="1.4" strokeLinecap="round" />
                  </svg>
                  <span
                    className="text-xs font-bold tracking-wider"
                    style={{ fontFamily: 'var(--font-philosopher)', color: isDark ? '#FDE68A' : saffronAmber }}
                  >
                    {cleanAuthor}
                  </span>
                </div>

                {showKicker && cleanKicker && (
                  <span className={`text-xs ${baseMuted}`} style={{ fontFamily: 'var(--font-yuletide)' }}>
                    ☸ {cleanKicker}
                  </span>
                )}
              </div>

              <HeroHeadingTag
                targetSlug={heroTitleTargetSlug}
                targetTitle={heroTitleTargetNoteTitle}
                baseUrl={baseUrl}
                onOpenNote={onOpenNote}
                en={en}
                style={{ fontFamily: resolvedFont }}
                className={`${
                  compactMobile ? 'text-[1.8rem]' : 'text-3xl sm:text-5xl lg:text-[3.3rem]'
                } font-bold tracking-[-0.01em] leading-[1.12] text-balance ${baseTextPrimary}`}
              >
                <span>{parts.before}</span>
                {parts.keyword && (
                  <span
                    className="inline-block px-3.5 py-0.5 mx-1 rounded-md text-white border-b-2 align-baseline"
                    style={{ backgroundColor: saffronAmber, borderBottomColor: lotusGold }}
                  >
                    {parts.keyword}
                  </span>
                )}
                <span>{parts.after}</span>
              </HeroHeadingTag>

              {cleanDesc && (
                <p
                  style={{ fontFamily: 'var(--font-yuletide)' }}
                  className={`mt-4 ${
                    compactMobile ? 'text-sm' : 'text-base sm:text-[1.08rem]'
                  } leading-relaxed max-w-2xl ${baseTextSecondary}`}
                >
                  {cleanDesc}
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {onScrollToFeed && (
                  <button
                    type="button"
                    onClick={triggerFeedScroll}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-[0.14em] text-white border transition-transform hover:-translate-y-0.5"
                    style={{
                      fontFamily: 'var(--font-philosopher)',
                      backgroundColor: saffronAmber,
                      borderColor: lotusGold,
                    }}
                  >
                    <span>{en ? 'Read Dharma Notes' : 'Baca Lembar Dharma'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full border text-xs font-semibold ${baseBorder} ${baseMuted}`}
                  style={{ fontFamily: 'var(--font-yuletide)' }}
                >
                  <span style={{ color: saffronAmber }}>☸</span>
                  <span>
                    {en ? `${Math.max(1, totalNotesCount)} Notes` : `${Math.max(1, totalNotesCount)} Catatan`}
                  </span>
                </span>
              </div>
            </div>

            {!compactMobile && (
              <aside
                className="lg:col-span-4 rounded-xl border overflow-hidden shadow-xs"
                style={{
                  backgroundColor: isDark ? 'rgba(26, 20, 10, 0.92)' : '#FFFFFF',
                  borderColor: isDark ? 'rgba(234, 179, 8, 0.28)' : 'rgba(180, 83, 9, 0.2)',
                }}
              >
                <div
                  className="px-4 py-2.5 flex items-center justify-between text-white border-b-2"
                  style={{ backgroundColor: saffronAmber, borderBottomColor: lotusGold }}
                >
                  <span className="text-xs font-bold tracking-wider" style={{ fontFamily: 'var(--font-philosopher)' }}>
                    {en ? 'Dharma Reflections' : 'Lembar Dharma'}
                  </span>
                  <span
                    className="px-1.5 py-0.5 rounded-xs text-[10px] font-bold text-slate-950"
                    style={{ backgroundColor: lotusGold, fontFamily: 'var(--font-philosopher)' }}
                  >
                    VESAK
                  </span>
                </div>

                <div className="p-4 space-y-3">
                  {waisakNotes.map((item, idx) => (
                    <button
                      key={`${item.title}-${idx}`}
                      type="button"
                      disabled={!item.slug || !onOpenNote}
                      onClick={() => item.slug && onOpenNote?.(item.slug)}
                      className={`w-full text-left flex items-start gap-2.5 pb-2.5 border-b last:border-b-0 last:pb-0 transition-opacity ${
                        isDark ? 'border-amber-950/60' : 'border-stone-200/80'
                      } ${item.slug && onOpenNote ? 'hover:opacity-80 cursor-pointer' : 'cursor-default'}`}
                    >
                      <span className="text-xs font-bold pt-0.5 shrink-0" style={{ color: isDark ? lotusGold : saffronAmber }}>
                        ☸ 0{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className={`text-sm font-semibold leading-snug line-clamp-2 ${baseTextPrimary}`} style={{ fontFamily: 'var(--font-yuletide)' }}>
                          {item.title}
                        </p>
                        {item.tag && <span className={`mt-1 inline-block text-[10px] font-mono ${baseMuted}`}>#{item.tag}</span>}
                      </div>
                    </button>
                  ))}

                  {topTags.length > 0 && (
                    <div className={`pt-2.5 border-t ${isDark ? 'border-amber-950/60' : 'border-stone-200/80'}`}>
                      <div className="flex flex-wrap gap-1.5">
                        {topTags.slice(0, 3).map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => onSelectTag?.(tag)}
                            className={`px-2 py-0.5 rounded-xs border text-[11px] font-medium transition-colors ${
                              selectedTag === tag
                                ? 'text-white border-transparent'
                                : isDark
                                ? 'border-amber-900/50 bg-stone-900 text-amber-100'
                                : 'border-stone-200 bg-stone-50 text-stone-700'
                            }`}
                            style={{
                              fontFamily: 'var(--font-yuletide)',
                              ...(selectedTag === tag ? { backgroundColor: saffronAmber } : {}),
                            }}
                          >
                            #{tag}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </aside>
            )}
          </div>
        </div>
      </section>
    );
  }

  // 26. Hari Ibu (Dusty Rose #B83256, Botanical Sage #4B7F52 & Gold, Cormorant Garamond & Great Vibes)
  if (heroStyle === 'hari-ibu') {
    const dustyRose = hp.isManualOverride ? hp.primary : '#B83256';
    const botanicalSage = '#4B7F52';
    const warmGold = '#C89B54';
    const motherNotes =
      recentNoteTitles.length > 0
        ? recentNoteTitles.slice(0, 2)
        : [
            {
              title: en ? 'Letters of Gratitude & Warmth' : 'Untaian Terima Kasih & Kasih Ibu',
              slug: '',
              tag: en ? 'mothers-day' : 'hari-ibu',
            },
            {
              title: en ? 'Stories of Strength & Kindness' : 'Kisah Ketulusan & Doa Sepanjang Masa',
              slug: '',
              tag: en ? 'family' : 'keluarga',
            },
          ];

    return (
      <section
        className={`relative overflow-hidden rounded-2xl border-2 transition-colors ${
          compactMobile ? 'mb-6' : 'mb-10'
        }`}
        style={{
          backgroundColor: isDark ? '#160C11' : '#FDF8F9',
          borderColor: isDark ? 'rgba(200, 155, 84, 0.3)' : 'rgba(184, 50, 86, 0.22)',
          backgroundImage: isDark
            ? 'radial-gradient(circle at 86% 16%, rgba(184, 50, 86, 0.18) 0%, transparent 55%)'
            : 'radial-gradient(circle at 86% 16%, rgba(184, 50, 86, 0.08) 0%, transparent 55%)',
        }}
      >
        <div className="grid grid-cols-12 h-2.5 w-full">
          <div className="col-span-8" style={{ backgroundColor: dustyRose }} />
          <div className="col-span-4" style={{ backgroundColor: botanicalSage }} />
        </div>

        <div className={compactMobile ? 'p-5' : 'p-6 sm:p-10 lg:p-11'}>
          <div
            className={`grid ${
              compactMobile ? 'grid-cols-1 gap-5' : 'grid-cols-1 lg:grid-cols-12 gap-8 items-center'
            }`}
          >
            <div className={compactMobile ? '' : 'lg:col-span-8'}>
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <div
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full border"
                  style={{
                    backgroundColor: isDark ? 'rgba(184, 50, 86, 0.25)' : '#FFFFFF',
                    borderColor: isDark ? 'rgba(200, 155, 84, 0.35)' : 'rgba(184, 50, 86, 0.24)',
                  }}
                >
                  {/* Jasmine Blossom SVG */}
                  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" aria-hidden="true">
                    {[0, 60, 120, 180, 240, 300].map((deg) => (
                      <ellipse
                        key={deg}
                        cx="12"
                        cy="6.8"
                        rx="2"
                        ry="4"
                        transform={`rotate(${deg} 12 12)`}
                        fill={dustyRose}
                        fillOpacity="0.85"
                      />
                    ))}
                    <circle cx="12" cy="12" r="2.1" fill={warmGold} />
                  </svg>
                  <span
                    className="text-base font-normal leading-none"
                    style={{ fontFamily: 'var(--font-anniversary)', color: isDark ? '#FBCFE8' : dustyRose }}
                  >
                    {cleanAuthor}
                  </span>
                </div>

                {showKicker && cleanKicker && (
                  <span className={`text-xs italic ${baseMuted}`} style={{ fontFamily: 'var(--font-sacred)' }}>
                    — {cleanKicker}
                  </span>
                )}
              </div>

              <HeroHeadingTag
                targetSlug={heroTitleTargetSlug}
                targetTitle={heroTitleTargetNoteTitle}
                baseUrl={baseUrl}
                onOpenNote={onOpenNote}
                en={en}
                style={{ fontFamily: resolvedFont }}
                className={`${
                  compactMobile ? 'text-[1.85rem]' : 'text-3xl sm:text-5xl lg:text-[3.45rem]'
                } font-semibold tracking-[-0.015em] leading-[1.12] text-balance ${baseTextPrimary}`}
              >
                <span>{parts.before}</span>
                {parts.keyword && (
                  <span
                    className="inline-block px-3.5 py-0.5 mx-1 rounded-md text-white border-b-2 align-baseline italic"
                    style={{ backgroundColor: dustyRose, borderBottomColor: warmGold }}
                  >
                    {parts.keyword}
                  </span>
                )}
                <span>{parts.after}</span>
              </HeroHeadingTag>

              {cleanDesc && (
                <p
                  style={{ fontFamily: 'var(--font-sacred)' }}
                  className={`mt-4 ${
                    compactMobile ? 'text-base' : 'text-lg sm:text-[1.2rem]'
                  } leading-relaxed max-w-2xl ${baseTextSecondary}`}
                >
                  {cleanDesc}
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {onScrollToFeed && (
                  <button
                    type="button"
                    onClick={triggerFeedScroll}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-[0.14em] text-white border transition-transform hover:-translate-y-0.5"
                    style={{ backgroundColor: dustyRose, borderColor: warmGold }}
                  >
                    <span>{en ? 'Read Tributes' : 'Baca Catatan Kasih'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full border text-xs font-semibold ${baseBorder} ${baseMuted}`}
                  style={{ fontFamily: 'var(--font-sacred)' }}
                >
                  <span style={{ color: dustyRose }}>❀</span>
                  <span>
                    {en ? `${Math.max(1, totalNotesCount)} Notes` : `${Math.max(1, totalNotesCount)} Catatan`}
                  </span>
                </span>
              </div>
            </div>

            {!compactMobile && (
              <aside
                className="lg:col-span-4 rounded-xl border overflow-hidden shadow-xs"
                style={{
                  backgroundColor: isDark ? 'rgba(28, 15, 22, 0.92)' : '#FFFFFF',
                  borderColor: isDark ? 'rgba(200, 155, 84, 0.28)' : 'rgba(184, 50, 86, 0.2)',
                }}
              >
                <div
                  className="px-4 py-2.5 flex items-center justify-between text-white border-b-2"
                  style={{ backgroundColor: dustyRose, borderBottomColor: warmGold }}
                >
                  <span className="text-base leading-none" style={{ fontFamily: 'var(--font-anniversary)' }}>
                    {en ? "Mother's Day" : 'Catatan Kasih Ibu'}
                  </span>
                  <span
                    className="px-2 py-0.5 rounded-full text-[10px] font-bold text-white"
                    style={{ backgroundColor: botanicalSage }}
                  >
                    22·DES
                  </span>
                </div>

                <div className="p-4 space-y-3">
                  {motherNotes.map((item, idx) => (
                    <button
                      key={`${item.title}-${idx}`}
                      type="button"
                      disabled={!item.slug || !onOpenNote}
                      onClick={() => item.slug && onOpenNote?.(item.slug)}
                      className={`w-full text-left flex items-start gap-2.5 pb-2.5 border-b last:border-b-0 last:pb-0 transition-opacity ${
                        isDark ? 'border-rose-950/60' : 'border-rose-100'
                      } ${item.slug && onOpenNote ? 'hover:opacity-80 cursor-pointer' : 'cursor-default'}`}
                    >
                      <span className="text-xs font-bold pt-0.5 shrink-0" style={{ color: dustyRose }}>
                        ❀ 0{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className={`text-sm font-semibold leading-snug line-clamp-2 ${baseTextPrimary}`} style={{ fontFamily: 'var(--font-sacred)' }}>
                          {item.title}
                        </p>
                        {item.tag && <span className={`mt-1 inline-block text-[10px] font-mono ${baseMuted}`}>#{item.tag}</span>}
                      </div>
                    </button>
                  ))}

                  {topTags.length > 0 && (
                    <div className={`pt-2.5 border-t ${isDark ? 'border-rose-950/60' : 'border-rose-100'}`}>
                      <div className="flex flex-wrap gap-1.5">
                        {topTags.slice(0, 3).map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => onSelectTag?.(tag)}
                            className={`px-2.5 py-0.5 rounded-full border text-xs font-medium transition-colors ${
                              selectedTag === tag
                                ? 'text-white border-transparent'
                                : isDark
                                ? 'border-rose-900/50 bg-rose-950/40 text-rose-100'
                                : 'border-rose-200 bg-rose-50/70 text-rose-900'
                            }`}
                            style={{
                              fontFamily: 'var(--font-sacred)',
                              ...(selectedTag === tag ? { backgroundColor: dustyRose } : {}),
                            }}
                          >
                            #{tag}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </aside>
            )}
          </div>
        </div>
      </section>
    );
  }

  // 27. Hari Ayah (Heritage Navy #1E3A5F, Saddle Cognac #9A5B25 & Brass, Vollkorn & Lora)
  if (heroStyle === 'hari-ayah') {
    const heritageNavy = hp.isManualOverride ? hp.primary : '#1E3A5F';
    const saddleCognac = '#9A5B25';
    const brassGold = '#B48A3E';
    const fatherNotes =
      recentNoteTitles.length > 0
        ? recentNoteTitles.slice(0, 2)
        : [
            {
              title: en ? 'Lessons in Steadfastness & Craft' : 'Pelajaran Keteguhan & Teladan Ayah',
              slug: '',
              tag: en ? 'fathers-day' : 'hari-ayah',
            },
            {
              title: en ? 'Notes of Respect & Guidance' : 'Catatan Kebijaksanaan & Perjuangan',
              slug: '',
              tag: en ? 'legacy' : 'teladan',
            },
          ];

    return (
      <section
        className={`relative overflow-hidden rounded-2xl border-2 transition-colors ${
          compactMobile ? 'mb-6' : 'mb-10'
        }`}
        style={{
          backgroundColor: isDark ? '#0B111A' : '#F8F7F4',
          borderColor: isDark ? 'rgba(180, 138, 62, 0.32)' : 'rgba(30, 58, 95, 0.24)',
        }}
      >
        <div className="grid grid-cols-12 h-2.5 w-full">
          <div className="col-span-7" style={{ backgroundColor: heritageNavy }} />
          <div className="col-span-5" style={{ backgroundColor: saddleCognac }} />
        </div>

        <div className={compactMobile ? 'p-5' : 'p-6 sm:p-10 lg:p-11'}>
          <div
            className={`grid ${
              compactMobile ? 'grid-cols-1 gap-5' : 'grid-cols-1 lg:grid-cols-12 gap-8 items-center'
            }`}
          >
            <div className={compactMobile ? '' : 'lg:col-span-8'}>
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <div
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-sm border"
                  style={{
                    backgroundColor: heritageNavy,
                    borderColor: brassGold,
                  }}
                >
                  {/* Compass Rose SVG */}
                  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" aria-hidden="true">
                    <circle cx="12" cy="12" r="8.5" stroke={brassGold} strokeWidth="1.4" />
                    <path d="M12 5L14.2 12L12 19L9.8 12Z" fill="#FFFFFF" />
                    <circle cx="12" cy="12" r="1.5" fill={saddleCognac} />
                  </svg>
                  <span
                    className="text-xs font-bold uppercase tracking-[0.14em] text-white"
                    style={{ fontFamily: 'var(--font-vollkorn)' }}
                  >
                    {cleanAuthor}
                  </span>
                </div>

                {showKicker && cleanKicker && (
                  <span className={`text-xs font-medium ${baseMuted}`} style={{ fontFamily: 'var(--font-proklamasi)' }}>
                    — {cleanKicker}
                  </span>
                )}
              </div>

              <HeroHeadingTag
                targetSlug={heroTitleTargetSlug}
                targetTitle={heroTitleTargetNoteTitle}
                baseUrl={baseUrl}
                onOpenNote={onOpenNote}
                en={en}
                style={{ fontFamily: resolvedFont }}
                className={`${
                  compactMobile ? 'text-[1.75rem]' : 'text-3xl sm:text-5xl lg:text-[3.2rem]'
                } font-bold tracking-[-0.02em] leading-[1.12] text-balance ${baseTextPrimary}`}
              >
                <span>{parts.before}</span>
                {parts.keyword && (
                  <span
                    className="inline-block px-3.5 py-0.5 mx-1 rounded-sm text-white border-b-[3px] align-baseline"
                    style={{ backgroundColor: saddleCognac, borderBottomColor: heritageNavy }}
                  >
                    {parts.keyword}
                  </span>
                )}
                <span>{parts.after}</span>
              </HeroHeadingTag>

              {cleanDesc && (
                <p
                  style={{ fontFamily: 'var(--font-proklamasi)' }}
                  className={`mt-4 ${
                    compactMobile ? 'text-sm' : 'text-base sm:text-[1.06rem]'
                  } leading-relaxed max-w-2xl ${baseTextSecondary}`}
                >
                  {cleanDesc}
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {onScrollToFeed && (
                  <button
                    type="button"
                    onClick={triggerFeedScroll}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm text-xs font-bold uppercase tracking-[0.14em] text-white border-b-[3px] transition-transform hover:-translate-y-0.5"
                    style={{
                      fontFamily: 'var(--font-vollkorn)',
                      backgroundColor: heritageNavy,
                      borderBottomColor: saddleCognac,
                    }}
                  >
                    <span>{en ? 'Read Legacy Notes' : 'Baca Catatan Teladan'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                <span className={`text-xs font-semibold ${baseMuted}`} style={{ fontFamily: 'var(--font-vollkorn)' }}>
                  {en ? `${Math.max(1, totalNotesCount)} Entries` : `${Math.max(1, totalNotesCount)} Catatan`}
                </span>
              </div>
            </div>

            {!compactMobile && (
              <aside
                className="lg:col-span-4 rounded-xl border overflow-hidden shadow-xs"
                style={{
                  backgroundColor: isDark ? 'rgba(15, 23, 36, 0.92)' : '#FFFFFF',
                  borderColor: isDark ? 'rgba(180, 138, 62, 0.25)' : 'rgba(30, 58, 95, 0.2)',
                }}
              >
                <div
                  className="px-4 py-2.5 flex items-center justify-between text-white border-b-2"
                  style={{ backgroundColor: heritageNavy, borderBottomColor: saddleCognac }}
                >
                  <span className="text-xs font-bold tracking-wider" style={{ fontFamily: 'var(--font-vollkorn)' }}>
                    {en ? 'Legacy Notes' : 'Catatan Teladan'}
                  </span>
                  <span
                    className="px-1.5 py-0.5 rounded-xs text-[10px] font-bold text-white"
                    style={{ backgroundColor: saddleCognac }}
                  >
                    12·NOV
                  </span>
                </div>

                <div className="p-4 space-y-3">
                  {fatherNotes.map((item, idx) => (
                    <button
                      key={`${item.title}-${idx}`}
                      type="button"
                      disabled={!item.slug || !onOpenNote}
                      onClick={() => item.slug && onOpenNote?.(item.slug)}
                      className={`w-full text-left flex items-start gap-2.5 pb-2.5 border-b last:border-b-0 last:pb-0 transition-opacity ${
                        isDark ? 'border-slate-800' : 'border-stone-200/80'
                      } ${item.slug && onOpenNote ? 'hover:opacity-80 cursor-pointer' : 'cursor-default'}`}
                    >
                      <span className="text-xs font-bold pt-0.5 shrink-0" style={{ color: isDark ? brassGold : saddleCognac }}>
                        0{idx + 1}.
                      </span>
                      <div className="min-w-0">
                        <p className={`text-xs font-bold leading-snug line-clamp-2 ${baseTextPrimary}`} style={{ fontFamily: 'var(--font-vollkorn)' }}>
                          {item.title}
                        </p>
                        {item.tag && <span className={`mt-1 inline-block text-[10px] font-mono ${baseMuted}`}>#{item.tag}</span>}
                      </div>
                    </button>
                  ))}

                  {topTags.length > 0 && (
                    <div className={`pt-2.5 border-t ${isDark ? 'border-slate-800' : 'border-stone-200/80'}`}>
                      <div className="flex flex-wrap gap-1.5">
                        {topTags.slice(0, 3).map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => onSelectTag?.(tag)}
                            className={`px-2 py-0.5 rounded-xs border text-[11px] font-medium transition-colors ${
                              selectedTag === tag
                                ? 'text-white border-transparent'
                                : isDark
                                ? 'border-slate-700 bg-slate-900 text-slate-300'
                                : 'border-stone-200 bg-stone-50 text-stone-700'
                            }`}
                            style={{
                              fontFamily: 'var(--font-vollkorn)',
                              ...(selectedTag === tag ? { backgroundColor: heritageNavy } : {}),
                            }}
                          >
                            #{tag}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </aside>
            )}
          </div>
        </div>
      </section>
    );
  }

  // 28. Tahun Baru (Midnight Gala Obsidian & Champagne Gold #EAB308, Starburst SVG, Abril Fatface & Outfit)
  if (heroStyle === 'tahun-baru') {
    const galaGold = '#EAB308';
    const galaInk = hp.isManualOverride ? hp.primary : '#0F172A';
    const newYearNotes =
      recentNoteTitles.length > 0
        ? recentNoteTitles.slice(0, 2)
        : [
            {
              title: en ? 'New Year Resolutions & Blueprints' : 'Resolusi, Rencana & Bab Baru',
              slug: '',
              tag: en ? 'new-year' : 'tahun-baru',
            },
            {
              title: en ? 'Annual Review & Next Milestones' : 'Kilas Balik & Target Mendatang',
              slug: '',
              tag: en ? 'roadmap' : 'rencana',
            },
          ];

    return (
      <section
        className={`relative overflow-hidden rounded-2xl border-2 transition-colors ${
          compactMobile ? 'mb-6' : 'mb-10'
        }`}
        style={{
          backgroundColor: isDark ? '#070A12' : '#FCFBF7',
          borderColor: isDark ? 'rgba(234, 179, 8, 0.42)' : 'rgba(15, 23, 42, 0.25)',
          backgroundImage: isDark
            ? 'radial-gradient(circle at 86% 14%, rgba(234, 179, 8, 0.16) 0%, transparent 50%)'
            : 'radial-gradient(circle at 86% 14%, rgba(234, 179, 8, 0.18) 0%, transparent 50%)',
        }}
      >
        <div className="h-2.5 w-full" style={{ backgroundColor: galaGold }} />

        {/* Fireworks Starburst SVG */}
        <svg
          viewBox="0 0 80 80"
          className="absolute right-5 top-5 w-16 h-16 pointer-events-none opacity-20"
          fill="none"
          aria-hidden="true"
        >
          {[0, 30, 60, 90, 120, 150].map((deg) => (
            <line
              key={deg}
              x1="40"
              y1="10"
              x2="40"
              y2="70"
              transform={`rotate(${deg} 40 40)`}
              stroke={galaGold}
              strokeWidth="1.5"
              strokeDasharray="10 10"
            />
          ))}
          <circle cx="40" cy="40" r="4" fill={galaGold} />
        </svg>

        <div className={compactMobile ? 'p-5' : 'p-6 sm:p-10 lg:p-11'}>
          <div
            className={`grid ${
              compactMobile ? 'grid-cols-1 gap-5' : 'grid-cols-1 lg:grid-cols-12 gap-8 items-center'
            }`}
          >
            <div className={compactMobile ? '' : 'lg:col-span-8'}>
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <span
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-sm text-xs font-bold uppercase tracking-[0.16em] text-slate-950"
                  style={{ backgroundColor: galaGold, fontFamily: 'var(--font-outfit)' }}
                >
                  <span>✦</span>
                  <span>{cleanAuthor}</span>
                </span>

                {showKicker && cleanKicker && (
                  <span className={`text-xs font-semibold ${baseMuted}`} style={{ fontFamily: 'var(--font-outfit)' }}>
                    {cleanKicker}
                  </span>
                )}
              </div>

              <HeroHeadingTag
                targetSlug={heroTitleTargetSlug}
                targetTitle={heroTitleTargetNoteTitle}
                baseUrl={baseUrl}
                onOpenNote={onOpenNote}
                en={en}
                style={{ fontFamily: resolvedFont }}
                className={`${
                  compactMobile ? 'text-[1.85rem]' : 'text-3xl sm:text-5xl lg:text-[3.4rem]'
                } font-normal tracking-[-0.01em] leading-[1.1] text-balance ${baseTextPrimary}`}
              >
                <span>{parts.before}</span>
                {parts.keyword && (
                  <span
                    className="inline-block px-3.5 py-0.5 mx-1 rounded-sm text-slate-950 align-baseline"
                    style={{ backgroundColor: galaGold }}
                  >
                    {parts.keyword}
                  </span>
                )}
                <span>{parts.after}</span>
              </HeroHeadingTag>

              {cleanDesc && (
                <p
                  style={{ fontFamily: 'var(--font-outfit)' }}
                  className={`mt-4 ${
                    compactMobile ? 'text-sm' : 'text-base sm:text-[1.06rem]'
                  } leading-relaxed max-w-2xl ${baseTextSecondary}`}
                >
                  {cleanDesc}
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {onScrollToFeed && (
                  <button
                    type="button"
                    onClick={triggerFeedScroll}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm text-xs font-bold uppercase tracking-[0.14em] text-white border transition-transform hover:-translate-y-0.5"
                    style={{
                      fontFamily: 'var(--font-outfit)',
                      backgroundColor: galaInk,
                      borderColor: galaGold,
                    }}
                  >
                    <span>{en ? 'Explore New Chapter' : 'Buka Bab Baru'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                <span className={`text-xs font-semibold ${baseMuted}`} style={{ fontFamily: 'var(--font-outfit)' }}>
                  ✦ {en ? `${Math.max(1, totalNotesCount)} Notes` : `${Math.max(1, totalNotesCount)} Catatan`}
                </span>
              </div>
            </div>

            {!compactMobile && (
              <aside
                className="lg:col-span-4 rounded-xl border overflow-hidden shadow-xs"
                style={{
                  backgroundColor: isDark ? 'rgba(13, 18, 30, 0.94)' : '#FFFFFF',
                  borderColor: isDark ? 'rgba(234, 179, 8, 0.35)' : 'rgba(15, 23, 42, 0.2)',
                }}
              >
                <div
                  className="px-4 py-2.5 flex items-center justify-between text-white border-b-2"
                  style={{ backgroundColor: galaInk, borderBottomColor: galaGold }}
                >
                  <span className="text-xs font-bold uppercase tracking-[0.14em]" style={{ fontFamily: 'var(--font-outfit)' }}>
                    {en ? 'New Chapter' : 'Bab Baru'}
                  </span>
                  <span
                    className="px-1.5 py-0.5 rounded-xs text-[10px] font-extrabold text-slate-950"
                    style={{ backgroundColor: galaGold, fontFamily: 'var(--font-outfit)' }}
                  >
                    JAN · 01
                  </span>
                </div>

                <div className="p-4 space-y-3">
                  {newYearNotes.map((item, idx) => (
                    <button
                      key={`${item.title}-${idx}`}
                      type="button"
                      disabled={!item.slug || !onOpenNote}
                      onClick={() => item.slug && onOpenNote?.(item.slug)}
                      className={`w-full text-left flex items-start gap-2.5 pb-2.5 border-b last:border-b-0 last:pb-0 transition-opacity ${
                        isDark ? 'border-slate-800' : 'border-slate-200/80'
                      } ${item.slug && onOpenNote ? 'hover:opacity-80 cursor-pointer' : 'cursor-default'}`}
                    >
                      <span className="text-xs font-bold pt-0.5 shrink-0" style={{ color: galaGold }}>
                        ✦ 0{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className={`text-xs font-semibold leading-snug line-clamp-2 ${baseTextPrimary}`} style={{ fontFamily: 'var(--font-outfit)' }}>
                          {item.title}
                        </p>
                        {item.tag && <span className={`mt-1 inline-block text-[10px] font-mono ${baseMuted}`}>#{item.tag}</span>}
                      </div>
                    </button>
                  ))}

                  {topTags.length > 0 && (
                    <div className={`pt-2.5 border-t ${isDark ? 'border-slate-800' : 'border-slate-200/80'}`}>
                      <div className="flex flex-wrap gap-1.5">
                        {topTags.slice(0, 3).map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => onSelectTag?.(tag)}
                            className={`px-2 py-0.5 rounded-xs border text-[10px] font-mono font-semibold transition-colors ${
                              selectedTag === tag
                                ? 'text-slate-950 border-transparent'
                                : isDark
                                ? 'border-slate-700 bg-slate-900 text-slate-300'
                                : 'border-slate-200 bg-slate-50 text-slate-700'
                            }`}
                            style={selectedTag === tag ? { backgroundColor: galaGold } : undefined}
                          >
                            #{tag}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </aside>
            )}
          </div>
        </div>
      </section>
    );
  }

  // 29. Ulang Tahun (Festive Coral #E11D48, Sunny Marigold #F59E0B, Cobalt #0284C7, Fredoka)
  if (heroStyle === 'ulang-tahun') {
    const partyCoral = hp.isManualOverride ? hp.primary : '#E11D48';
    const sunnyGold = '#F59E0B';
    const partyBlue = '#0284C7';
    const birthdayNotes =
      recentNoteTitles.length > 0
        ? recentNoteTitles.slice(0, 2)
        : [
            {
              title: en ? 'Birthday Reflections & Wishes' : 'Ucapan Syukur & Harapan Ulang Tahun',
              slug: '',
              tag: en ? 'birthday' : 'ulang-tahun',
            },
            {
              title: en ? 'Milestones & Favorite Moments' : 'Momen Berkesan & Cerita Pilihan',
              slug: '',
              tag: en ? 'milestone' : 'cerita',
            },
          ];

    return (
      <section
        className={`relative overflow-hidden rounded-2xl border-2 transition-colors ${
          compactMobile ? 'mb-6' : 'mb-10'
        }`}
        style={{
          backgroundColor: isDark ? '#140F1A' : '#FFFDF7',
          borderColor: isDark ? 'rgba(245, 158, 11, 0.35)' : 'rgba(225, 29, 72, 0.25)',
        }}
      >
        {/* Festive Bunting Top Stripe */}
        <div className="grid grid-cols-6 h-2.5 w-full">
          <div style={{ backgroundColor: partyCoral }} />
          <div style={{ backgroundColor: sunnyGold }} />
          <div style={{ backgroundColor: partyBlue }} />
          <div style={{ backgroundColor: partyCoral }} />
          <div style={{ backgroundColor: sunnyGold }} />
          <div style={{ backgroundColor: partyBlue }} />
        </div>

        <div className={compactMobile ? 'p-5' : 'p-6 sm:p-10 lg:p-11'}>
          <div
            className={`grid ${
              compactMobile ? 'grid-cols-1 gap-5' : 'grid-cols-1 lg:grid-cols-12 gap-8 items-center'
            }`}
          >
            <div className={compactMobile ? '' : 'lg:col-span-8'}>
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <div
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full border"
                  style={{
                    backgroundColor: isDark ? 'rgba(225, 29, 72, 0.2)' : '#FFFFFF',
                    borderColor: isDark ? 'rgba(245, 158, 11, 0.35)' : 'rgba(225, 29, 72, 0.24)',
                  }}
                >
                  {/* Birthday Candle SVG */}
                  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" aria-hidden="true">
                    <path d="M12 3C13.3 4.8 13.5 6.4 12 7.5C10.5 6.4 10.7 4.8 12 3Z" fill={sunnyGold} />
                    <rect x="9.5" y="9" width="5" height="11" rx="1.5" fill={partyCoral} />
                    <path d="M6 20H18" stroke={partyBlue} strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                  <span
                    className="text-xs font-bold tracking-wide"
                    style={{ fontFamily: 'var(--font-fredoka)', color: isDark ? '#FDE68A' : partyCoral }}
                  >
                    {cleanAuthor}
                  </span>
                </div>

                {showKicker && cleanKicker && (
                  <span className={`text-xs font-semibold ${baseMuted}`} style={{ fontFamily: 'var(--font-display)' }}>
                    {cleanKicker}
                  </span>
                )}
              </div>

              <HeroHeadingTag
                targetSlug={heroTitleTargetSlug}
                targetTitle={heroTitleTargetNoteTitle}
                baseUrl={baseUrl}
                onOpenNote={onOpenNote}
                en={en}
                style={{ fontFamily: resolvedFont }}
                className={`${
                  compactMobile ? 'text-[1.85rem]' : 'text-3xl sm:text-5xl lg:text-[3.35rem]'
                } font-bold tracking-[-0.015em] leading-[1.12] text-balance ${baseTextPrimary}`}
              >
                <span>{parts.before}</span>
                {parts.keyword && (
                  <span
                    className="inline-block px-3.5 py-0.5 mx-1 rounded-xl text-white border-b-[3px] align-baseline"
                    style={{ backgroundColor: partyCoral, borderBottomColor: sunnyGold }}
                  >
                    {parts.keyword}
                  </span>
                )}
                <span>{parts.after}</span>
              </HeroHeadingTag>

              {cleanDesc && (
                <p
                  className={`mt-4 ${
                    compactMobile ? 'text-sm' : 'text-base sm:text-[1.06rem]'
                  } leading-relaxed max-w-2xl ${baseTextSecondary}`}
                >
                  {cleanDesc}
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {onScrollToFeed && (
                  <button
                    type="button"
                    onClick={triggerFeedScroll}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-[0.12em] text-white transition-transform hover:-translate-y-0.5"
                    style={{ fontFamily: 'var(--font-fredoka)', backgroundColor: partyBlue }}
                  >
                    <span>{en ? 'Read Birthday Notes' : 'Baca Catatan Spesial'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                <span className={`text-xs font-semibold ${baseMuted}`} style={{ fontFamily: 'var(--font-fredoka)' }}>
                  {en ? `${Math.max(1, totalNotesCount)} Moments` : `${Math.max(1, totalNotesCount)} Momen`}
                </span>
              </div>
            </div>

            {!compactMobile && (
              <aside
                className="lg:col-span-4 rounded-xl border overflow-hidden shadow-xs"
                style={{
                  backgroundColor: isDark ? 'rgba(26, 20, 34, 0.92)' : '#FFFFFF',
                  borderColor: isDark ? 'rgba(245, 158, 11, 0.3)' : 'rgba(225, 29, 72, 0.2)',
                }}
              >
                <div
                  className="px-4 py-2.5 flex items-center justify-between text-white border-b-2"
                  style={{ backgroundColor: partyCoral, borderBottomColor: sunnyGold }}
                >
                  <span className="text-xs font-bold tracking-wider" style={{ fontFamily: 'var(--font-fredoka)' }}>
                    {en ? 'Celebration Notes' : 'Momen Spesial'}
                  </span>
                  <span
                    className="px-2 py-0.5 rounded-full text-[10px] font-bold text-slate-950"
                    style={{ backgroundColor: sunnyGold }}
                  >
                    HBD
                  </span>
                </div>

                <div className="p-4 space-y-3">
                  {birthdayNotes.map((item, idx) => (
                    <button
                      key={`${item.title}-${idx}`}
                      type="button"
                      disabled={!item.slug || !onOpenNote}
                      onClick={() => item.slug && onOpenNote?.(item.slug)}
                      className={`w-full text-left flex items-start gap-2.5 pb-2.5 border-b last:border-b-0 last:pb-0 transition-opacity ${
                        isDark ? 'border-slate-800' : 'border-rose-100'
                      } ${item.slug && onOpenNote ? 'hover:opacity-80 cursor-pointer' : 'cursor-default'}`}
                    >
                      <span className="text-xs font-bold pt-0.5 shrink-0" style={{ color: sunnyGold }}>
                        ★ 0{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className={`text-xs font-bold leading-snug line-clamp-2 ${baseTextPrimary}`}>
                          {item.title}
                        </p>
                        {item.tag && <span className={`mt-1 inline-block text-[10px] font-mono ${baseMuted}`}>#{item.tag}</span>}
                      </div>
                    </button>
                  ))}

                  {topTags.length > 0 && (
                    <div className={`pt-2.5 border-t ${isDark ? 'border-slate-800' : 'border-rose-100'}`}>
                      <div className="flex flex-wrap gap-1.5">
                        {topTags.slice(0, 3).map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => onSelectTag?.(tag)}
                            className={`px-2.5 py-0.5 rounded-full border text-[11px] font-semibold transition-colors ${
                              selectedTag === tag
                                ? 'text-white border-transparent'
                                : isDark
                                ? 'border-slate-700 bg-slate-900 text-slate-200'
                                : 'border-rose-200 bg-rose-50/70 text-rose-900'
                            }`}
                            style={selectedTag === tag ? { backgroundColor: partyBlue } : undefined}
                          >
                            #{tag}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </aside>
            )}
          </div>
        </div>
      </section>
    );
  }

  // 30. Anniversary (Deep Burgundy Plum #6D1D3A, Antique Gold #C59B27, Twin Rings Crest, Cormorant Garamond & Great Vibes)
  if (heroStyle === 'anniversary') {
    const plumWine = hp.isManualOverride ? hp.primary : '#6D1D3A';
    const antiqueGold = '#C59B27';
    const anniNotes =
      recentNoteTitles.length > 0
        ? recentNoteTitles.slice(0, 2)
        : [
            {
              title: en ? 'Milestones, Vows & Shared Journey' : 'Tonggak Perjalanan & Kenangan Bersama',
              slug: '',
              tag: 'anniversary',
            },
            {
              title: en ? 'Years of Grace & Devotion' : 'Catatan Kesetiaan & Syukur',
              slug: '',
              tag: en ? 'milestone' : 'kenangan',
            },
          ];

    return (
      <section
        className={`relative overflow-hidden rounded-2xl border-2 transition-colors ${
          compactMobile ? 'mb-6' : 'mb-10'
        }`}
        style={{
          backgroundColor: isDark ? '#120E10' : '#FBF8F1',
          borderColor: isDark ? 'rgba(197, 155, 39, 0.34)' : 'rgba(109, 29, 58, 0.24)',
        }}
      >
        <div className="w-full">
          <div className="h-2 w-full" style={{ backgroundColor: plumWine }} />
          <div className="h-[2px] w-full" style={{ backgroundColor: antiqueGold }} />
        </div>

        <div
          className={`${compactMobile ? 'p-4 m-2' : 'p-6 sm:p-8 lg:p-10 m-2.5 sm:m-3'} rounded-xl border`}
          style={{ borderColor: isDark ? 'rgba(197, 155, 39, 0.22)' : 'rgba(109, 29, 58, 0.16)' }}
        >
          <div
            className={`grid ${
              compactMobile ? 'grid-cols-1 gap-5' : 'grid-cols-1 lg:grid-cols-12 gap-8 items-center'
            }`}
          >
            <div className={compactMobile ? '' : 'lg:col-span-8'}>
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <div
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full border"
                  style={{
                    backgroundColor: isDark ? 'rgba(109, 29, 58, 0.28)' : '#FFFFFF',
                    borderColor: antiqueGold,
                  }}
                >
                  {/* Interlocked Twin Rings SVG */}
                  <svg viewBox="0 0 28 20" className="w-5 h-3.5 shrink-0" fill="none" aria-hidden="true">
                    <circle cx="10.5" cy="10" r="5.5" stroke={antiqueGold} strokeWidth="1.8" />
                    <circle cx="17.5" cy="10" r="5.5" stroke={isDark ? '#FBCFE8' : plumWine} strokeWidth="1.8" />
                  </svg>
                  <span
                    className="text-base leading-none"
                    style={{ fontFamily: 'var(--font-anniversary)', color: isDark ? '#FDE68A' : plumWine }}
                  >
                    {cleanAuthor}
                  </span>
                </div>

                {showKicker && cleanKicker && (
                  <span className={`text-xs italic ${baseMuted}`} style={{ fontFamily: 'var(--font-sacred)' }}>
                    ✦ {cleanKicker}
                  </span>
                )}
              </div>

              <HeroHeadingTag
                targetSlug={heroTitleTargetSlug}
                targetTitle={heroTitleTargetNoteTitle}
                baseUrl={baseUrl}
                onOpenNote={onOpenNote}
                en={en}
                style={{ fontFamily: resolvedFont }}
                className={`${
                  compactMobile ? 'text-[1.85rem]' : 'text-3xl sm:text-5xl lg:text-[3.45rem]'
                } font-semibold tracking-[-0.015em] leading-[1.12] text-balance ${baseTextPrimary}`}
              >
                <span>{parts.before}</span>
                {parts.keyword && (
                  <span
                    className="inline-block px-3.5 py-0.5 mx-1 rounded-md text-white border-b-2 align-baseline italic"
                    style={{ backgroundColor: plumWine, borderBottomColor: antiqueGold }}
                  >
                    {parts.keyword}
                  </span>
                )}
                <span>{parts.after}</span>
              </HeroHeadingTag>

              {cleanDesc && (
                <p
                  style={{ fontFamily: 'var(--font-sacred)' }}
                  className={`mt-4 ${
                    compactMobile ? 'text-base' : 'text-lg sm:text-[1.2rem]'
                  } leading-relaxed max-w-2xl ${baseTextSecondary}`}
                >
                  {cleanDesc}
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {onScrollToFeed && (
                  <button
                    type="button"
                    onClick={triggerFeedScroll}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-[0.14em] text-white border transition-transform hover:-translate-y-0.5"
                    style={{ backgroundColor: plumWine, borderColor: antiqueGold }}
                  >
                    <span>{en ? 'Read Milestone Notes' : 'Baca Lembar Perjalanan'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                <span className={`text-xs font-semibold ${baseMuted}`} style={{ fontFamily: 'var(--font-sacred)' }}>
                  ✦ {en ? `${Math.max(1, totalNotesCount)} Chapters` : `${Math.max(1, totalNotesCount)} Catatan`}
                </span>
              </div>
            </div>

            {!compactMobile && (
              <aside
                className="lg:col-span-4 rounded-xl border overflow-hidden shadow-xs"
                style={{
                  backgroundColor: isDark ? 'rgba(26, 16, 22, 0.92)' : '#FFFFFF',
                  borderColor: isDark ? 'rgba(197, 155, 39, 0.28)' : 'rgba(109, 29, 58, 0.2)',
                }}
              >
                <div
                  className="px-4 py-2.5 flex items-center justify-between text-white border-b-2"
                  style={{ backgroundColor: plumWine, borderBottomColor: antiqueGold }}
                >
                  <span className="text-base leading-none" style={{ fontFamily: 'var(--font-anniversary)' }}>
                    {en ? 'Anniversary' : 'Lembar Perjalanan'}
                  </span>
                  <span
                    className="px-1.5 py-0.5 rounded-xs text-[10px] font-bold text-slate-950"
                    style={{ backgroundColor: antiqueGold }}
                  >
                    ★
                  </span>
                </div>

                <div className="p-4 space-y-3">
                  {anniNotes.map((item, idx) => (
                    <button
                      key={`${item.title}-${idx}`}
                      type="button"
                      disabled={!item.slug || !onOpenNote}
                      onClick={() => item.slug && onOpenNote?.(item.slug)}
                      className={`w-full text-left flex items-start gap-2.5 pb-2.5 border-b last:border-b-0 last:pb-0 transition-opacity ${
                        isDark ? 'border-rose-950/50' : 'border-stone-200/80'
                      } ${item.slug && onOpenNote ? 'hover:opacity-80 cursor-pointer' : 'cursor-default'}`}
                    >
                      <span className="text-xs font-bold pt-0.5 shrink-0" style={{ color: antiqueGold }}>
                        0{idx + 1}.
                      </span>
                      <div className="min-w-0">
                        <p className={`text-sm font-semibold leading-snug line-clamp-2 ${baseTextPrimary}`} style={{ fontFamily: 'var(--font-sacred)' }}>
                          {item.title}
                        </p>
                        {item.tag && <span className={`mt-1 inline-block text-[10px] font-mono ${baseMuted}`}>#{item.tag}</span>}
                      </div>
                    </button>
                  ))}

                  {topTags.length > 0 && (
                    <div className={`pt-2.5 border-t ${isDark ? 'border-rose-950/50' : 'border-stone-200/80'}`}>
                      <div className="flex flex-wrap gap-1.5">
                        {topTags.slice(0, 3).map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => onSelectTag?.(tag)}
                            className={`px-2 py-0.5 rounded-full border text-xs font-medium transition-colors ${
                              selectedTag === tag
                                ? 'text-white border-transparent'
                                : isDark
                                ? 'border-rose-900/50 bg-rose-950/40 text-rose-100'
                                : 'border-stone-200 bg-stone-50 text-stone-700'
                            }`}
                            style={{
                              fontFamily: 'var(--font-sacred)',
                              ...(selectedTag === tag ? { backgroundColor: plumWine } : {}),
                            }}
                          >
                            #{tag}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </aside>
            )}
          </div>
        </div>
      </section>
    );
  }

  // 31. Syukuran (Pandan Emerald #15803D & Tumpeng Saffron #D97706, Vollkorn & Lora)
  if (heroStyle === 'syukuran') {
    const pandanGreen = hp.isManualOverride ? hp.primary : '#15803D';
    const tumpengGold = '#D97706';
    const syukuranNotes =
      recentNoteTitles.length > 0
        ? recentNoteTitles.slice(0, 2)
        : [
            {
              title: en ? 'Gratitude, Blessings & Shared Joy' : 'Rasa Syukur, Berkah & Doa Bersama',
              slug: '',
              tag: 'syukuran',
            },
            {
              title: en ? 'Harvest Milestones & Kindness' : 'Catatan Pencapaian & Kebersamaan',
              slug: '',
              tag: en ? 'gratitude' : 'berkah',
            },
          ];

    return (
      <section
        className={`relative overflow-hidden rounded-2xl border-2 transition-colors ${
          compactMobile ? 'mb-6' : 'mb-10'
        }`}
        style={{
          backgroundColor: isDark ? '#0D140B' : '#FDFBF5',
          borderColor: isDark ? 'rgba(217, 119, 6, 0.32)' : 'rgba(21, 128, 61, 0.24)',
        }}
      >
        <div className="grid grid-cols-12 h-2.5 w-full">
          <div className="col-span-7" style={{ backgroundColor: pandanGreen }} />
          <div className="col-span-5" style={{ backgroundColor: tumpengGold }} />
        </div>

        <div className={compactMobile ? 'p-5' : 'p-6 sm:p-10 lg:p-11'}>
          <div
            className={`grid ${
              compactMobile ? 'grid-cols-1 gap-5' : 'grid-cols-1 lg:grid-cols-12 gap-8 items-center'
            }`}
          >
            <div className={compactMobile ? '' : 'lg:col-span-8'}>
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <div
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-md border"
                  style={{
                    backgroundColor: isDark ? 'rgba(21, 128, 61, 0.22)' : '#FFFFFF',
                    borderColor: isDark ? 'rgba(217, 119, 6, 0.35)' : 'rgba(21, 128, 61, 0.24)',
                  }}
                >
                  {/* Nusantara Tumpeng Geometric SVG */}
                  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" aria-hidden="true">
                    <path d="M12 4L18 17H6L12 4Z" fill={tumpengGold} />
                    <path d="M4 18.5H20" stroke={pandanGreen} strokeWidth="2" strokeLinecap="round" />
                  </svg>
                  <span
                    className="text-xs font-bold tracking-wider"
                    style={{ fontFamily: 'var(--font-vollkorn)', color: isDark ? '#FDE68A' : pandanGreen }}
                  >
                    {cleanAuthor}
                  </span>
                </div>

                {showKicker && cleanKicker && (
                  <span className={`text-xs italic ${baseMuted}`} style={{ fontFamily: 'var(--font-proklamasi)' }}>
                    ✦ {cleanKicker}
                  </span>
                )}
              </div>

              <HeroHeadingTag
                targetSlug={heroTitleTargetSlug}
                targetTitle={heroTitleTargetNoteTitle}
                baseUrl={baseUrl}
                onOpenNote={onOpenNote}
                en={en}
                style={{ fontFamily: resolvedFont }}
                className={`${
                  compactMobile ? 'text-[1.75rem]' : 'text-3xl sm:text-5xl lg:text-[3.2rem]'
                } font-bold tracking-[-0.02em] leading-[1.12] text-balance ${baseTextPrimary}`}
              >
                <span>{parts.before}</span>
                {parts.keyword && (
                  <span
                    className="inline-block px-3.5 py-0.5 mx-1 rounded-sm text-white border-b-2 align-baseline"
                    style={{ backgroundColor: pandanGreen, borderBottomColor: tumpengGold }}
                  >
                    {parts.keyword}
                  </span>
                )}
                <span>{parts.after}</span>
              </HeroHeadingTag>

              {cleanDesc && (
                <p
                  style={{ fontFamily: 'var(--font-proklamasi)' }}
                  className={`mt-4 ${
                    compactMobile ? 'text-sm' : 'text-base sm:text-[1.06rem]'
                  } leading-relaxed max-w-2xl ${baseTextSecondary}`}
                >
                  {cleanDesc}
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {onScrollToFeed && (
                  <button
                    type="button"
                    onClick={triggerFeedScroll}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm text-xs font-bold uppercase tracking-[0.12em] text-white border-b-2 transition-transform hover:-translate-y-0.5"
                    style={{
                      fontFamily: 'var(--font-vollkorn)',
                      backgroundColor: pandanGreen,
                      borderBottomColor: tumpengGold,
                    }}
                  >
                    <span>{en ? 'Read Gratitude Notes' : 'Baca Catatan Berkah'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                <span className={`text-xs font-semibold ${baseMuted}`} style={{ fontFamily: 'var(--font-proklamasi)' }}>
                  ✦ {en ? `${Math.max(1, totalNotesCount)} Notes` : `${Math.max(1, totalNotesCount)} Catatan`}
                </span>
              </div>
            </div>

            {!compactMobile && (
              <aside
                className="lg:col-span-4 rounded-xl border overflow-hidden shadow-xs"
                style={{
                  backgroundColor: isDark ? 'rgba(18, 26, 15, 0.92)' : '#FFFFFF',
                  borderColor: isDark ? 'rgba(217, 119, 6, 0.25)' : 'rgba(21, 128, 61, 0.2)',
                }}
              >
                <div
                  className="px-4 py-2.5 flex items-center justify-between text-white border-b-2"
                  style={{ backgroundColor: pandanGreen, borderBottomColor: tumpengGold }}
                >
                  <span className="text-xs font-bold tracking-wider" style={{ fontFamily: 'var(--font-vollkorn)' }}>
                    {en ? 'Gratitude Log' : 'Catatan Berkah'}
                  </span>
                  <span
                    className="px-1.5 py-0.5 rounded-xs text-[10px] font-bold text-white"
                    style={{ backgroundColor: tumpengGold }}
                  >
                    SYUKUR
                  </span>
                </div>

                <div className="p-4 space-y-3">
                  {syukuranNotes.map((item, idx) => (
                    <button
                      key={`${item.title}-${idx}`}
                      type="button"
                      disabled={!item.slug || !onOpenNote}
                      onClick={() => item.slug && onOpenNote?.(item.slug)}
                      className={`w-full text-left flex items-start gap-2.5 pb-2.5 border-b last:border-b-0 last:pb-0 transition-opacity ${
                        isDark ? 'border-emerald-950/60' : 'border-stone-200/80'
                      } ${item.slug && onOpenNote ? 'hover:opacity-80 cursor-pointer' : 'cursor-default'}`}
                    >
                      <span className="text-xs font-bold pt-0.5 shrink-0" style={{ color: tumpengGold }}>
                        0{idx + 1}.
                      </span>
                      <div className="min-w-0">
                        <p className={`text-xs font-bold leading-snug line-clamp-2 ${baseTextPrimary}`} style={{ fontFamily: 'var(--font-proklamasi)' }}>
                          {item.title}
                        </p>
                        {item.tag && <span className={`mt-1 inline-block text-[10px] font-mono ${baseMuted}`}>#{item.tag}</span>}
                      </div>
                    </button>
                  ))}

                  {topTags.length > 0 && (
                    <div className={`pt-2.5 border-t ${isDark ? 'border-emerald-950/60' : 'border-stone-200/80'}`}>
                      <div className="flex flex-wrap gap-1.5">
                        {topTags.slice(0, 3).map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => onSelectTag?.(tag)}
                            className={`px-2 py-0.5 rounded-xs border text-[11px] font-medium transition-colors ${
                              selectedTag === tag
                                ? 'text-white border-transparent'
                                : isDark
                                ? 'border-emerald-900/50 bg-emerald-950/40 text-slate-200'
                                : 'border-stone-200 bg-stone-50 text-stone-700'
                            }`}
                            style={{
                              fontFamily: 'var(--font-proklamasi)',
                              ...(selectedTag === tag ? { backgroundColor: pandanGreen } : {}),
                            }}
                          >
                            #{tag}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </aside>
            )}
          </div>
        </div>
      </section>
    );
  }

  // 32. Koran Klasik (Vintage Broadsheet Paper #F4EFE6, Blackletter Masthead + DM Serif Display + Spectral)
  if (heroStyle === 'koran-klasik') {
    const inkBlack = isDark ? '#F5F2EB' : '#171717';
    const pressCrimson = hp.isManualOverride ? hp.primary : '#991B1B';
    const pressNotes =
      recentNoteTitles.length > 0
        ? recentNoteTitles.slice(0, 2)
        : [
            {
              title: en ? 'Front-Page Essays & Public Dispatches' : 'Tajuk Rencana & Laporan Utama',
              slug: '',
              tag: en ? 'editorial' : 'tajuk',
            },
            {
              title: en ? 'Evening Chronicle & Field Notes' : 'Kronik Harian & Arsip Redaksi',
              slug: '',
              tag: en ? 'chronicle' : 'arsip',
            },
          ];

    return (
      <section
        className={`relative overflow-hidden rounded-xl border-2 transition-colors ${
          compactMobile ? 'mb-6' : 'mb-10'
        }`}
        style={{
          backgroundColor: isDark ? '#141311' : '#F4EFE6',
          borderColor: isDark ? 'rgba(214, 211, 209, 0.28)' : '#171717',
        }}
      >
        {/* Newspaper Masthead & Double Rule */}
        <div className="px-5 pt-4 pb-3 border-b-2" style={{ borderColor: isDark ? 'rgba(214,211,209,0.28)' : '#171717' }}>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-serif uppercase tracking-[0.14em]" style={{ color: isDark ? '#A8A29E' : '#44403C' }}>
            <span>{en ? 'VOL. I · DAILY EDITION' : 'EDISI HARIAN · NO. 01'}</span>
            <span
              className="text-xl sm:text-2xl tracking-normal normal-case"
              style={{ fontFamily: 'var(--font-blackletter)', color: inkBlack }}
            >
              {cleanAuthor}
            </span>
            <span>{en ? `${Math.max(1, totalNotesCount)} DISPATCHES` : `${Math.max(1, totalNotesCount)} ARTIKEL`}</span>
          </div>
          <div className="mt-2 h-[1px] w-full" style={{ backgroundColor: isDark ? 'rgba(214,211,209,0.2)' : 'rgba(23,23,23,0.4)' }} />
        </div>

        <div className={compactMobile ? 'p-5' : 'p-6 sm:p-9 lg:p-10'}>
          <div
            className={`grid ${
              compactMobile ? 'grid-cols-1 gap-5' : 'grid-cols-1 lg:grid-cols-12 gap-8 items-start'
            }`}
          >
            <div className={compactMobile ? '' : 'lg:col-span-8 lg:pr-6 lg:border-r'} style={{ borderColor: isDark ? 'rgba(214,211,209,0.16)' : 'rgba(23,23,23,0.2)' }}>
              {showKicker && cleanKicker && (
                <p
                  className="text-xs font-bold uppercase tracking-[0.16em] mb-3"
                  style={{ color: pressCrimson, fontFamily: 'var(--font-gazette)' }}
                >
                  {cleanKicker}
                </p>
              )}

              <HeroHeadingTag
                targetSlug={heroTitleTargetSlug}
                targetTitle={heroTitleTargetNoteTitle}
                baseUrl={baseUrl}
                onOpenNote={onOpenNote}
                en={en}
                style={{ fontFamily: resolvedFont }}
                className={`${
                  compactMobile ? 'text-[1.85rem]' : 'text-3xl sm:text-5xl lg:text-[3.45rem]'
                } font-normal tracking-[-0.015em] leading-[1.08] text-balance ${baseTextPrimary}`}
              >
                <span>{parts.before}</span>
                {parts.keyword && (
                  <span
                    className="inline-block px-2.5 py-0.5 mx-1 text-white align-baseline"
                    style={{ backgroundColor: pressCrimson }}
                  >
                    {parts.keyword}
                  </span>
                )}
                <span>{parts.after}</span>
              </HeroHeadingTag>

              {cleanDesc && (
                <p
                  style={{ fontFamily: 'var(--font-gazette)' }}
                  className={`mt-4 ${
                    compactMobile ? 'text-sm' : 'text-base sm:text-[1.08rem]'
                  } leading-relaxed max-w-2xl ${baseTextSecondary}`}
                >
                  {cleanDesc}
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {onScrollToFeed && (
                  <button
                    type="button"
                    onClick={triggerFeedScroll}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] transition-opacity hover:opacity-85"
                    style={{
                      fontFamily: 'var(--font-gazette)',
                      backgroundColor: isDark ? '#F5F2EB' : '#171717',
                      color: isDark ? '#141311' : '#F4EFE6',
                    }}
                  >
                    <span>{en ? 'Read Front Page' : 'Baca Edisi Hari Ini'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {!compactMobile && (
              <aside className="lg:col-span-4 space-y-3">
                <div className="pb-2 border-b-2" style={{ borderColor: isDark ? 'rgba(214,211,209,0.28)' : '#171717' }}>
                  <span
                    className="text-xs font-bold uppercase tracking-[0.16em]"
                    style={{ fontFamily: 'var(--font-gazette)', color: pressCrimson }}
                  >
                    {en ? 'Latest Columns' : 'Kolom Terbaru'}
                  </span>
                </div>

                {pressNotes.map((item, idx) => (
                  <button
                    key={`${item.title}-${idx}`}
                    type="button"
                    disabled={!item.slug || !onOpenNote}
                    onClick={() => item.slug && onOpenNote?.(item.slug)}
                    className={`w-full text-left pb-3 border-b last:border-b-0 transition-opacity ${
                      isDark ? 'border-stone-800' : 'border-stone-400/50'
                    } ${item.slug && onOpenNote ? 'hover:opacity-75 cursor-pointer' : 'cursor-default'}`}
                  >
                    <p className={`text-sm font-bold leading-snug line-clamp-2 ${baseTextPrimary}`} style={{ fontFamily: 'var(--font-broadsheet)' }}>
                      {item.title}
                    </p>
                    {item.tag && <span className={`mt-1 inline-block text-[10px] font-mono ${baseMuted}`}>#{item.tag}</span>}
                  </button>
                ))}

                {topTags.length > 0 && (
                  <div className="pt-1 flex flex-wrap gap-1.5">
                    {topTags.slice(0, 3).map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => onSelectTag?.(tag)}
                        className={`px-2 py-0.5 border text-[11px] font-serif transition-colors ${
                          selectedTag === tag
                            ? 'text-white border-transparent'
                            : isDark
                            ? 'border-stone-700 text-stone-300'
                            : 'border-stone-500/60 text-stone-800'
                        }`}
                        style={selectedTag === tag ? { backgroundColor: pressCrimson } : undefined}
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>
                )}
              </aside>
            )}
          </div>
        </div>
      </section>
    );
  }

  // 33. Terminal (POSIX Shell Workstation, Window Chrome + IBM Plex Mono)
  if (heroStyle === 'terminal') {
    const promptGreen = isDark ? '#34D399' : '#059669';
    const cmdCyan = isDark ? '#38BDF8' : '#0284C7';
    const termNotes =
      recentNoteTitles.length > 0
        ? recentNoteTitles.slice(0, 2)
        : [
            { title: 'architecture-notes.md', slug: '', tag: 'docs' },
            { title: 'encrypted-secrets-guide.md', slug: '', tag: 'security' },
          ];

    return (
      <section
        className={`relative overflow-hidden rounded-xl border transition-colors ${
          compactMobile ? 'mb-6' : 'mb-10'
        }`}
        style={{
          backgroundColor: isDark ? '#0B1118' : '#F1F5F9',
          borderColor: isDark ? '#334155' : '#CBD5E1',
        }}
      >
        {/* POSIX Window Titlebar */}
        <div
          className="px-4 py-2.5 flex items-center justify-between border-b"
          style={{
            backgroundColor: isDark ? '#1E293B' : '#E2E8F0',
            borderBottomColor: isDark ? '#334155' : '#CBD5E1',
          }}
        >
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
          </div>
          <span
            className={`text-[11px] font-medium ${isDark ? 'text-slate-300' : 'text-slate-700'}`}
            style={{ fontFamily: 'var(--font-ibm-mono)' }}
          >
            {cleanAuthor.toLowerCase().replace(/\s+/g, '-')}@mindlog:~/notes — zsh
          </span>
          <span className="w-8" />
        </div>

        <div className={compactMobile ? 'p-5' : 'p-6 sm:p-10'}>
          <div
            className={`grid ${
              compactMobile ? 'grid-cols-1 gap-5' : 'grid-cols-1 lg:grid-cols-12 gap-8 items-center'
            }`}
          >
            <div className={compactMobile ? '' : 'lg:col-span-8'}>
              {showKicker && (
                <p
                  className="text-xs font-semibold mb-3"
                  style={{ fontFamily: 'var(--font-ibm-mono)', color: promptGreen }}
                >
                  $ cat {cleanKicker ? `"${cleanKicker}"` : 'README.md'}
                </p>
              )}

              <HeroHeadingTag
                targetSlug={heroTitleTargetSlug}
                targetTitle={heroTitleTargetNoteTitle}
                baseUrl={baseUrl}
                onOpenNote={onOpenNote}
                en={en}
                style={{ fontFamily: resolvedFont }}
                className={`${
                  compactMobile ? 'text-xl' : 'text-2xl sm:text-4xl lg:text-[2.65rem]'
                } font-bold tracking-[-0.02em] leading-[1.18] text-balance ${baseTextPrimary}`}
              >
                <span>{parts.before}</span>
                {parts.keyword && (
                  <span
                    className="inline-block px-2.5 py-0.5 mx-1 rounded-sm align-baseline"
                    style={{
                      backgroundColor: isDark ? 'rgba(56, 189, 248, 0.18)' : 'rgba(2, 132, 199, 0.12)',
                      color: cmdCyan,
                      border: `1px solid ${cmdCyan}`,
                    }}
                  >
                    {parts.keyword}
                  </span>
                )}
                <span>{parts.after}</span>
              </HeroHeadingTag>

              {cleanDesc && (
                <p
                  style={{ fontFamily: 'var(--font-ibm-mono)' }}
                  className={`mt-4 ${
                    compactMobile ? 'text-xs' : 'text-sm'
                  } leading-relaxed max-w-2xl ${baseTextSecondary}`}
                >
                  {cleanDesc}
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {onScrollToFeed && (
                  <button
                    type="button"
                    onClick={triggerFeedScroll}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-semibold text-white transition-opacity hover:opacity-90"
                    style={{ backgroundColor: isDark ? '#059669' : '#0F172A', fontFamily: 'var(--font-ibm-mono)' }}
                  >
                    <span>./open-notes.sh</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                <span className={`text-xs ${baseMuted}`} style={{ fontFamily: 'var(--font-ibm-mono)' }}>
                  {totalNotesCount > 0 ? `${totalNotesCount} files` : 'ready'}
                </span>
              </div>
            </div>

            {!compactMobile && (
              <aside
                className="lg:col-span-4 rounded-lg border p-4 space-y-2.5"
                style={{
                  backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                  borderColor: isDark ? '#334155' : '#CBD5E1',
                  fontFamily: 'var(--font-ibm-mono)',
                }}
              >
                <p className="text-[11px] font-semibold" style={{ color: promptGreen }}>
                  $ ls -la ./recent
                </p>
                {termNotes.map((item, idx) => (
                  <button
                    key={`${item.title}-${idx}`}
                    type="button"
                    disabled={!item.slug || !onOpenNote}
                    onClick={() => item.slug && onOpenNote?.(item.slug)}
                    className={`w-full text-left py-1.5 border-b last:border-b-0 transition-opacity ${
                      isDark ? 'border-slate-800' : 'border-slate-200'
                    } ${item.slug && onOpenNote ? 'hover:opacity-80 cursor-pointer' : 'cursor-default'}`}
                  >
                    <p className={`text-xs font-semibold line-clamp-1 ${baseTextPrimary}`}>
                      -rw-r--r-- {item.title}
                    </p>
                    {item.tag && <span className="text-[10px]" style={{ color: cmdCyan }}>#{item.tag}</span>}
                  </button>
                ))}

                {topTags.length > 0 && (
                  <div className="pt-2 flex flex-wrap gap-1.5">
                    {topTags.slice(0, 3).map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => onSelectTag?.(tag)}
                        className={`px-2 py-0.5 rounded-sm border text-[10px] font-semibold transition-colors ${
                          selectedTag === tag
                            ? 'text-white border-transparent'
                            : isDark
                            ? 'border-slate-700 text-slate-300'
                            : 'border-slate-300 text-slate-700'
                        }`}
                        style={selectedTag === tag ? { backgroundColor: cmdCyan } : undefined}
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>
                )}
              </aside>
            )}
          </div>
        </div>
      </section>
    );
  }

  // 34. Hacker (Matrix Phosphor Green & Cyber Grid, Hex Shield SVG, Share Tech Mono)
  if (heroStyle === 'hacker') {
    const matrixGreen = isDark ? '#4ADE80' : '#15803D';
    const matrixBright = hp.isManualOverride ? hp.primary : '#16A34A';
    const hackerNotes =
      recentNoteTitles.length > 0
        ? recentNoteTitles.slice(0, 2)
        : [
            { title: en ? 'Zero-Knowledge AES-GCM Notes' : 'Catatan Terenkripsi AES-GCM', slug: '', tag: 'crypto' },
            { title: en ? 'Security Audit & Threat Model' : 'Audit Keamanan & Arsip Privat', slug: '', tag: 'sec' },
          ];

    return (
      <section
        className={`relative overflow-hidden rounded-xl border-2 transition-colors ${
          compactMobile ? 'mb-6' : 'mb-10'
        }`}
        style={{
          backgroundColor: isDark ? '#030806' : '#F2FBF5',
          borderColor: isDark ? 'rgba(74, 222, 128, 0.38)' : 'rgba(21, 128, 61, 0.3)',
          backgroundImage: isDark
            ? 'linear-gradient(rgba(34, 197, 94, 0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(34, 197, 94, 0.06) 1px, transparent 1px)'
            : 'linear-gradient(rgba(21, 128, 61, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(21, 128, 61, 0.05) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      >
        <div className="h-1.5 w-full" style={{ backgroundColor: matrixBright }} />

        <div className={compactMobile ? 'p-5' : 'p-6 sm:p-10'}>
          <div
            className={`grid ${
              compactMobile ? 'grid-cols-1 gap-5' : 'grid-cols-1 lg:grid-cols-12 gap-8 items-center'
            }`}
          >
            <div className={compactMobile ? '' : 'lg:col-span-8'}>
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <div
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-sm border"
                  style={{
                    backgroundColor: isDark ? '#052E16' : '#FFFFFF',
                    borderColor: matrixBright,
                  }}
                >
                  {/* Hex Security Shield SVG */}
                  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" aria-hidden="true">
                    <polygon points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5" stroke={matrixGreen} strokeWidth="1.8" />
                    <circle cx="12" cy="12" r="2.5" fill={matrixGreen} />
                  </svg>
                  <span
                    className="text-xs font-bold uppercase tracking-[0.16em]"
                    style={{ fontFamily: 'var(--font-tech-mono)', color: matrixGreen }}
                  >
                    {cleanAuthor}
                  </span>
                </div>

                {showKicker && cleanKicker && (
                  <span className={`text-xs ${baseMuted}`} style={{ fontFamily: 'var(--font-tech-mono)' }}>
                    {cleanKicker}
                  </span>
                )}
              </div>

              <HeroHeadingTag
                targetSlug={heroTitleTargetSlug}
                targetTitle={heroTitleTargetNoteTitle}
                baseUrl={baseUrl}
                onOpenNote={onOpenNote}
                en={en}
                style={{ fontFamily: resolvedFont }}
                className={`${
                  compactMobile ? 'text-[1.7rem]' : 'text-3xl sm:text-4xl lg:text-[3rem]'
                } font-normal tracking-[0.01em] leading-[1.15] text-balance ${baseTextPrimary}`}
              >
                <span>{parts.before}</span>
                {parts.keyword && (
                  <span
                    className="inline-block px-3 py-0.5 mx-1 rounded-xs text-white align-baseline"
                    style={{ backgroundColor: matrixBright }}
                  >
                    {parts.keyword}
                  </span>
                )}
                <span>{parts.after}</span>
              </HeroHeadingTag>

              {cleanDesc && (
                <p
                  style={{ fontFamily: 'var(--font-ibm-mono)' }}
                  className={`mt-4 ${
                    compactMobile ? 'text-xs' : 'text-sm'
                  } leading-relaxed max-w-2xl ${baseTextSecondary}`}
                >
                  {cleanDesc}
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {onScrollToFeed && (
                  <button
                    type="button"
                    onClick={triggerFeedScroll}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm text-xs font-bold uppercase tracking-[0.14em] text-white transition-opacity hover:opacity-90"
                    style={{ fontFamily: 'var(--font-tech-mono)', backgroundColor: matrixBright }}
                  >
                    <span>{en ? 'Access Vault' : 'Buka Brankas Catatan'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                <span className="text-xs font-semibold" style={{ fontFamily: 'var(--font-tech-mono)', color: matrixGreen }}>
                  [{Math.max(1, totalNotesCount)} NODES]
                </span>
              </div>
            </div>

            {!compactMobile && (
              <aside
                className="lg:col-span-4 rounded-lg border overflow-hidden"
                style={{
                  backgroundColor: isDark ? 'rgba(5, 22, 12, 0.94)' : '#FFFFFF',
                  borderColor: isDark ? 'rgba(74, 222, 128, 0.35)' : 'rgba(21, 128, 61, 0.25)',
                  fontFamily: 'var(--font-tech-mono)',
                }}
              >
                <div
                  className="px-4 py-2 flex items-center justify-between text-white border-b"
                  style={{ backgroundColor: matrixBright, borderBottomColor: matrixGreen }}
                >
                  <span className="text-xs uppercase tracking-[0.16em]">
                    {en ? 'ENCRYPTED VAULT' : 'BRANKAS KRIPTO'}
                  </span>
                  <span className="text-[10px]">AES-256</span>
                </div>

                <div className="p-4 space-y-3">
                  {hackerNotes.map((item, idx) => (
                    <button
                      key={`${item.title}-${idx}`}
                      type="button"
                      disabled={!item.slug || !onOpenNote}
                      onClick={() => item.slug && onOpenNote?.(item.slug)}
                      className={`w-full text-left flex items-start gap-2.5 pb-2.5 border-b last:border-b-0 last:pb-0 transition-opacity ${
                        isDark ? 'border-emerald-950' : 'border-emerald-100'
                      } ${item.slug && onOpenNote ? 'hover:opacity-80 cursor-pointer' : 'cursor-default'}`}
                    >
                      <span className="text-xs pt-0.5 shrink-0" style={{ color: matrixGreen }}>
                        0{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className={`text-xs leading-snug line-clamp-2 ${baseTextPrimary}`}>
                          {item.title}
                        </p>
                        {item.tag && <span className={`mt-1 inline-block text-[10px] ${baseMuted}`}>#{item.tag}</span>}
                      </div>
                    </button>
                  ))}

                  {topTags.length > 0 && (
                    <div className="pt-1 flex flex-wrap gap-1.5">
                      {topTags.slice(0, 3).map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => onSelectTag?.(tag)}
                          className={`px-2 py-0.5 rounded-xs border text-[10px] transition-colors ${
                            selectedTag === tag
                              ? 'text-white border-transparent'
                              : isDark
                              ? 'border-emerald-800 text-emerald-300'
                              : 'border-emerald-200 text-emerald-800'
                          }`}
                          style={selectedTag === tag ? { backgroundColor: matrixBright } : undefined}
                        >
                          #{tag}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </aside>
            )}
          </div>
        </div>
      </section>
    );
  }

  // 35. Jepang Minimalis (Washi Paper #F7F4ED, Vermilion Hanko Stamp #C82822, Enso Circle, Shippori Mincho & Zen Kaku Gothic)
  if (heroStyle === 'jepang-minimalis') {
    const hankoRed = hp.isManualOverride ? hp.primary : '#C82822';
    const sumiInk = isDark ? '#F5F2EB' : '#1C1917';
    const zenNotes =
      recentNoteTitles.length > 0
        ? recentNoteTitles.slice(0, 2)
        : [
            {
              title: en ? 'Ma, Simplicity & Thoughtful Craft' : 'Ruang Hening, Kesederhanaan & Karya',
              slug: '',
              tag: en ? 'zen' : 'minimalis',
            },
            {
              title: en ? 'Quiet Notes on Washi Paper' : 'Catatan Tenang di Atas Kertas',
              slug: '',
              tag: en ? 'shiori' : 'arsip',
            },
          ];

    return (
      <section
        className={`relative overflow-hidden rounded-xl border transition-colors ${
          compactMobile ? 'mb-6' : 'mb-10'
        }`}
        style={{
          backgroundColor: isDark ? '#11100E' : '#F7F4ED',
          borderColor: isDark ? 'rgba(214, 211, 205, 0.2)' : '#D6D3CD',
        }}
      >
        <div className={compactMobile ? 'p-6' : 'p-7 sm:p-11 lg:p-14'}>
          <div
            className={`grid ${
              compactMobile ? 'grid-cols-1 gap-6' : 'grid-cols-1 lg:grid-cols-12 gap-10 items-center'
            }`}
          >
            <div className={compactMobile ? '' : 'lg:col-span-8'}>
              <div className="flex flex-wrap items-center gap-3 mb-5">
                {/* Enso Brush Circle SVG */}
                <svg viewBox="0 0 28 28" className="w-6 h-6 shrink-0" fill="none" aria-hidden="true">
                  <path
                    d="M14 3.5C19.8 3.5 24.5 8.2 24.5 14C24.5 19.8 19.8 24.5 14 24.5C8.2 24.5 3.5 19.8 3.5 14C3.5 9.8 6 6.2 9.6 4.5"
                    stroke={sumiInk}
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </svg>

                {/* Vermilion Hanko Stamp */}
                <span
                  className="inline-flex items-center justify-center w-6 h-6 rounded-xs text-[11px] font-bold text-white shrink-0"
                  style={{ backgroundColor: hankoRed, fontFamily: 'var(--font-mincho)' }}
                  aria-hidden="true"
                >
                  記
                </span>

                <span
                  className={`text-xs font-medium tracking-[0.14em] uppercase ${baseMuted}`}
                  style={{ fontFamily: 'var(--font-zen)' }}
                >
                  {cleanAuthor}
                </span>

                {showKicker && cleanKicker && (
                  <span className={`text-xs ${baseMuted}`} style={{ fontFamily: 'var(--font-zen)' }}>
                    / {cleanKicker}
                  </span>
                )}
              </div>

              <HeroHeadingTag
                targetSlug={heroTitleTargetSlug}
                targetTitle={heroTitleTargetNoteTitle}
                baseUrl={baseUrl}
                onOpenNote={onOpenNote}
                en={en}
                style={{ fontFamily: resolvedFont }}
                className={`${
                  compactMobile ? 'text-[1.75rem]' : 'text-3xl sm:text-5xl lg:text-[3.15rem]'
                } font-bold tracking-[0.01em] leading-[1.2] text-balance ${baseTextPrimary}`}
              >
                <span>{parts.before}</span>
                {parts.keyword && (
                  <span
                    className="inline-block px-2.5 py-0.5 mx-1 border-b-2 align-baseline"
                    style={{
                      color: hankoRed,
                      borderBottomColor: hankoRed,
                    }}
                  >
                    {parts.keyword}
                  </span>
                )}
                <span>{parts.after}</span>
              </HeroHeadingTag>

              {cleanDesc && (
                <p
                  style={{ fontFamily: 'var(--font-zen)' }}
                  className={`mt-5 ${
                    compactMobile ? 'text-sm' : 'text-base sm:text-[1.05rem]'
                  } leading-relaxed max-w-xl ${baseTextSecondary}`}
                >
                  {cleanDesc}
                </p>
              )}

              <div className="mt-7 flex flex-wrap items-center gap-4">
                {onScrollToFeed && (
                  <button
                    type="button"
                    onClick={triggerFeedScroll}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xs text-xs font-bold tracking-[0.14em] uppercase text-white transition-opacity hover:opacity-90"
                    style={{ backgroundColor: hankoRed, fontFamily: 'var(--font-zen)' }}
                  >
                    <span>{en ? 'Read Shiori' : 'Baca Catatan'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                <span className={`text-xs ${baseMuted}`} style={{ fontFamily: 'var(--font-zen)' }}>
                  {en ? `${Math.max(1, totalNotesCount)} entries` : `${Math.max(1, totalNotesCount)} lembar`}
                </span>
              </div>
            </div>

            {!compactMobile && (
              <aside
                className="lg:col-span-4 rounded-md border p-5 space-y-3.5"
                style={{
                  backgroundColor: isDark ? 'rgba(28, 25, 23, 0.8)' : '#FFFFFF',
                  borderColor: isDark ? 'rgba(214, 211, 205, 0.16)' : '#E5E2DC',
                }}
              >
                <div className="flex items-center justify-between pb-2.5 border-b" style={{ borderColor: isDark ? 'rgba(214,211,205,0.14)' : '#E5E2DC' }}>
                  <span className={`text-xs font-bold tracking-[0.16em] uppercase ${baseTextPrimary}`} style={{ fontFamily: 'var(--font-zen)' }}>
                    {en ? 'Shiori Index' : 'Indeks Catatan'}
                  </span>
                  <span
                    className="px-1.5 py-0.5 rounded-xs text-[10px] font-bold text-white"
                    style={{ backgroundColor: hankoRed, fontFamily: 'var(--font-mincho)' }}
                  >
                    和
                  </span>
                </div>

                {zenNotes.map((item, idx) => (
                  <button
                    key={`${item.title}-${idx}`}
                    type="button"
                    disabled={!item.slug || !onOpenNote}
                    onClick={() => item.slug && onOpenNote?.(item.slug)}
                    className={`w-full text-left flex items-start gap-2.5 pb-2.5 border-b last:border-b-0 last:pb-0 transition-opacity ${
                      isDark ? 'border-stone-800' : 'border-stone-200/80'
                    } ${item.slug && onOpenNote ? 'hover:opacity-75 cursor-pointer' : 'cursor-default'}`}
                  >
                    <span className="text-xs font-bold pt-0.5 shrink-0" style={{ color: hankoRed, fontFamily: 'var(--font-mincho)' }}>
                      一〇{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className={`text-sm font-medium leading-snug line-clamp-2 ${baseTextPrimary}`} style={{ fontFamily: 'var(--font-mincho)' }}>
                        {item.title}
                      </p>
                      {item.tag && <span className={`mt-1 inline-block text-[10px] font-mono ${baseMuted}`}>#{item.tag}</span>}
                    </div>
                  </button>
                ))}

                {topTags.length > 0 && (
                  <div className="pt-1 flex flex-wrap gap-1.5">
                    {topTags.slice(0, 3).map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => onSelectTag?.(tag)}
                        className={`px-2 py-0.5 rounded-xs border text-[11px] transition-colors ${
                          selectedTag === tag
                            ? 'text-white border-transparent'
                            : isDark
                            ? 'border-stone-700 text-stone-300'
                            : 'border-stone-300 text-stone-700'
                        }`}
                        style={{
                          fontFamily: 'var(--font-zen)',
                          ...(selectedTag === tag ? { backgroundColor: hankoRed } : {}),
                        }}
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>
                )}
              </aside>
            )}
          </div>
        </div>
      </section>
    );
  }

  return null;
}
