import { ArrowRight, ArrowUpRight, BookOpen, Compass, MapPin, Sparkles } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import heroEditorialFallbackImg from '../assets/images/hero_editorial_backdrop_1796893890788.jpg';
import {
  generateHarmonizedHeroPalette,
  resolveHeroFontFamily,
  splitBoldDisplayLines,
  splitHeroHighlight,
} from '../lib/heroThemes';
import { isEnglishLang } from '../lib/i18n';
import { useResolvedHeroStyle } from '../lib/useHourlyHeroStyle';
import type { HeroFontId, HeroStyleId, SiteLanguage, ThemePaletteId } from '../types/note';
import { renderExtraHeroTheme } from './HeroExtraThemes';
import { HeroHeadingTag } from './HeroHeadingTag';

export interface HeroRecentNoteSnippet {
  title: string;
  slug: string;
  tag?: string;
}

export interface HeroSectionProps {
  heroTitle: string;
  description: string;
  kickerText: string;
  showKicker: boolean;
  heroStyle: HeroStyleId;
  heroFont?: HeroFontId;
  heroHighlight?: string;
  heroAccentOverride?: string;
  heroBgImageUrl?: string;
  paletteId: ThemePaletteId;
  isDark: boolean;
  language: SiteLanguage;
  authorName?: string;
  popularTags?: string[];
  selectedTag?: string;
  onSelectTag?: (tag: string) => void;
  totalNotesCount?: number;
  recentNoteTitles?: HeroRecentNoteSnippet[];
  onOpenNote?: (slug: string) => void;
  onScrollToFeed?: () => void;
  searchSlot?: ReactNode;
  compactMobile?: boolean;
  heroTitleTargetSlug?: string;
  heroTitleTargetNoteTitle?: string;
  baseUrl?: string;
}

export function HeroSection({
  heroTitle,
  description,
  kickerText,
  showKicker,
  heroStyle: rawHeroStyle,
  heroFont = 'auto',
  heroHighlight,
  heroAccentOverride,
  heroBgImageUrl,
  paletteId,
  isDark,
  language,
  authorName,
  popularTags = [],
  selectedTag = '',
  onSelectTag,
  totalNotesCount = 0,
  recentNoteTitles = [],
  onOpenNote,
  onScrollToFeed,
  searchSlot,
  compactMobile = false,
  heroTitleTargetSlug,
  heroTitleTargetNoteTitle,
  baseUrl,
}: HeroSectionProps) {
  const heroStyle = useResolvedHeroStyle(rawHeroStyle);
  const [photoFailed, setPhotoFailed] = useState(false);
  const en = isEnglishLang(language);

  useEffect(() => {
    setPhotoFailed(false);
  }, [heroBgImageUrl]);

  const cleanTitle =
    (heroTitle || '').trim() ||
    (en ? 'Developer Notes & Thinking Space' : 'Catatan Developer & Ruang Pikir');
  const cleanDesc = (description || '').trim();
  const cleanKicker = (kickerText || '').trim();
  const cleanAuthor = (authorName || '').trim() || 'Mind Log';
  const topTags = popularTags.slice(0, 4);

  const hp = generateHarmonizedHeroPalette(
    paletteId,
    isDark ? 'dark' : 'light',
    heroAccentOverride
  );
  const parts = splitHeroHighlight(cleanTitle, heroHighlight);
  const resolvedFont = resolveHeroFontFamily(heroFont, heroStyle);

  const baseTextPrimary = isDark ? 'text-white' : 'text-slate-900';
  const baseTextSecondary = isDark ? 'text-slate-300' : 'text-slate-600';
  const baseMuted = isDark ? 'text-slate-400' : 'text-slate-500';
  const baseBorder = isDark ? 'border-slate-800' : 'border-slate-200';

  const triggerFeedScroll = () => {
    if (onScrollToFeed) {
      onScrollToFeed();
    }
  };

  // 1. Editorial Serif + Boxed Keyword (Ref: Dual kicker, editorial serif + monospace boxed keyword, dark side note panel)
  if (heroStyle === 'editorial-serif-boxed') {
    const sideNotes =
      recentNoteTitles.length > 0
        ? recentNoteTitles.slice(0, 2)
        : [
            {
              title: en ? 'Architecture & Encrypted Blocks' : 'Arsitektur & Blok Terenkripsi',
              slug: '',
              tag: 'security',
            },
            {
              title: en ? 'SEO Indexing & Structured Notes' : 'Indeks SEO & Catatan Terstruktur',
              slug: '',
              tag: 'notes',
            },
          ];

    return (
      <section
        className={`relative overflow-hidden rounded-2xl border ${baseBorder} ${
          isDark ? 'bg-slate-950/60' : 'bg-white'
        } ${compactMobile ? 'p-5 mb-6' : 'p-6 sm:p-10 lg:p-12 mb-10'}`}
      >
        <div
          className={`grid ${
            compactMobile ? 'grid-cols-1 gap-5' : 'grid-cols-1 lg:grid-cols-12 gap-8 items-center'
          }`}
        >
          <div className={compactMobile ? '' : 'lg:col-span-7'}>
            {showKicker && cleanKicker && (
              <div className="inline-flex flex-wrap items-center gap-2 mb-5">
                <span
                  className="px-2.5 py-0.5 rounded-md text-[11px] font-bold tracking-wide"
                  style={{ backgroundColor: hp.primary, color: hp.onPrimaryText }}
                >
                  {cleanAuthor}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-md border text-[11px] font-medium ${baseBorder} ${baseMuted}`}
                >
                  {cleanKicker}
                </span>
              </div>
            )}

            <HeroHeadingTag
              targetSlug={heroTitleTargetSlug}
              targetTitle={heroTitleTargetNoteTitle}
              baseUrl={baseUrl}
              onOpenNote={onOpenNote}
              en={en}
              style={{ fontFamily: resolvedFont }}
              className={`${
                compactMobile
                  ? 'text-[1.75rem]'
                  : 'text-3xl sm:text-5xl lg:text-[3.35rem]'
              } font-bold tracking-[-0.025em] leading-[1.15] text-balance ${baseTextPrimary}`}
            >
              <span>{parts.before}</span>
              {parts.keyword && (
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    backgroundColor: hp.highlightBg,
                    borderColor: hp.highlightBorder,
                    color: hp.highlightText,
                  }}
                  className="inline-block rounded-xl px-3.5 py-0.5 mx-1 border-[1.5px] text-[0.82em] font-semibold tracking-tight align-baseline transition-colors"
                >
                  {parts.keyword}
                </span>
              )}
              <span>{parts.after}</span>
            </HeroHeadingTag>

            {cleanDesc && (
              <p
                className={`mt-5 ${
                  compactMobile ? 'text-sm' : 'text-base sm:text-lg'
                } leading-relaxed max-w-xl ${baseTextSecondary}`}
              >
                {cleanDesc}
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-4">
              {onScrollToFeed && (
                <button
                  type="button"
                  onClick={triggerFeedScroll}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold transition-opacity hover:opacity-90"
                  style={{ backgroundColor: hp.primary, color: hp.onPrimaryText }}
                >
                  <span>{en ? 'Read Notes' : 'Baca Catatan'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
              {topTags.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {topTags.slice(0, 3).map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => onSelectTag?.(tag)}
                      className={`font-mono hover:underline ${
                        selectedTag === tag ? 'font-bold' : baseMuted
                      }`}
                      style={selectedTag === tag ? { color: hp.primaryText } : undefined}
                    >
                      #{tag}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {!compactMobile && (
            <div
              className="hidden lg:flex lg:col-span-5 flex-col gap-3 rounded-2xl p-5 border border-slate-800/80 bg-[#0b1220] text-slate-100 shadow-sm"
              aria-label={en ? 'Recent entries preview' : 'Cuplikan catatan terbaru'}
            >
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pb-2.5 border-b border-slate-800">
                <span>{en ? 'recent_entries.md' : 'catatan_terbaru.md'}</span>
                <span style={{ color: hp.darkSurfaceSecondary }}>
                  {totalNotesCount > 0
                    ? `${totalNotesCount} ${en ? 'posts' : 'artikel'}`
                    : 'Mind Log'}
                </span>
              </div>
              {sideNotes.map((item, idx) => {
                const clickable = Boolean(item.slug && onOpenNote);
                return (
                  <button
                    key={`${item.title}-${idx}`}
                    type="button"
                    disabled={!clickable}
                    onClick={() => item.slug && onOpenNote?.(item.slug)}
                    className={`w-full text-left rounded-xl border border-slate-800 bg-slate-900/80 p-3.5 transition-colors ${
                      clickable ? 'hover:border-slate-600 cursor-pointer' : 'cursor-default'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span
                        className="text-[10px] font-mono font-semibold"
                        style={{ color: hp.darkSurfaceSecondary }}
                      >
                        {item.tag ? `#${item.tag}` : `0${idx + 1}`}
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-slate-500" />
                    </div>
                    <p className="text-xs font-semibold text-white line-clamp-1">{item.title}</p>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>
    );
  }

  // 2. Photo-Overlay Editorial (Ref: Full-bleed atmospheric photo, scrim, glass CTA, floating preview cards, bottom 2-col highlights)
  if (heroStyle === 'photo-overlay-editorial') {
    const resolvedSrc = (heroBgImageUrl || '').trim() || heroEditorialFallbackImg;
    const cardNotes =
      recentNoteTitles.length > 0
        ? recentNoteTitles.slice(0, 2)
        : [
            { title: cleanTitle, slug: '', tag: topTags[0] || 'journal' },
            {
              title: en ? 'Curated Personal Archive' : 'Arsip Tulisan Pilihan',
              slug: '',
              tag: topTags[1] || 'notes',
            },
          ];

    return (
      <section
        className={`relative overflow-hidden rounded-2xl border ${baseBorder} ${
          compactMobile ? 'mb-6 min-h-[280px]' : 'mb-10 min-h-[340px] sm:min-h-[400px]'
        } flex flex-col justify-between bg-[#0f172a]`}
      >
        {!photoFailed ? (
          <img
            src={resolvedSrc}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onError={() => setPhotoFailed(true)}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background: hp.vividMeshBackdrop,
            }}
          />
        )}

        {/* Measured dark contrast scrim for legible left-top typography */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(120deg, rgba(8, 12, 22, 0.9) 0%, rgba(10, 15, 28, 0.72) 55%, rgba(10, 15, 28, 0.34) 100%)',
          }}
        />

        <div
          className={`relative z-10 grid ${
            compactMobile
              ? 'grid-cols-1 gap-5 p-5'
              : 'grid-cols-1 lg:grid-cols-12 gap-6 items-end p-6 sm:p-10 lg:p-12'
          }`}
        >
          <div className={compactMobile ? '' : 'lg:col-span-7'}>
            {showKicker && cleanKicker && (
              <div
                className="inline-flex items-center gap-1.5 text-xs font-medium mb-3"
                style={{ color: hp.darkSurfaceSecondary }}
              >
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span>{cleanKicker}</span>
              </div>
            )}

            <HeroHeadingTag
              targetSlug={heroTitleTargetSlug}
              targetTitle={heroTitleTargetNoteTitle}
              baseUrl={baseUrl}
              onOpenNote={onOpenNote}
              en={en}
              style={{ fontFamily: resolvedFont }}
              className={`${
                compactMobile
                  ? 'text-2xl'
                  : 'text-3xl sm:text-4xl lg:text-[3rem]'
              } font-bold tracking-[-0.025em] text-white leading-[1.08] text-balance`}
            >
              {cleanTitle}
            </HeroHeadingTag>

            {cleanDesc && (
              <p
                className={`mt-4 ${
                  compactMobile ? 'text-sm' : 'text-base sm:text-[1.05rem]'
                } text-slate-200 leading-relaxed max-w-xl`}
              >
                {cleanDesc}
              </p>
            )}

            {onScrollToFeed && (
              <div className="mt-6">
                <button
                  type="button"
                  onClick={triggerFeedScroll}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold text-white bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 transition-colors"
                >
                  <span>{en ? 'Explore Notes' : 'Jelajahi Catatan'}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {!compactMobile && (
              <div className="mt-8 pt-5 border-t border-white/15 grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg">
                <div className="flex items-start gap-2.5">
                  <span className="w-7 h-7 rounded-full border border-white/25 bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
                    <BookOpen className="w-3.5 h-3.5 text-white" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-white">{cleanAuthor}</p>
                    <p className="text-[11px] text-slate-300 leading-snug">
                      {totalNotesCount > 0
                        ? en
                          ? `${totalNotesCount} published articles ready to read.`
                          : `${totalNotesCount} tulisan terbit siap dibaca.`
                        : en
                        ? 'Personal notes & structured writing archive.'
                        : 'Arsip catatan pribadi & tulisan terstruktur.'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <span className="w-7 h-7 rounded-full border border-white/25 bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
                    <Compass className="w-3.5 h-3.5 text-white" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-white">
                      {topTags.length > 0
                        ? topTags
                            .slice(0, 2)
                            .map((t) => `#${t}`)
                            .join(' · ')
                        : en
                        ? 'Curated Topics'
                        : 'Topik Pilihan'}
                    </p>
                    <p className="text-[11px] text-slate-300 leading-snug">
                      {en ? 'Readable in light or dark theme.' : 'Nyaman dibaca di mode terang maupun gelap.'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {!compactMobile && (
            <div className="hidden lg:grid lg:col-span-5 grid-cols-2 gap-3">
              {cardNotes.map((item, i) => {
                const canClick = Boolean(item.slug && onOpenNote);
                return (
                  <button
                    key={`${item.title}-${i}`}
                    type="button"
                    disabled={!canClick}
                    onClick={() => item.slug && onOpenNote?.(item.slug)}
                    className={`group text-left rounded-xl border border-white/20 bg-slate-950/55 backdrop-blur-md p-4 min-h-[150px] flex flex-col justify-between transition-colors ${
                      canClick ? 'hover:bg-slate-950/75 cursor-pointer' : 'cursor-default'
                    }`}
                  >
                    <span
                      className="text-[10px] font-mono font-semibold uppercase tracking-wider"
                      style={{ color: hp.darkSurfaceSecondary }}
                    >
                      {item.tag ? `#${item.tag}` : en ? 'Featured' : 'Pilihan'}
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-white leading-snug line-clamp-3">
                        {item.title}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>
    );
  }

  // 3. Split Typography + Organic/Geometric Art (Ref: Uppercase tracked eyebrow, crisp left stacked type + CTA, painterly blob + hatch circle + rotated diamond + halftone dot matrix on open canvas)
  if (heroStyle === 'split-typography-art') {
    const hatchId = `ml-hatch-${paletteId}-${isDark ? 'd' : 'l'}`;
    const washGradId = `ml-wash-${paletteId}-${isDark ? 'd' : 'l'}`;
    const dotsId = `ml-dots-${paletteId}-${isDark ? 'd' : 'l'}`;

    return (
      <section
        className={`grid ${
          compactMobile
            ? 'grid-cols-1 gap-5 mb-6'
            : 'grid-cols-1 md:grid-cols-12 gap-6 lg:gap-10 items-center mb-10'
        }`}
      >
        <div className={`${compactMobile ? '' : 'md:col-span-6 py-2'} flex flex-col justify-center`}>
          {showKicker && cleanKicker && (
            <p
              className="text-[11px] font-bold uppercase tracking-[0.14em] mb-3.5"
              style={{ color: hp.primaryText }}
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
              compactMobile
                ? 'text-2xl'
                : 'text-3xl sm:text-4xl lg:text-[3.1rem]'
            } font-bold tracking-[-0.03em] leading-[1.05] text-balance ${baseTextPrimary}`}
          >
            <span>{parts.before}</span>
            <span style={{ color: hp.primaryText }}>{parts.keyword}</span>
            <span>{parts.after}</span>
          </HeroHeadingTag>
          {cleanDesc && (
            <p
              className={`mt-4 ${
                compactMobile ? 'text-sm' : 'text-base sm:text-lg'
              } leading-relaxed max-w-xl ${baseTextSecondary}`}
            >
              {cleanDesc}
            </p>
          )}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {onScrollToFeed && (
              <button
                type="button"
                onClick={triggerFeedScroll}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-semibold transition-opacity hover:opacity-90"
                style={{ backgroundColor: hp.primary, color: hp.onPrimaryText }}
              >
                <span>{en ? "Let's Explore" : 'Jelajahi Tulisan'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            <span className={`text-xs ${baseMuted}`}>
              {cleanAuthor}
              {totalNotesCount > 0
                ? ` · ${totalNotesCount} ${en ? 'articles' : 'catatan'}`
                : ''}
            </span>
          </div>
        </div>

        <div
          className={`${
            compactMobile ? 'min-h-[180px]' : 'md:col-span-6 min-h-[240px] sm:min-h-[290px]'
          } relative flex items-center justify-center overflow-visible`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 420 300" className="w-full h-full max-h-[300px]" fill="none">
            <defs>
              <linearGradient id={washGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={hp.primary} stopOpacity={isDark ? '0.68' : '0.78'} />
                <stop offset="60%" stopColor={hp.secondary} stopOpacity={isDark ? '0.32' : '0.22'} />
                <stop offset="100%" stopColor={hp.primary} stopOpacity="0.06" />
              </linearGradient>
              <pattern
                id={hatchId}
                width="10"
                height="10"
                patternTransform="rotate(42 0 0)"
                patternUnits="userSpaceOnUse"
              >
                <line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="10"
                  stroke={hp.secondary}
                  strokeWidth="4.2"
                  strokeOpacity={isDark ? '0.75' : '0.65'}
                />
              </pattern>
              <pattern id={dotsId} width="12" height="12" patternUnits="userSpaceOnUse">
                <circle cx="3" cy="3" r="1.8" fill={hp.primary} fillOpacity="0.58" />
              </pattern>
            </defs>

            {/* Halftone dot matrix corner */}
            <rect x="275" y="180" width="120" height="84" fill={`url(#${dotsId})`} />

            {/* Painterly organic cloud wash */}
            <path
              d="M92 146C74 114 96 76 138 68C164 62 184 36 226 30C274 24 316 44 338 78C360 112 372 152 344 186C314 224 258 228 212 214C162 200 112 180 92 146Z"
              fill={`url(#${washGradId})`}
            />

            {/* Diagonal hatch-striped circle */}
            <circle cx="176" cy="202" r="76" fill={`url(#${hatchId})`} />

            {/* Rotated translucent geometric diamond */}
            <rect
              x="252"
              y="72"
              width="58"
              height="58"
              rx="6"
              transform="rotate(42 252 72)"
              fill={hp.secondary}
              fillOpacity="0.48"
            />

            {/* Bold sweeping geometric ring arc */}
            <circle
              cx="326"
              cy="144"
              r="34"
              stroke={hp.primary}
              strokeWidth="10"
              strokeDasharray="135 90"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </section>
    );
  }

  // 4. High-Contrast Minimalist Dark Statement (Ref: Pure deep obsidian canvas, Urbanist 300 Light vs 800 ExtraBold cadence)
  if (heroStyle === 'minimalist-dark-statement') {
    return (
      <section
        className={`rounded-2xl border border-slate-800 bg-[#05070b] text-white ${
          compactMobile ? 'p-6 mb-6' : 'p-8 sm:p-12 lg:p-16 mb-10'
        }`}
      >
        <div className="max-w-3xl">
          {showKicker && cleanKicker && (
            <p
              className="text-xs font-medium tracking-wide mb-5"
              style={{ color: hp.darkSurfaceSecondary }}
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
              compactMobile
                ? 'text-[1.75rem]'
                : 'text-3xl sm:text-5xl lg:text-[3.4rem]'
            } tracking-[-0.02em] leading-[1.08] text-balance text-slate-300`}
          >
            <span className="font-light">{parts.before}</span>
            <span className="font-extrabold text-white">{parts.keyword}</span>
            <span className="font-light">{parts.after}</span>
          </HeroHeadingTag>
          {cleanDesc && (
            <p
              style={{ fontFamily: resolvedFont }}
              className={`mt-6 ${
                compactMobile ? 'text-sm' : 'text-base sm:text-lg'
              } font-light text-slate-400 leading-relaxed max-w-2xl`}
            >
              {cleanDesc}
            </p>
          )}
          <div className="mt-7 flex flex-wrap items-center gap-4 text-xs">
            <span className="font-semibold tracking-wide" style={{ color: hp.darkSurfaceSecondary }}>
              — {cleanAuthor}
            </span>
            {onScrollToFeed && (
              <button
                type="button"
                onClick={triggerFeedScroll}
                className="text-slate-300 hover:text-white underline underline-offset-4 transition-colors"
              >
                {en ? 'Read notes' : 'Baca tulisan'} →
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  // 5. Typographic Poster Frame (Ref: Crisp 1px poster border, giant stacked tight Bricolage Grotesque, calm subtitle, accent arrow link)
  if (heroStyle === 'typographic-poster-frame') {
    const stackedLines =
      heroHighlight && heroHighlight.trim()
        ? [parts.before.trim(), parts.keyword.trim(), parts.after.trim()].filter(Boolean)
        : splitBoldDisplayLines(cleanTitle, 3);

    return (
      <section className={compactMobile ? 'mb-6' : 'mb-10'}>
        <div
          className={`rounded-xl border ${
            isDark ? 'border-slate-700 bg-slate-950/75' : 'border-slate-300 bg-white'
          } ${compactMobile ? 'p-6' : 'p-8 sm:p-12 lg:p-16'}`}
        >
          {showKicker && cleanKicker && (
            <p className={`text-xs font-semibold tracking-wide mb-5 ${baseMuted}`}>{cleanKicker}</p>
          )}

          <HeroHeadingTag
              targetSlug={heroTitleTargetSlug}
              targetTitle={heroTitleTargetNoteTitle}
              baseUrl={baseUrl}
              onOpenNote={onOpenNote}
              en={en}
            style={{ fontFamily: resolvedFont }}
            className={`${
              compactMobile
                ? 'text-[2.1rem]'
                : 'text-4xl sm:text-6xl lg:text-[4.25rem]'
            } font-extrabold tracking-[-0.04em] leading-[0.95] max-w-4xl ${baseTextPrimary}`}
          >
            {stackedLines.map((line, i) => {
              const isLast = i === stackedLines.length - 1;
              return (
                <span
                  key={`${line}-${i}`}
                  className="block"
                  style={isLast ? { color: hp.secondaryText } : undefined}
                >
                  {line}
                </span>
              );
            })}
          </HeroHeadingTag>

          {cleanDesc && (
            <p
              className={`mt-7 ${
                compactMobile ? 'text-sm' : 'text-base sm:text-lg'
              } leading-relaxed max-w-xl ${baseTextSecondary}`}
            >
              {cleanDesc}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-5">
            {onScrollToFeed ? (
              <button
                type="button"
                onClick={triggerFeedScroll}
                className="inline-flex items-center gap-2 text-sm font-semibold hover:underline underline-offset-4"
                style={{ color: hp.primaryText }}
              >
                <span>{en ? 'See recent writing' : 'Lihat tulisan terbaru'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <span className="inline-flex items-center gap-2 text-sm font-semibold" style={{ color: hp.primaryText }}>
                <span>{en ? 'See recent writing' : 'Lihat tulisan terbaru'}</span>
                <ArrowRight className="w-4 h-4" />
              </span>
            )}
          </div>
        </div>

        <div className={`mt-2 flex items-center justify-end text-[11px] ${baseMuted}`}>
          <span>
            {cleanAuthor} · {totalNotesCount > 0 ? `${totalNotesCount} ${en ? 'notes' : 'catatan'}` : 'Mind Log'}
          </span>
        </div>
      </section>
    );
  }

  // 6. Inline Media & Doodle Accent (Ref: Centered expressive type with 2 inline rounded mini visual tiles + smooth curved loop-arrow SVG doodle)
  if (heroStyle === 'inline-media-doodle') {
    return (
      <section
        className={`rounded-2xl border ${baseBorder} text-center flex flex-col items-center ${
          compactMobile ? 'p-5 mb-6' : 'p-7 sm:p-12 lg:p-14 mb-10'
        }`}
        style={{ background: hp.gradientBackdrop }}
      >
        {showKicker && cleanKicker && (
          <p className={`text-xs font-medium mb-4 ${baseMuted}`}>{cleanKicker}</p>
        )}

        <HeroHeadingTag
              targetSlug={heroTitleTargetSlug}
              targetTitle={heroTitleTargetNoteTitle}
              baseUrl={baseUrl}
              onOpenNote={onOpenNote}
              en={en}
          style={{ fontFamily: resolvedFont }}
          className={`${
            compactMobile
              ? 'text-[1.75rem]'
              : 'text-3xl sm:text-5xl lg:text-[3.45rem]'
          } font-bold tracking-[-0.03em] leading-[1.2] text-balance max-w-4xl ${baseTextPrimary}`}
        >
          <span>{parts.before}</span>

          {/* Inline mini visual tiles cluster */}
          <span
            aria-hidden="true"
            className="inline-flex items-center gap-1 align-middle mx-2 px-1.5 py-1 rounded-xl border bg-white/95 dark:bg-slate-900/95 shadow-xs"
            style={{ borderColor: hp.highlightBorder }}
          >
            <span
              className="w-4 h-4 sm:w-5 sm:h-5 rounded-md inline-block"
              style={{ backgroundColor: hp.primary }}
            />
            <span
              className="w-4 h-4 sm:w-5 sm:h-5 rounded-full inline-block"
              style={{ backgroundColor: hp.secondary }}
            />
            <span
              className="w-3 h-4 sm:w-3.5 sm:h-5 rounded-sm inline-block border"
              style={{ borderColor: hp.primary, backgroundColor: hp.highlightBg }}
            />
          </span>

          {/* Hand-drawn curved loop-arrow doodle */}
          <span aria-hidden="true" className="inline-flex items-center align-middle mx-1.5">
            <svg
              viewBox="0 0 64 28"
              className={compactMobile ? 'w-10 h-5' : 'w-14 h-7'}
              fill="none"
            >
              <path
                d="M4 22C13 8 28 5 35 12C40 17 34 24 28 21C22 18 27 8 42 10C49 11 54 14 59 17"
                stroke={hp.secondary}
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M52 11L60 17L51 21"
                stroke={hp.secondary}
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>

          <span style={{ color: hp.primaryText }}>{parts.keyword}</span>

          {/* Second inline rounded visual emblem */}
          <span
            aria-hidden="true"
            className="inline-flex items-center justify-center align-middle mx-2 px-2.5 py-1 rounded-xl border shadow-xs"
            style={{
              backgroundColor: hp.secondary,
              borderColor: hp.highlightBorder,
              color: hp.onSecondaryText,
            }}
          >
            <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
          </span>

          <span>{parts.after}</span>
        </HeroHeadingTag>

        {cleanDesc && (
          <p
            className={`mt-5 ${
              compactMobile ? 'text-sm' : 'text-base sm:text-lg'
            } leading-relaxed max-w-2xl ${baseTextSecondary}`}
          >
            {cleanDesc}
          </p>
        )}

        {topTags.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs">
            {topTags.slice(0, 4).map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => onSelectTag?.(tag)}
                className={`px-2.5 py-1 rounded-md border font-mono transition-colors ${
                  selectedTag === tag
                    ? 'font-semibold'
                    : `${baseBorder} bg-white/75 dark:bg-slate-900/75 ${baseMuted}`
                }`}
                style={
                  selectedTag === tag
                    ? {
                        backgroundColor: hp.highlightBg,
                        borderColor: hp.highlightBorder,
                        color: hp.highlightText,
                      }
                    : undefined
                }
              >
                #{tag}
              </button>
            ))}
          </div>
        )}
      </section>
    );
  }

  // 7. Centered Stack (Ref: 1px framed architectural stage, centered uppercase tracked kicker box, 3-line balanced display, calm subtitle, dual CTAs, subtle companion topics)
  if (heroStyle === 'centered-stack') {
    const stackedLines =
      heroHighlight && heroHighlight.trim()
        ? [parts.before.trim(), parts.keyword.trim(), parts.after.trim()].filter(Boolean)
        : splitBoldDisplayLines(cleanTitle, 3);

    return (
      <section
        className={`rounded-2xl border ${
          isDark ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200 bg-white'
        } text-center flex flex-col items-center ${
          compactMobile ? 'p-6 mb-6' : 'p-8 sm:p-12 lg:p-14 mb-10'
        }`}
      >
        {showKicker && cleanKicker && (
          <p
            className="text-[11px] font-semibold uppercase tracking-[0.14em] px-3.5 py-1 rounded-md border mb-5"
            style={{
              backgroundColor: hp.highlightBg,
              borderColor: hp.highlightBorder,
              color: hp.highlightText,
            }}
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
            compactMobile
              ? 'text-[1.75rem]'
              : 'text-3xl sm:text-5xl lg:text-[3.35rem]'
          } font-bold tracking-[-0.03em] leading-[1.06] text-balance max-w-3xl ${baseTextPrimary}`}
        >
          {stackedLines.map((line, i) => (
            <span
              key={`${line}-${i}`}
              className="block"
              style={
                i === stackedLines.length - 1 ? { color: hp.primaryText } : undefined
              }
            >
              {line}
            </span>
          ))}
        </HeroHeadingTag>

        {cleanDesc && (
          <p
            className={`mt-5 ${
              compactMobile ? 'text-sm' : 'text-base sm:text-lg'
            } leading-relaxed max-w-xl ${baseTextSecondary}`}
          >
            {cleanDesc}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {onScrollToFeed && (
            <button
              type="button"
              onClick={triggerFeedScroll}
              className="px-5 py-2.5 rounded-lg text-xs font-semibold transition-opacity hover:opacity-90"
              style={{ backgroundColor: hp.primary, color: hp.onPrimaryText }}
            >
              {en ? 'Start Reading' : 'Mulai Membaca'}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (onSelectTag && topTags[0]) {
                onSelectTag(selectedTag === topTags[0] ? '' : topTags[0]);
              } else {
                triggerFeedScroll();
              }
            }}
            className={`px-5 py-2.5 rounded-lg text-xs font-semibold border ${baseBorder} ${baseTextPrimary} hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors`}
          >
            {topTags[0] ? `#${topTags[0]}` : cleanAuthor}
          </button>
        </div>

        {(topTags.length > 0 || cleanAuthor) && (
          <div className="mt-7 pt-5 border-t border-slate-100 dark:border-slate-800/80 w-full max-w-2xl flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <span>{cleanAuthor}</span>
            {totalNotesCount > 0 && (
              <span>
                {totalNotesCount} {en ? 'notes' : 'catatan'}
              </span>
            )}
            {topTags.slice(0, 3).map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => onSelectTag?.(tag)}
                className="font-mono hover:underline"
              >
                #{tag}
              </button>
            ))}
          </div>
        )}
      </section>
    );
  }

  // 8. Gradient Backdrop + Search Context (Ref: Rich deep organic mesh gradient, crisp white display typography, active topic tabs + integrated search + underlined trending tags)
  if (heroStyle === 'gradient-backdrop-search') {
    const dotPatternId = `ml-mesh-dots-${paletteId}`;
    return (
      <section
        className={`relative overflow-hidden rounded-2xl text-white ${
          compactMobile ? 'p-5 mb-6 space-y-4' : 'p-6 sm:p-10 lg:p-12 mb-8 space-y-6'
        }`}
        style={{ background: hp.vividMeshBackdrop }}
      >
        {/* Subtle dot texture on right edge echoing contemporary creative search backdrop */}
        <svg
          aria-hidden="true"
          className="absolute right-0 top-0 bottom-0 w-44 h-full opacity-20 pointer-events-none"
          fill="none"
        >
          <defs>
            <pattern id={dotPatternId} width="14" height="14" patternUnits="userSpaceOnUse">
              <rect x="2" y="2" width="5" height="5" rx="1" fill="#ffffff" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${dotPatternId})`} />
        </svg>

        <div className="relative z-10 max-w-3xl">
          {showKicker && cleanKicker && (
            <p className="text-xs font-semibold tracking-wide text-white/85 mb-3">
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
              compactMobile
                ? 'text-2xl'
                : 'text-3xl sm:text-4xl lg:text-[3.15rem]'
            } font-extrabold tracking-[-0.03em] leading-[1.06] text-balance text-white`}
          >
            {cleanTitle}
          </HeroHeadingTag>
          {cleanDesc && (
            <p
              className={`mt-3.5 ${
                compactMobile ? 'text-sm' : 'text-base sm:text-lg'
              } leading-relaxed max-w-2xl text-white/85`}
            >
              {cleanDesc}
            </p>
          )}
        </div>

        {/* Category / Topic Filter Tabs */}
        <div className="relative z-10 flex flex-wrap items-center gap-5 text-xs sm:text-sm font-semibold">
          <button
            type="button"
            onClick={() => onSelectTag?.('')}
            className={`pb-1.5 border-b-2 transition-colors ${
              !selectedTag ? 'text-white' : 'text-white/75 hover:text-white border-transparent'
            }`}
            style={!selectedTag ? { borderBottomColor: hp.darkSurfaceSecondary } : undefined}
          >
            {en ? 'All Notes' : 'Semua'}
          </button>
          {topTags.slice(0, 4).map((tag) => {
            const active = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => onSelectTag?.(active ? '' : tag)}
                className={`pb-1.5 border-b-2 transition-colors ${
                  active ? 'text-white' : 'text-white/75 hover:text-white border-transparent'
                }`}
                style={active ? { borderBottomColor: hp.darkSurfaceSecondary } : undefined}
              >
                #{tag}
              </button>
            );
          })}
        </div>

        {searchSlot && <div className="relative z-10">{searchSlot}</div>}

        {topTags.length > 0 && (
          <div className="relative z-10 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-white/85">
            <span className="font-medium text-white/75">
              {en ? 'Popular:' : 'Populer:'}
            </span>
            {topTags.slice(0, 4).map((tag, idx) => (
              <span key={tag} className="inline-flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onSelectTag?.(tag)}
                  className="underline underline-offset-4 hover:text-white font-medium"
                >
                  #{tag}
                </button>
                {idx < Math.min(topTags.length, 4) - 1 && (
                  <span aria-hidden="true" className="text-white/45">
                    ·
                  </span>
                )}
              </span>
            ))}
          </div>
        )}
      </section>
    );
  }

  // 9. Bold Display Block (Ref: Condensed athletic uppercase stack on saturated gradient panel, crisp white rectangular CTA, dark contrast companion strip)
  if (heroStyle === 'bold-display-block') {
    const customHighlight = (heroHighlight || '').trim();
    const lines = customHighlight
      ? [parts.before.trim(), parts.keyword.trim(), parts.after.trim()].filter(Boolean)
      : splitBoldDisplayLines(cleanTitle, 3);
    const accentIdx = customHighlight
      ? Math.max(0, lines.findIndex((l) => l.toLowerCase() === customHighlight.toLowerCase()))
      : lines.length - 1;

    return (
      <section
        className={`relative overflow-hidden rounded-2xl text-white ${
          compactMobile ? 'p-5 mb-6' : 'p-6 sm:p-10 lg:p-12 mb-10'
        }`}
        style={{
          background: `linear-gradient(135deg, ${hp.vividPrimaryDeep} 0%, ${hp.primary} 58%, ${hp.vividSecondaryDeep} 100%)`,
        }}
      >
        <div
          className={`grid ${
            compactMobile ? 'grid-cols-1 gap-5' : 'grid-cols-1 lg:grid-cols-12 gap-8 items-end'
          }`}
        >
          <div className={compactMobile ? '' : 'lg:col-span-8'}>
            {showKicker && cleanKicker && (
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/85 mb-4">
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
                compactMobile
                  ? 'text-[2.25rem]'
                  : 'text-4xl sm:text-6xl lg:text-[4.5rem]'
              } font-extrabold uppercase tracking-[0.01em] leading-[0.92] space-y-1`}
            >
              {lines.map((line, i) => {
                const isHighlightedLine = i === accentIdx;
                return (
                  <span
                    key={`${line}-${i}`}
                    className={`block w-fit ${
                      isHighlightedLine ? 'px-3 py-0.5 rounded-md' : 'text-white'
                    }`}
                    style={
                      isHighlightedLine
                        ? {
                            backgroundColor: hp.secondary,
                            color: hp.onSecondaryText,
                          }
                        : undefined
                    }
                  >
                    {line}
                  </span>
                );
              })}
            </HeroHeadingTag>

            {cleanDesc && (
              <p
                className={`mt-5 ${
                  compactMobile ? 'text-sm' : 'text-base sm:text-lg'
                } leading-relaxed max-w-xl text-white/90`}
              >
                {cleanDesc}
              </p>
            )}

            {onScrollToFeed && (
              <div className="mt-6">
                <button
                  type="button"
                  onClick={triggerFeedScroll}
                  className="px-5 py-2.5 rounded-md bg-white text-slate-900 hover:bg-slate-100 text-xs font-extrabold uppercase tracking-wider transition-colors"
                >
                  {en ? 'Explore All Notes' : 'Lihat Semua Catatan'}
                </button>
              </div>
            )}
          </div>

          {!compactMobile && (
            <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
              <div className="rounded-xl bg-slate-950/35 backdrop-blur-sm border border-white/15 p-4">
                <p
                  className="text-[11px] font-bold uppercase tracking-wider"
                  style={{ color: hp.darkSurfaceSecondary }}
                >
                  {cleanAuthor}
                </p>
                <p className="mt-1 text-xs text-white/85 leading-relaxed">
                  {totalNotesCount > 0
                    ? en
                      ? `${totalNotesCount} curated notes & personal reflections.`
                      : `${totalNotesCount} catatan terkurasi & refleksi pribadi.`
                    : en
                    ? 'High-impact typography & clean reading flow.'
                    : 'Tipografi tegas & alur baca yang fokus.'}
                </p>
              </div>

              {topTags.length > 0 && (
                <div className="rounded-xl bg-white/95 text-slate-900 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    {en ? 'Featured Topics' : 'Topik Utama'}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {topTags.slice(0, 3).map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => onSelectTag?.(tag)}
                        className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-[11px] font-mono font-semibold text-slate-800"
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    );
  }

  // 10. USA University (Collegiate Shield Crest, Varsity Graduate + Ivy Libre Baskerville, Double-Rule Campus Frame & Campus Dispatch)
  if (heroStyle === 'usa-university') {
    const dispatchNotes =
      recentNoteTitles.length > 0
        ? recentNoteTitles.slice(0, 2)
        : [
            {
              title: en ? 'Foundations of Systems & Notes' : 'Fondasi Sistem & Catatan Riset',
              slug: '',
              tag: en ? 'research' : 'riset',
            },
            {
              title: en ? 'Campus Monograph & Field Logs' : 'Monograf Kampus & Arsip Lapangan',
              slug: '',
              tag: en ? 'archive' : 'arsip',
            },
          ];

    return (
      <section
        className={`relative overflow-hidden rounded-2xl border-2 transition-colors ${
          compactMobile ? 'mb-6' : 'mb-10'
        }`}
        style={{
          backgroundColor: isDark ? '#0B1222' : '#FCFBF7',
          borderColor: isDark ? 'rgba(148, 163, 184, 0.28)' : 'rgba(15, 23, 42, 0.18)',
        }}
      >
        {/* Top Varsity Dual-Tone Stripe */}
        <div
          className="h-2 w-full"
          style={{
            background: `linear-gradient(90deg, ${hp.primary} 0%, ${hp.primary} 68%, ${hp.secondary} 68%, ${hp.secondary} 100%)`,
          }}
        />

        {/* Inner Double-Rule Collegiate Frame */}
        <div
          className={`${compactMobile ? 'p-4 m-2' : 'p-6 sm:p-8 lg:p-10 m-2.5 sm:m-3'} rounded-xl border`}
          style={{
            borderColor: isDark ? 'rgba(148, 163, 184, 0.16)' : 'rgba(15, 23, 42, 0.1)',
          }}
        >
          <div
            className={`grid ${
              compactMobile ? 'grid-cols-1 gap-5' : 'grid-cols-1 lg:grid-cols-12 gap-8 items-center'
            }`}
          >
            <div className={compactMobile ? '' : 'lg:col-span-8'}>
              {/* Collegiate Crest + Campus Eyebrow */}
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <div
                  className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md border"
                  style={{
                    backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : '#ffffff',
                    borderColor: hp.subtleBorder,
                  }}
                >
                  {/* Collegiate Shield Crest SVG */}
                  <svg
                    viewBox="0 0 24 26"
                    className="w-4 h-4 shrink-0"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M3 3.5C3 2.67 3.67 2 4.5 2H19.5C20.33 2 21 2.67 21 3.5V12.5C21 18.2 16.9 22.3 12 24C7.1 22.3 3 18.2 3 12.5V3.5Z"
                      fill={hp.primary}
                      stroke={hp.secondary}
                      strokeWidth="1.6"
                    />
                    <path
                      d="M7.5 8.5H16.5M7.5 12H16.5M12 8.5V17"
                      stroke="#ffffff"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span
                    className="text-[10px] font-bold uppercase tracking-[0.18em]"
                    style={{
                      fontFamily: 'var(--font-collegiate)',
                      color: hp.primaryText,
                    }}
                  >
                    {cleanAuthor}
                  </span>
                </div>

                {showKicker && cleanKicker && (
                  <span
                    className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${baseMuted}`}
                    style={{ fontFamily: 'var(--font-ivy)' }}
                  >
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
                  compactMobile
                    ? 'text-[1.65rem]'
                    : 'text-3xl sm:text-[2.75rem] lg:text-[3.25rem]'
                } font-bold tracking-[0.015em] leading-[1.1] text-balance ${baseTextPrimary}`}
              >
                <span>{parts.before}</span>
                {parts.keyword && (
                  <span
                    className="inline-block px-2.5 py-0.5 mx-1 rounded-sm border-b-[3px] align-baseline"
                    style={{
                      backgroundColor: hp.primary,
                      color: hp.onPrimaryText,
                      borderBottomColor: hp.secondary,
                    }}
                  >
                    {parts.keyword}
                  </span>
                )}
                <span>{parts.after}</span>
              </HeroHeadingTag>

              {cleanDesc && (
                <p
                  style={{ fontFamily: 'var(--font-ivy)' }}
                  className={`mt-4 ${
                    compactMobile ? 'text-[13px]' : 'text-sm sm:text-base'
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
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md text-xs font-bold uppercase tracking-[0.14em] border-b-2 transition-transform hover:-translate-y-0.5"
                    style={{
                      fontFamily: 'var(--font-collegiate)',
                      backgroundColor: hp.primary,
                      color: hp.onPrimaryText,
                      borderBottomColor: hp.secondary,
                    }}
                  >
                    <span>{en ? 'Read Campus Archive' : 'Buka Arsip Catatan'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md border text-[11px] font-semibold uppercase tracking-[0.12em] ${baseBorder} ${baseMuted}`}
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  <BookOpen className="w-3.5 h-3.5" style={{ color: hp.secondaryText }} />
                  <span>
                    {en
                      ? `VOL. ${Math.max(1, totalNotesCount)} · MONOGRAPHS`
                      : `VOL. ${Math.max(1, totalNotesCount)} · MONOGRAF`}
                  </span>
                </span>
              </div>
            </div>

            {!compactMobile && (
              <aside
                className="lg:col-span-4 rounded-xl border overflow-hidden"
                style={{
                  backgroundColor: isDark ? 'rgba(15, 23, 42, 0.85)' : '#FFFFFF',
                  borderColor: isDark ? 'rgba(148, 163, 184, 0.22)' : 'rgba(15, 23, 42, 0.14)',
                }}
              >
                <div
                  className="px-4 py-2.5 flex items-center justify-between border-b"
                  style={{
                    backgroundColor: hp.primary,
                    color: hp.onPrimaryText,
                    borderBottomColor: hp.secondary,
                  }}
                >
                  <span
                    className="text-[11px] font-bold uppercase tracking-[0.16em]"
                    style={{ fontFamily: 'var(--font-collegiate)' }}
                  >
                    {en ? 'Campus Dispatch' : 'Jurnal Kampus'}
                  </span>
                  <span
                    className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-sm"
                    style={{
                      backgroundColor: hp.secondary,
                      color: hp.onSecondaryText,
                    }}
                  >
                    {en ? 'HONORS' : 'EDISI'}
                  </span>
                </div>

                <div className="p-4 space-y-3">
                  {dispatchNotes.map((item, idx) => (
                    <button
                      key={`${item.title}-${idx}`}
                      type="button"
                      disabled={!item.slug || !onOpenNote}
                      onClick={() => item.slug && onOpenNote?.(item.slug)}
                      className={`w-full text-left flex items-start gap-2.5 pb-2.5 border-b last:border-b-0 last:pb-0 transition-opacity ${
                        isDark ? 'border-slate-800' : 'border-slate-200/80'
                      } ${item.slug && onOpenNote ? 'hover:opacity-80 cursor-pointer' : 'cursor-default'}`}
                    >
                      <span
                        className="text-[11px] font-bold pt-0.5 shrink-0"
                        style={{
                          fontFamily: 'var(--font-collegiate)',
                          color: hp.secondaryText,
                        }}
                      >
                        0{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`text-xs font-bold leading-snug line-clamp-2 ${baseTextPrimary}`}
                          style={{ fontFamily: 'var(--font-ivy)' }}
                        >
                          {item.title}
                        </p>
                        {item.tag && (
                          <span className={`mt-1 inline-block text-[10px] font-mono ${baseMuted}`}>
                            #{item.tag}
                          </span>
                        )}
                      </div>
                    </button>
                  ))}

                  {topTags.length > 0 && (
                    <div
                      className={`pt-2.5 border-t ${
                        isDark ? 'border-slate-800' : 'border-slate-200/80'
                      }`}
                    >
                      <p
                        className={`text-[10px] font-bold uppercase tracking-[0.14em] mb-1.5 ${baseMuted}`}
                        style={{ fontFamily: 'var(--font-collegiate)' }}
                      >
                        {en ? 'Departments' : 'Departemen / Topik'}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {topTags.slice(0, 3).map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => onSelectTag?.(tag)}
                            className={`px-2 py-0.5 rounded-sm border text-[10px] font-mono font-semibold transition-colors ${
                              selectedTag === tag
                                ? 'ml-accent-bg border-transparent'
                                : isDark
                                ? 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                                : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400'
                            }`}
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

  // 11. USA Church (Sanctuary Arch Crest, Monumental Cinzel & Cormorant Garamond, Sunday Bulletin Strip)
  if (heroStyle === 'usa-church') {
    const bulletinNotes =
      recentNoteTitles.length > 0
        ? recentNoteTitles.slice(0, 2)
        : [
            {
              title: en ? 'Sunday Grace & Quiet Reflections' : 'Renungan Minggu & Refleksi Teduh',
              slug: '',
              tag: en ? 'grace' : 'renungan',
            },
            {
              title: en ? 'Community Fellowship & Notes' : 'Catatan Persekutuan & Pelayanan',
              slug: '',
              tag: en ? 'fellowship' : 'komunitas',
            },
          ];

    return (
      <section
        className={`relative overflow-hidden rounded-2xl border transition-colors ${
          compactMobile ? 'p-5 mb-6' : 'p-6 sm:p-10 lg:p-12 mb-10'
        }`}
        style={{
          backgroundColor: isDark ? '#0B101B' : '#FBF9F4',
          borderColor: isDark ? 'rgba(148, 163, 184, 0.24)' : 'rgba(120, 113, 108, 0.22)',
          backgroundImage: isDark
            ? `radial-gradient(ellipse at top, ${hp.subtleSurface} 0%, transparent 65%)`
            : `radial-gradient(ellipse at top, ${hp.subtleSurface} 0%, transparent 68%)`,
        }}
      >
        <div className="max-w-3xl mx-auto text-center">
          {/* Sanctuary Arch Crest & Hairline Divider */}
          <div className="flex items-center justify-center gap-3 mb-4">
            <span
              className="h-px flex-1 max-w-[72px]"
              style={{ backgroundColor: hp.subtleBorder }}
            />
            <div
              className="inline-flex items-center justify-center w-10 h-11 rounded-t-full rounded-b-md border"
              style={{
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : '#FFFFFF',
                borderColor: hp.subtleBorder,
              }}
            >
              <svg
                viewBox="0 0 24 28"
                className="w-5 h-6"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M4 25V12C4 6.8 7.58 3 12 3C16.42 3 20 6.8 20 12V25"
                  stroke={hp.secondaryText}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <path
                  d="M12 7.5V20.5M8.2 12H15.8"
                  stroke={hp.primaryText}
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <span
              className="h-px flex-1 max-w-[72px]"
              style={{ backgroundColor: hp.subtleBorder }}
            />
          </div>

          {/* Sanctuary Eyebrow */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-3">
            <span
              className="text-[11px] font-bold uppercase tracking-[0.22em]"
              style={{
                fontFamily: 'var(--font-chapel)',
                color: hp.primaryText,
              }}
            >
              {cleanAuthor}
            </span>
            {showKicker && cleanKicker && (
              <>
                <span aria-hidden="true" style={{ color: hp.secondaryText }}>
                  ·
                </span>
                <span
                  className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${baseMuted}`}
                  style={{ fontFamily: 'var(--font-sacred)' }}
                >
                  {cleanKicker}
                </span>
              </>
            )}
          </div>

          {/* Monumental Sanctuary Title */}
          <HeroHeadingTag
              targetSlug={heroTitleTargetSlug}
              targetTitle={heroTitleTargetNoteTitle}
              baseUrl={baseUrl}
              onOpenNote={onOpenNote}
              en={en}
            style={{ fontFamily: resolvedFont }}
            className={`${
              compactMobile
                ? 'text-[1.7rem]'
                : 'text-3xl sm:text-5xl lg:text-[3.35rem]'
            } font-bold tracking-[0.03em] leading-[1.15] text-balance ${baseTextPrimary}`}
          >
            <span>{parts.before}</span>
            {parts.keyword && (
              <span
                className="inline-block px-3 py-0.5 mx-1 rounded-md border align-baseline"
                style={{
                  backgroundColor: hp.highlightBg,
                  borderColor: hp.highlightBorder,
                  color: hp.highlightText,
                }}
              >
                {parts.keyword}
              </span>
            )}
            <span>{parts.after}</span>
          </HeroHeadingTag>

          {/* Sacred Editorial Lead */}
          {cleanDesc && (
            <p
              style={{ fontFamily: 'var(--font-sacred)' }}
              className={`mt-4 mx-auto ${
                compactMobile ? 'text-base' : 'text-lg sm:text-xl'
              } font-medium leading-relaxed max-w-2xl ${baseTextSecondary}`}
            >
              {cleanDesc}
            </p>
          )}

          {/* Sanctuary Action Row */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {onScrollToFeed && (
              <button
                type="button"
                onClick={triggerFeedScroll}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-[0.16em] border transition-transform hover:-translate-y-0.5"
                style={{
                  fontFamily: 'var(--font-chapel)',
                  backgroundColor: hp.primary,
                  color: hp.onPrimaryText,
                  borderColor: hp.secondary,
                }}
              >
                <span>{en ? 'Read Reflections' : 'Baca Renungan & Catatan'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            <span
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-semibold ${baseBorder} ${baseMuted}`}
              style={{ fontFamily: 'var(--font-sacred)' }}
            >
              <Sparkles className="w-3.5 h-3.5" style={{ color: hp.secondaryText }} />
              <span>
                {en
                  ? `${Math.max(1, totalNotesCount)} Sanctuary Notes`
                  : `${Math.max(1, totalNotesCount)} Catatan & Renungan`}
              </span>
            </span>
          </div>
        </div>

        {/* Sunday Bulletin & Fellowship Strip */}
        {!compactMobile && (
          <div
            className="mt-8 pt-6 border-t grid grid-cols-1 md:grid-cols-12 gap-4"
            style={{
              borderColor: isDark ? 'rgba(148, 163, 184, 0.16)' : 'rgba(120, 113, 108, 0.18)',
            }}
          >
            <div
              className="md:col-span-7 rounded-xl border p-4"
              style={{
                backgroundColor: isDark ? 'rgba(15, 23, 42, 0.72)' : 'rgba(255, 255, 255, 0.85)',
                borderColor: isDark ? 'rgba(148, 163, 184, 0.18)' : 'rgba(120, 113, 108, 0.16)',
              }}
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <span
                  className="text-[11px] font-bold uppercase tracking-[0.18em]"
                  style={{
                    fontFamily: 'var(--font-chapel)',
                    color: hp.primaryText,
                  }}
                >
                  {en ? 'Sunday Bulletin' : 'Buletin Minggu'}
                </span>
                <span
                  className={`text-[11px] italic ${baseMuted}`}
                  style={{ fontFamily: 'var(--font-sacred)' }}
                >
                  {en ? 'Latest Writings' : 'Tulisan Terbaru'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {bulletinNotes.map((item, idx) => (
                  <button
                    key={`${item.title}-${idx}`}
                    type="button"
                    disabled={!item.slug || !onOpenNote}
                    onClick={() => item.slug && onOpenNote?.(item.slug)}
                    className={`text-left rounded-lg border p-3 transition-colors ${
                      isDark
                        ? 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                        : 'border-stone-200/80 bg-white hover:border-stone-300'
                    } ${item.slug && onOpenNote ? 'cursor-pointer' : 'cursor-default'}`}
                  >
                    <p
                      className={`text-sm font-bold leading-snug line-clamp-2 ${baseTextPrimary}`}
                      style={{ fontFamily: 'var(--font-sacred)' }}
                    >
                      {item.title}
                    </p>
                    {item.tag && (
                      <span
                        className="mt-1.5 inline-block text-[10px] font-semibold uppercase tracking-wider"
                        style={{ color: hp.secondaryText }}
                      >
                        #{item.tag}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div
              className="md:col-span-5 rounded-xl border p-4 flex flex-col justify-between"
              style={{
                backgroundColor: isDark ? 'rgba(15, 23, 42, 0.72)' : 'rgba(255, 255, 255, 0.85)',
                borderColor: isDark ? 'rgba(148, 163, 184, 0.18)' : 'rgba(120, 113, 108, 0.16)',
              }}
            >
              <div>
                <p
                  className="text-[11px] font-bold uppercase tracking-[0.18em] mb-2.5"
                  style={{
                    fontFamily: 'var(--font-chapel)',
                    color: hp.primaryText,
                  }}
                >
                  {en ? 'Ministry & Topics' : 'Topik Pelayanan & Kajian'}
                </p>

                {topTags.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {topTags.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => onSelectTag?.(tag)}
                        className={`px-2.5 py-1 rounded-full border text-xs font-medium transition-colors ${
                          selectedTag === tag
                            ? 'ml-accent-bg border-transparent'
                            : isDark
                            ? 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                            : 'border-stone-200 bg-stone-50 text-stone-700 hover:border-stone-400'
                        }`}
                        style={{ fontFamily: 'var(--font-sacred)' }}
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p
                    className={`text-sm italic ${baseMuted}`}
                    style={{ fontFamily: 'var(--font-sacred)' }}
                  >
                    {en
                      ? 'Faith, reflection, and shared community archives.'
                      : 'Iman, renungan teduh, dan arsip catatan bersama.'}
                  </p>
                )}
              </div>

              <p
                className={`mt-3 pt-2.5 border-t text-xs italic ${
                  isDark ? 'border-slate-800' : 'border-stone-200/80'
                } ${baseMuted}`}
                style={{ fontFamily: 'var(--font-sacred)' }}
              >
                {en
                  ? 'Grace, truth, and thoughtful words gathered here.'
                  : 'Ruang teduh untuk merangkai hikmat dan catatan bermakna.'}
              </p>
            </div>
          </div>
        )}
      </section>
    );
  }

  // 12. USA Patriot Flag (Union Navy Star Canton, Old Glory Crimson & White Stripes, Oswald + Merriweather Broadside)
  if (heroStyle === 'usa-patriot-flag') {
    const unionNavy = '#0A3161';
    const flagRed = hp.isManualOverride ? hp.primary : '#B31942';
    const libertySilver = '#E2E8F0';
    const dispatchNotes =
      recentNoteTitles.length > 0
        ? recentNoteTitles.slice(0, 2)
        : [
            {
              title: en ? 'Chronicles of Liberty & Craft' : 'Kronik Kebebasan & Karya Nyata',
              slug: '',
              tag: en ? 'heritage' : 'sejarah',
            },
            {
              title: en ? 'Field Dispatches & Civic Notes' : 'Catatan Lapangan & Arsip Publik',
              slug: '',
              tag: en ? 'dispatch' : 'arsip',
            },
          ];

    return (
      <section
        className={`relative overflow-hidden rounded-2xl border-2 transition-colors ${
          compactMobile ? 'mb-6' : 'mb-10'
        }`}
        style={{
          backgroundColor: isDark ? '#071124' : '#FAF9F5',
          borderColor: isDark ? 'rgba(148, 163, 184, 0.28)' : 'rgba(10, 49, 97, 0.24)',
        }}
      >
        {/* Top Stars & Stripes Header Ribbon */}
        <div className="flex items-stretch h-3.5 w-full border-b border-slate-900/15 dark:border-white/10">
          <div
            className="px-3 flex items-center gap-1 shrink-0"
            style={{ backgroundColor: unionNavy }}
            aria-hidden="true"
          >
            {[0, 1, 2, 3, 4].map((starIdx) => (
              <svg key={starIdx} viewBox="0 0 12 12" className="w-2 h-2 fill-white">
                <path d="M6 0.6L7.55 4.05L11.3 4.48L8.5 7L9.28 10.7L6 8.84L2.72 10.7L3.5 7L0.7 4.48L4.45 4.05L6 0.6Z" />
              </svg>
            ))}
          </div>
          <div className="flex-1 flex flex-col">
            <div className="flex-1" style={{ backgroundColor: flagRed }} />
            <div className="flex-1 bg-white/95" />
            <div className="flex-1" style={{ backgroundColor: flagRed }} />
          </div>
        </div>

        <div className={compactMobile ? 'p-5' : 'p-6 sm:p-10 lg:p-11'}>
          <div
            className={`grid ${
              compactMobile ? 'grid-cols-1 gap-5' : 'grid-cols-1 lg:grid-cols-12 gap-8 items-center'
            }`}
          >
            <div className={compactMobile ? '' : 'lg:col-span-8'}>
              {/* Patriot Star Badge + Kicker */}
              <div className="flex flex-wrap items-center gap-2.5 mb-4">
                <span
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-[11px] font-bold uppercase tracking-[0.16em] text-white shadow-xs"
                  style={{
                    backgroundColor: unionNavy,
                    fontFamily: 'var(--font-patriot)',
                  }}
                >
                  <svg viewBox="0 0 12 12" className="w-2.5 h-2.5 fill-white shrink-0" aria-hidden="true">
                    <path d="M6 0.6L7.55 4.05L11.3 4.48L8.5 7L9.28 10.7L6 8.84L2.72 10.7L3.5 7L0.7 4.48L4.45 4.05L6 0.6Z" />
                  </svg>
                  <span>{cleanAuthor}</span>
                </span>

                {showKicker && cleanKicker && (
                  <span
                    className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em]"
                    style={{
                      color: isDark ? libertySilver : unionNavy,
                      fontFamily: 'var(--font-patriot)',
                    }}
                  >
                    <span style={{ color: flagRed }}>★</span>
                    <span>{cleanKicker}</span>
                    <span style={{ color: flagRed }}>★</span>
                  </span>
                )}
              </div>

              {/* Bold Patriot Broadside Headline */}
              <HeroHeadingTag
              targetSlug={heroTitleTargetSlug}
              targetTitle={heroTitleTargetNoteTitle}
              baseUrl={baseUrl}
              onOpenNote={onOpenNote}
              en={en}
                style={{ fontFamily: resolvedFont }}
                className={`${
                  compactMobile
                    ? 'text-[1.95rem]'
                    : 'text-3xl sm:text-5xl lg:text-[3.6rem]'
                } font-bold uppercase tracking-[0.02em] leading-[1.06] text-balance ${baseTextPrimary}`}
              >
                <span>{parts.before}</span>
                {parts.keyword && (
                  <span
                    className="inline-block px-3 py-0.5 mx-1 rounded-sm text-white border-b-[3px] align-baseline"
                    style={{
                      backgroundColor: flagRed,
                      borderBottomColor: unionNavy,
                    }}
                  >
                    {parts.keyword}
                  </span>
                )}
                <span>{parts.after}</span>
              </HeroHeadingTag>

              {/* Heritage Editorial Lead */}
              {cleanDesc && (
                <p
                  style={{ fontFamily: 'var(--font-heritage)' }}
                  className={`mt-4 ${
                    compactMobile ? 'text-[13px]' : 'text-sm sm:text-base'
                  } leading-relaxed max-w-2xl ${baseTextSecondary}`}
                >
                  {cleanDesc}
                </p>
              )}

              {/* Patriot CTA + Star Stripes Divider */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {onScrollToFeed && (
                  <button
                    type="button"
                    onClick={triggerFeedScroll}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm text-xs font-bold uppercase tracking-[0.16em] text-white border-b-[3px] transition-transform hover:-translate-y-0.5"
                    style={{
                      fontFamily: 'var(--font-patriot)',
                      backgroundColor: flagRed,
                      borderBottomColor: unionNavy,
                    }}
                  >
                    <span>{en ? 'Explore Liberty Archive' : 'Jelajahi Arsip Catatan'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-sm border text-[11px] font-bold uppercase tracking-[0.14em] ${baseBorder} ${baseMuted}`}
                  style={{ fontFamily: 'var(--font-patriot)' }}
                >
                  <span style={{ color: flagRed }}>★★★</span>
                  <span>
                    {en
                      ? `${Math.max(1, totalNotesCount)} DISPATCHES`
                      : `${Math.max(1, totalNotesCount)} ARSIP`}
                  </span>
                </span>
              </div>
            </div>

            {!compactMobile && (
              <aside
                className="lg:col-span-4 rounded-xl border overflow-hidden shadow-xs"
                style={{
                  backgroundColor: isDark ? 'rgba(15, 23, 42, 0.88)' : '#FFFFFF',
                  borderColor: isDark ? 'rgba(148, 163, 184, 0.22)' : 'rgba(10, 49, 97, 0.2)',
                }}
              >
                {/* Union Navy Canton Header with Stars */}
                <div
                  className="px-4 py-2.5 flex items-center justify-between text-white border-b-[3px]"
                  style={{
                    backgroundColor: unionNavy,
                    borderBottomColor: flagRed,
                  }}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] tracking-widest text-white/95" aria-hidden="true">
                      ★★★
                    </span>
                    <span
                      className="text-xs font-bold uppercase tracking-[0.16em]"
                      style={{ fontFamily: 'var(--font-patriot)' }}
                    >
                      {en ? 'Union Dispatch' : 'Arsip Utama'}
                    </span>
                  </div>
                  <span
                    className="px-1.5 py-0.5 rounded-xs text-[10px] font-bold uppercase tracking-wider text-white"
                    style={{ backgroundColor: flagRed, fontFamily: 'var(--font-patriot)' }}
                  >
                    USA
                  </span>
                </div>

                <div className="p-4 space-y-3">
                  {dispatchNotes.map((item, idx) => (
                    <button
                      key={`${item.title}-${idx}`}
                      type="button"
                      disabled={!item.slug || !onOpenNote}
                      onClick={() => item.slug && onOpenNote?.(item.slug)}
                      className={`w-full text-left flex items-start gap-2.5 pb-2.5 border-b last:border-b-0 last:pb-0 transition-opacity ${
                        isDark ? 'border-slate-800' : 'border-slate-200/80'
                      } ${item.slug && onOpenNote ? 'hover:opacity-80 cursor-pointer' : 'cursor-default'}`}
                    >
                      <span
                        className="text-xs font-bold pt-0.5 shrink-0"
                        style={{ color: flagRed, fontFamily: 'var(--font-patriot)' }}
                      >
                        ★ 0{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`text-xs font-bold leading-snug line-clamp-2 ${baseTextPrimary}`}
                          style={{ fontFamily: 'var(--font-heritage)' }}
                        >
                          {item.title}
                        </p>
                        {item.tag && (
                          <span className={`mt-1 inline-block text-[10px] font-mono ${baseMuted}`}>
                            #{item.tag}
                          </span>
                        )}
                      </div>
                    </button>
                  ))}

                  {topTags.length > 0 && (
                    <div
                      className={`pt-2.5 border-t ${
                        isDark ? 'border-slate-800' : 'border-slate-200/80'
                      }`}
                    >
                      <p
                        className={`text-[10px] font-bold uppercase tracking-[0.14em] mb-1.5 ${baseMuted}`}
                        style={{ fontFamily: 'var(--font-patriot)' }}
                      >
                        {en ? 'Featured Topics' : 'Topik Pilihan'}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {topTags.slice(0, 3).map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => onSelectTag?.(tag)}
                            className={`px-2 py-0.5 rounded-xs border text-[10px] font-mono font-semibold transition-colors ${
                              selectedTag === tag
                                ? 'text-white border-transparent'
                                : isDark
                                ? 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                                : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400'
                            }`}
                            style={
                              selectedTag === tag ? { backgroundColor: flagRed } : undefined
                            }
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

        {/* Bottom Flag Accent Hairline */}
        <div className="grid grid-cols-3 h-1.5 w-full">
          <div style={{ backgroundColor: unionNavy }} />
          <div className="bg-white/95" />
          <div style={{ backgroundColor: flagRed }} />
        </div>
      </section>
    );
  }

  // 13. Kemerdekaan Indonesia (Sang Saka Merah Putih, Emas Garuda, Bebas Neue & Lora Proklamasi)
  if (heroStyle === 'kemerdekaan-indonesia') {
    const merahMerdeka = hp.isManualOverride ? hp.primary : '#CE1126';
    const emasGaruda = '#D4AF37';
    const nusantaraNotes =
      recentNoteTitles.length > 0
        ? recentNoteTitles.slice(0, 2)
        : [
            {
              title: en ? 'Nusantara Chronicles & Ideas' : 'Gagasan & Catatan Membangun Karya',
              slug: '',
              tag: en ? 'heritage' : 'nusantara',
            },
            {
              title: en ? 'Field Logs & Merdeka Spirit' : 'Arsip Pekerjaan & Semangat Berkarya',
              slug: '',
              tag: en ? 'archive' : 'arsip',
            },
          ];

    return (
      <section
        className={`relative overflow-hidden rounded-2xl border-2 transition-colors ${
          compactMobile ? 'mb-6' : 'mb-10'
        }`}
        style={{
          backgroundColor: isDark ? '#140A0D' : '#FDFBF6',
          borderColor: isDark ? 'rgba(212, 175, 55, 0.32)' : 'rgba(206, 17, 38, 0.22)',
          backgroundImage: isDark
            ? 'radial-gradient(circle at 85% 15%, rgba(206, 17, 38, 0.16) 0%, transparent 55%)'
            : 'radial-gradient(circle at 85% 15%, rgba(206, 17, 38, 0.06) 0%, transparent 55%)',
        }}
      >
        {/* Top Sang Saka Merah Putih Ribbon */}
        <div className="w-full border-b border-slate-900/10 dark:border-white/10">
          <div className="h-2 w-full" style={{ backgroundColor: merahMerdeka }} />
          <div className="h-1.5 w-full bg-white" />
        </div>

        <div className={compactMobile ? 'p-5' : 'p-6 sm:p-10 lg:p-11'}>
          <div
            className={`grid ${
              compactMobile ? 'grid-cols-1 gap-5' : 'grid-cols-1 lg:grid-cols-12 gap-8 items-center'
            }`}
          >
            <div className={compactMobile ? '' : 'lg:col-span-8'}>
              {/* Bintang Emas Garuda + Author Badge */}
              <div className="flex flex-wrap items-center gap-2.5 mb-4">
                <span
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-sm text-xs font-bold uppercase tracking-[0.16em] text-white border-b-2 shadow-xs"
                  style={{
                    backgroundColor: merahMerdeka,
                    borderBottomColor: emasGaruda,
                    fontFamily: 'var(--font-merdeka)',
                  }}
                >
                  <svg
                    viewBox="0 0 12 12"
                    className="w-3 h-3 shrink-0"
                    fill={emasGaruda}
                    aria-hidden="true"
                  >
                    <path d="M6 0.6L7.55 4.05L11.3 4.48L8.5 7L9.28 10.7L6 8.84L2.72 10.7L3.5 7L0.7 4.48L4.45 4.05L6 0.6Z" />
                  </svg>
                  <span>{cleanAuthor}</span>
                </span>

                {showKicker && cleanKicker && (
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs italic font-semibold ${
                      isDark ? 'text-amber-200/90' : 'text-stone-700'
                    }`}
                    style={{ fontFamily: 'var(--font-proklamasi)' }}
                  >
                    <span style={{ color: merahMerdeka }}>❖</span>
                    <span>{cleanKicker}</span>
                  </span>
                )}
              </div>

              {/* Commanding Merdeka Display Headline */}
              <HeroHeadingTag
              targetSlug={heroTitleTargetSlug}
              targetTitle={heroTitleTargetNoteTitle}
              baseUrl={baseUrl}
              onOpenNote={onOpenNote}
              en={en}
                style={{ fontFamily: resolvedFont }}
                className={`${
                  compactMobile
                    ? 'text-[2.1rem]'
                    : 'text-4xl sm:text-5xl lg:text-[4rem]'
                } font-bold uppercase tracking-[0.03em] leading-[1.02] text-balance ${baseTextPrimary}`}
              >
                <span>{parts.before}</span>
                {parts.keyword && (
                  <span
                    className="inline-block px-3 py-0.5 mx-1 rounded-sm text-white border-b-[3px] align-baseline"
                    style={{
                      backgroundColor: merahMerdeka,
                      borderBottomColor: emasGaruda,
                    }}
                  >
                    {parts.keyword}
                  </span>
                )}
                <span>{parts.after}</span>
              </HeroHeadingTag>

              {/* Proclamation Editorial Lead */}
              {cleanDesc && (
                <p
                  style={{ fontFamily: 'var(--font-proklamasi)' }}
                  className={`mt-4 ${
                    compactMobile ? 'text-sm' : 'text-base sm:text-[1.05rem]'
                  } leading-relaxed max-w-2xl ${baseTextSecondary}`}
                >
                  {cleanDesc}
                </p>
              )}

              {/* Merdeka CTA + Nusantara Seal */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {onScrollToFeed && (
                  <button
                    type="button"
                    onClick={triggerFeedScroll}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm text-sm font-bold uppercase tracking-[0.14em] text-white border-b-[3px] transition-transform hover:-translate-y-0.5"
                    style={{
                      fontFamily: 'var(--font-merdeka)',
                      backgroundColor: merahMerdeka,
                      borderBottomColor: emasGaruda,
                    }}
                  >
                    <span>{en ? 'Read Merdeka Archive' : 'Baca Catatan Nusantara'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}

                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-sm border text-xs font-semibold ${baseBorder} ${baseMuted}`}
                  style={{ fontFamily: 'var(--font-proklamasi)' }}
                >
                  <span style={{ color: emasGaruda }}>★</span>
                  <span>
                    {en
                      ? `${Math.max(1, totalNotesCount)} Independence Notes`
                      : `${Math.max(1, totalNotesCount)} Lembar Catatan`}
                  </span>
                </span>
              </div>
            </div>

            {!compactMobile && (
              <aside
                className="lg:col-span-4 rounded-xl border overflow-hidden shadow-xs"
                style={{
                  backgroundColor: isDark ? 'rgba(24, 12, 16, 0.9)' : '#FFFFFF',
                  borderColor: isDark ? 'rgba(212, 175, 55, 0.25)' : 'rgba(206, 17, 38, 0.18)',
                }}
              >
                {/* Merah Putih & Gold Header */}
                <div
                  className="px-4 py-2.5 flex items-center justify-between text-white border-b-[3px]"
                  style={{
                    backgroundColor: merahMerdeka,
                    borderBottomColor: emasGaruda,
                  }}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs" style={{ color: emasGaruda }} aria-hidden="true">
                      ★
                    </span>
                    <span
                      className="text-sm font-bold uppercase tracking-[0.14em]"
                      style={{ fontFamily: 'var(--font-merdeka)' }}
                    >
                      {en ? 'Nusantara Dispatch' : 'Lembaran Nusantara'}
                    </span>
                  </div>
                  <span
                    className="px-1.5 py-0.5 rounded-xs text-[10px] font-bold uppercase tracking-wider bg-white text-slate-900"
                    style={{ fontFamily: 'var(--font-merdeka)' }}
                  >
                    17·08
                  </span>
                </div>

                <div className="p-4 space-y-3">
                  {nusantaraNotes.map((item, idx) => (
                    <button
                      key={`${item.title}-${idx}`}
                      type="button"
                      disabled={!item.slug || !onOpenNote}
                      onClick={() => item.slug && onOpenNote?.(item.slug)}
                      className={`w-full text-left flex items-start gap-2.5 pb-2.5 border-b last:border-b-0 last:pb-0 transition-opacity ${
                        isDark ? 'border-rose-950/70' : 'border-stone-200/80'
                      } ${item.slug && onOpenNote ? 'hover:opacity-80 cursor-pointer' : 'cursor-default'}`}
                    >
                      <span
                        className="text-sm font-bold pt-0.5 shrink-0"
                        style={{ color: merahMerdeka, fontFamily: 'var(--font-merdeka)' }}
                      >
                        0{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`text-xs font-bold leading-snug line-clamp-2 ${baseTextPrimary}`}
                          style={{ fontFamily: 'var(--font-proklamasi)' }}
                        >
                          {item.title}
                        </p>
                        {item.tag && (
                          <span className={`mt-1 inline-block text-[10px] font-mono ${baseMuted}`}>
                            #{item.tag}
                          </span>
                        )}
                      </div>
                    </button>
                  ))}

                  {topTags.length > 0 && (
                    <div
                      className={`pt-2.5 border-t ${
                        isDark ? 'border-rose-950/70' : 'border-stone-200/80'
                      }`}
                    >
                      <p
                        className={`text-[11px] font-bold uppercase tracking-[0.14em] mb-1.5 ${baseMuted}`}
                        style={{ fontFamily: 'var(--font-merdeka)' }}
                      >
                        {en ? 'Topics' : 'Topik Kebangsaan'}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {topTags.slice(0, 3).map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => onSelectTag?.(tag)}
                            className={`px-2 py-0.5 rounded-xs border text-[10px] font-mono font-semibold transition-colors ${
                              selectedTag === tag
                                ? 'text-white border-transparent'
                                : isDark
                                ? 'border-rose-900/60 bg-rose-950/40 text-slate-300 hover:border-amber-500/50'
                                : 'border-stone-200 bg-stone-50 text-stone-700 hover:border-red-300'
                            }`}
                            style={
                              selectedTag === tag ? { backgroundColor: merahMerdeka } : undefined
                            }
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

        {/* Bottom Sang Saka & Gold Hairline */}
        <div className="grid grid-cols-3 h-1.5 w-full">
          <div style={{ backgroundColor: merahMerdeka }} />
          <div className="bg-white" />
          <div style={{ backgroundColor: emasGaruda }} />
        </div>
      </section>
    );
  }

  // 14. Vatican City (Papal Gold & White Banner, Crossed Keys Crest, Cinzel Decorative & EB Garamond Codex)
  if (heroStyle === 'vatican-city') {
    const papalGold = '#D4AF37';
    const papalBannerGold = '#F5C400';
    const vaticanBurgundy = hp.isManualOverride ? hp.primary : '#7A1B24';
    const codexNotes =
      recentNoteTitles.length > 0
        ? recentNoteTitles.slice(0, 2)
        : [
            {
              title: en ? 'Apostolic Codices & Essays' : 'Naskah Klasik & Catatan Pemikiran',
              slug: '',
              tag: en ? 'codex' : 'arsip',
            },
            {
              title: en ? 'Roman Chronicles & Reflections' : 'Kronik Sejarah & Refleksi Pribadi',
              slug: '',
              tag: en ? 'archive' : 'catatan',
            },
          ];

    return (
      <section
        className={`relative overflow-hidden rounded-2xl border-2 transition-colors ${
          compactMobile ? 'mb-6' : 'mb-10'
        }`}
        style={{
          backgroundColor: isDark ? '#120E14' : '#FCF9F2',
          borderColor: isDark ? 'rgba(212, 175, 55, 0.35)' : 'rgba(212, 175, 55, 0.45)',
          backgroundImage: isDark
            ? 'radial-gradient(circle at 82% 18%, rgba(212, 175, 55, 0.12) 0%, transparent 58%)'
            : 'radial-gradient(circle at 82% 18%, rgba(212, 175, 55, 0.14) 0%, transparent 58%)',
        }}
      >
        {/* Top Papal Yellow-Gold & White Flag Band */}
        <div className="grid grid-cols-2 h-2.5 w-full border-b border-amber-700/20 dark:border-amber-400/20">
          <div style={{ backgroundColor: papalBannerGold }} />
          <div className="bg-white" />
        </div>

        {/* Inner Roman Marble Frame */}
        <div
          className={`${compactMobile ? 'p-4 m-2' : 'p-6 sm:p-8 lg:p-10 m-2.5 sm:m-3'} rounded-xl border`}
          style={{
            borderColor: isDark ? 'rgba(212, 175, 55, 0.2)' : 'rgba(212, 175, 55, 0.3)',
          }}
        >
          <div
            className={`grid ${
              compactMobile ? 'grid-cols-1 gap-5' : 'grid-cols-1 lg:grid-cols-12 gap-8 items-center'
            }`}
          >
            <div className={compactMobile ? '' : 'lg:col-span-8'}>
              {/* Crossed Keys Papal Crest + Author Eyebrow */}
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <div
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-md border"
                  style={{
                    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : '#FFFFFF',
                    borderColor: isDark ? 'rgba(212, 175, 55, 0.35)' : 'rgba(212, 175, 55, 0.5)',
                  }}
                >
                  {/* Crossed Keys SVG */}
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4 shrink-0"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M7 17L17 7M17 7H14M17 7V10"
                      stroke={papalGold}
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle cx="6.2" cy="17.8" r="2.2" stroke={papalGold} strokeWidth="1.6" />
                    <path
                      d="M17 17L7 7M7 7H10M7 7V10"
                      stroke={isDark ? '#E2E8F0' : '#64748B'}
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle
                      cx="17.8"
                      cy="17.8"
                      r="2.2"
                      stroke={isDark ? '#E2E8F0' : '#64748B'}
                      strokeWidth="1.6"
                    />
                  </svg>
                  <span
                    className="text-[10px] font-bold uppercase tracking-[0.2em]"
                    style={{
                      fontFamily: 'var(--font-vatican)',
                      color: isDark ? '#FDE68A' : vaticanBurgundy,
                    }}
                  >
                    {cleanAuthor}
                  </span>
                </div>

                {showKicker && cleanKicker && (
                  <span
                    className={`text-xs italic font-semibold ${
                      isDark ? 'text-amber-100/80' : 'text-stone-700'
                    }`}
                    style={{ fontFamily: 'var(--font-apostolic)' }}
                  >
                    ✦ {cleanKicker}
                  </span>
                )}
              </div>

              {/* Monumental Roman Epigraphic Headline */}
              <HeroHeadingTag
              targetSlug={heroTitleTargetSlug}
              targetTitle={heroTitleTargetNoteTitle}
              baseUrl={baseUrl}
              onOpenNote={onOpenNote}
              en={en}
                style={{ fontFamily: resolvedFont }}
                className={`${
                  compactMobile
                    ? 'text-[1.55rem]'
                    : 'text-3xl sm:text-[2.65rem] lg:text-[3.1rem]'
                } font-bold tracking-[0.03em] leading-[1.18] text-balance ${baseTextPrimary}`}
              >
                <span>{parts.before}</span>
                {parts.keyword && (
                  <span
                    className="inline-block px-3 py-0.5 mx-1 rounded-sm border text-white align-baseline"
                    style={{
                      backgroundColor: vaticanBurgundy,
                      borderColor: papalGold,
                    }}
                  >
                    {parts.keyword}
                  </span>
                )}
                <span>{parts.after}</span>
              </HeroHeadingTag>

              {/* Apostolic Garamond Lead */}
              {cleanDesc && (
                <p
                  style={{ fontFamily: 'var(--font-apostolic)' }}
                  className={`mt-4 ${
                    compactMobile ? 'text-base' : 'text-lg sm:text-[1.2rem]'
                  } leading-relaxed max-w-2xl ${baseTextSecondary}`}
                >
                  {cleanDesc}
                </p>
              )}

              {/* Papal CTA & Codex Count */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {onScrollToFeed && (
                  <button
                    type="button"
                    onClick={triggerFeedScroll}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-xs font-bold uppercase tracking-[0.16em] text-white border transition-transform hover:-translate-y-0.5"
                    style={{
                      fontFamily: 'var(--font-vatican)',
                      backgroundColor: vaticanBurgundy,
                      borderColor: papalGold,
                    }}
                  >
                    <span>{en ? 'Enter the Library' : 'Buka Pustaka Catatan'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md border text-xs font-semibold ${baseBorder} ${baseMuted}`}
                  style={{ fontFamily: 'var(--font-apostolic)' }}
                >
                  <span style={{ color: papalGold }}>✦</span>
                  <span>
                    {en
                      ? `${Math.max(1, totalNotesCount)} Archival Codices`
                      : `${Math.max(1, totalNotesCount)} Kodeks & Catatan`}
                  </span>
                </span>
              </div>
            </div>

            {!compactMobile && (
              <aside
                className="lg:col-span-4 rounded-xl border overflow-hidden shadow-xs"
                style={{
                  backgroundColor: isDark ? 'rgba(24, 18, 28, 0.9)' : '#FFFFFF',
                  borderColor: isDark ? 'rgba(212, 175, 55, 0.28)' : 'rgba(212, 175, 55, 0.42)',
                }}
              >
                {/* Papal Gold & Vatican Burgundy Header */}
                <div
                  className="px-4 py-2.5 flex items-center justify-between text-white border-b-2"
                  style={{
                    backgroundColor: vaticanBurgundy,
                    borderBottomColor: papalGold,
                  }}
                >
                  <span
                    className="text-[11px] font-bold uppercase tracking-[0.16em]"
                    style={{ fontFamily: 'var(--font-vatican)' }}
                  >
                    {en ? 'Biblioteca Codex' : 'Indeks Pustaka'}
                  </span>
                  <span
                    className="px-1.5 py-0.5 rounded-xs text-[10px] font-bold text-slate-950"
                    style={{
                      backgroundColor: papalBannerGold,
                      fontFamily: 'var(--font-vatican)',
                    }}
                  >
                    VAT
                  </span>
                </div>

                <div className="p-4 space-y-3">
                  {codexNotes.map((item, idx) => (
                    <button
                      key={`${item.title}-${idx}`}
                      type="button"
                      disabled={!item.slug || !onOpenNote}
                      onClick={() => item.slug && onOpenNote?.(item.slug)}
                      className={`w-full text-left flex items-start gap-2.5 pb-2.5 border-b last:border-b-0 last:pb-0 transition-opacity ${
                        isDark ? 'border-amber-900/30' : 'border-stone-200/80'
                      } ${item.slug && onOpenNote ? 'hover:opacity-80 cursor-pointer' : 'cursor-default'}`}
                    >
                      <span
                        className="text-xs font-bold pt-0.5 shrink-0"
                        style={{ color: papalGold, fontFamily: 'var(--font-vatican)' }}
                      >
                        {idx === 0 ? 'I.' : 'II.'}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-semibold leading-snug line-clamp-2 ${baseTextPrimary}`}
                          style={{ fontFamily: 'var(--font-apostolic)' }}
                        >
                          {item.title}
                        </p>
                        {item.tag && (
                          <span className={`mt-1 inline-block text-[10px] font-mono ${baseMuted}`}>
                            #{item.tag}
                          </span>
                        )}
                      </div>
                    </button>
                  ))}

                  {topTags.length > 0 && (
                    <div
                      className={`pt-2.5 border-t ${
                        isDark ? 'border-amber-900/30' : 'border-stone-200/80'
                      }`}
                    >
                      <p
                        className={`text-[10px] font-bold uppercase tracking-[0.16em] mb-1.5 ${baseMuted}`}
                        style={{ fontFamily: 'var(--font-vatican)' }}
                      >
                        {en ? 'Collections' : 'Koleksi Topik'}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {topTags.slice(0, 3).map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => onSelectTag?.(tag)}
                            className={`px-2 py-0.5 rounded-sm border text-xs font-medium transition-colors ${
                              selectedTag === tag
                                ? 'text-white border-transparent'
                                : isDark
                                ? 'border-amber-900/40 bg-slate-900/80 text-slate-300 hover:border-amber-500/50'
                                : 'border-stone-200 bg-stone-50 text-stone-700 hover:border-amber-500/60'
                            }`}
                            style={{
                              fontFamily: 'var(--font-apostolic)',
                              ...(selectedTag === tag ? { backgroundColor: vaticanBurgundy } : {}),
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

  // 15. France Revolution (1789 Tricolore Bleu-Blanc-Rouge, Cocarde Emblem, Bodoni Moda & Spectral Gazette)
  if (heroStyle === 'france-revolution') {
    const bleuFrance = '#002654';
    const rougeRevolution = hp.isManualOverride ? hp.primary : '#CE1126';
    const brass1789 = '#C59B27';
    const gazetteNotes =
      recentNoteTitles.length > 0
        ? recentNoteTitles.slice(0, 2)
        : [
            {
              title: en ? 'Pamphlets of Reason & Craft' : 'Risalah Pemikiran & Gagasan Baru',
              slug: '',
              tag: en ? 'gazette' : 'gagasan',
            },
            {
              title: en ? 'Chronicles of Paris & Public Notes' : 'Kronik Perubahan & Catatan Publik',
              slug: '',
              tag: en ? 'cahiers' : 'arsip',
            },
          ];

    return (
      <section
        className={`relative overflow-hidden rounded-2xl border-2 transition-colors ${
          compactMobile ? 'mb-6' : 'mb-10'
        }`}
        style={{
          backgroundColor: isDark ? '#0B101E' : '#FAF7F0',
          borderColor: isDark ? 'rgba(148, 163, 184, 0.28)' : 'rgba(0, 38, 84, 0.22)',
          backgroundImage: isDark
            ? 'radial-gradient(circle at 18% 20%, rgba(0, 38, 84, 0.35) 0%, transparent 55%)'
            : 'radial-gradient(circle at 85% 20%, rgba(206, 17, 38, 0.06) 0%, transparent 55%)',
        }}
      >
        {/* Top French Tricolore Banner (Bleu - Blanc - Rouge) */}
        <div className="grid grid-cols-3 h-2.5 w-full border-b border-slate-900/15 dark:border-white/10">
          <div style={{ backgroundColor: bleuFrance }} />
          <div className="bg-white" />
          <div style={{ backgroundColor: rougeRevolution }} />
        </div>

        {/* Inner Broadsheet Rule Frame */}
        <div
          className={`${compactMobile ? 'p-4 m-2' : 'p-6 sm:p-8 lg:p-10 m-2.5 sm:m-3'} rounded-xl border`}
          style={{
            borderColor: isDark ? 'rgba(148, 163, 184, 0.16)' : 'rgba(15, 23, 42, 0.12)',
          }}
        >
          <div
            className={`grid ${
              compactMobile ? 'grid-cols-1 gap-5' : 'grid-cols-1 lg:grid-cols-12 gap-8 items-center'
            }`}
          >
            <div className={compactMobile ? '' : 'lg:col-span-8'}>
              {/* Cocarde Tricolore Emblem + Gazette Masthead */}
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <div
                  className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border"
                  style={{
                    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : '#FFFFFF',
                    borderColor: isDark ? 'rgba(148, 163, 184, 0.28)' : 'rgba(0, 38, 84, 0.2)',
                  }}
                >
                  {/* Tricolore Cockade Rosette SVG */}
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4 shrink-0"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="10" fill={rougeRevolution} />
                    <circle cx="12" cy="12" r="6.8" fill="#FFFFFF" />
                    <circle cx="12" cy="12" r="3.6" fill={bleuFrance} />
                  </svg>
                  <span
                    className="text-[11px] font-bold uppercase tracking-[0.16em]"
                    style={{
                      fontFamily: 'var(--font-revolution)',
                      color: isDark ? '#F8FAFC' : bleuFrance,
                    }}
                  >
                    {cleanAuthor}
                  </span>
                </div>

                {showKicker && cleanKicker && (
                  <span
                    className={`text-xs italic font-semibold ${
                      isDark ? 'text-slate-300' : 'text-stone-700'
                    }`}
                    style={{ fontFamily: 'var(--font-gazette)' }}
                  >
                    — {cleanKicker}
                  </span>
                )}
              </div>

              {/* Dramatic Parisian Didone Headline */}
              <HeroHeadingTag
              targetSlug={heroTitleTargetSlug}
              targetTitle={heroTitleTargetNoteTitle}
              baseUrl={baseUrl}
              onOpenNote={onOpenNote}
              en={en}
                style={{ fontFamily: resolvedFont }}
                className={`${
                  compactMobile
                    ? 'text-[1.75rem]'
                    : 'text-3xl sm:text-5xl lg:text-[3.45rem]'
                } font-extrabold tracking-[-0.015em] leading-[1.08] text-balance ${baseTextPrimary}`}
              >
                <span>{parts.before}</span>
                {parts.keyword && (
                  <span
                    className="inline-block px-3 py-0.5 mx-1 rounded-sm text-white border-b-[3px] align-baseline italic"
                    style={{
                      backgroundColor: rougeRevolution,
                      borderBottomColor: bleuFrance,
                    }}
                  >
                    {parts.keyword}
                  </span>
                )}
                <span>{parts.after}</span>
              </HeroHeadingTag>

              {/* Gazette Prose Lead */}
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

              {/* Revolutionary Action & Broadside Seal */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {onScrollToFeed && (
                  <button
                    type="button"
                    onClick={triggerFeedScroll}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm text-xs font-bold uppercase tracking-[0.14em] text-white border-b-[3px] transition-transform hover:-translate-y-0.5"
                    style={{
                      fontFamily: 'var(--font-revolution)',
                      backgroundColor: bleuFrance,
                      borderBottomColor: rougeRevolution,
                    }}
                  >
                    <span>{en ? 'Read the Gazette' : 'Baca Lembar Gagasan'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-sm border text-xs font-semibold ${baseBorder} ${baseMuted}`}
                  style={{ fontFamily: 'var(--font-gazette)' }}
                >
                  <span style={{ color: brass1789 }}>❖</span>
                  <span>
                    {en
                      ? `AN I · ${Math.max(1, totalNotesCount)} CAHIERS`
                      : `EDISI · ${Math.max(1, totalNotesCount)} CATATAN`}
                  </span>
                </span>
              </div>
            </div>

            {!compactMobile && (
              <aside
                className="lg:col-span-4 rounded-xl border overflow-hidden shadow-xs"
                style={{
                  backgroundColor: isDark ? 'rgba(15, 23, 42, 0.88)' : '#FFFFFF',
                  borderColor: isDark ? 'rgba(148, 163, 184, 0.22)' : 'rgba(0, 38, 84, 0.18)',
                }}
              >
                {/* Gazette de Paris Header */}
                <div
                  className="px-4 py-2.5 flex items-center justify-between text-white border-b-[3px]"
                  style={{
                    backgroundColor: bleuFrance,
                    borderBottomColor: rougeRevolution,
                  }}
                >
                  <span
                    className="text-xs font-bold uppercase tracking-[0.14em]"
                    style={{ fontFamily: 'var(--font-revolution)' }}
                  >
                    {en ? 'Gazette de Paris' : 'Warta Gagasan'}
                  </span>
                  <span
                    className="px-1.5 py-0.5 rounded-xs text-[10px] font-bold uppercase tracking-wider text-white"
                    style={{
                      backgroundColor: rougeRevolution,
                      fontFamily: 'var(--font-gazette)',
                    }}
                  >
                    1789
                  </span>
                </div>

                <div className="p-4 space-y-3">
                  {gazetteNotes.map((item, idx) => (
                    <button
                      key={`${item.title}-${idx}`}
                      type="button"
                      disabled={!item.slug || !onOpenNote}
                      onClick={() => item.slug && onOpenNote?.(item.slug)}
                      className={`w-full text-left flex items-start gap-2.5 pb-2.5 border-b last:border-b-0 last:pb-0 transition-opacity ${
                        isDark ? 'border-slate-800' : 'border-stone-200/80'
                      } ${item.slug && onOpenNote ? 'hover:opacity-80 cursor-pointer' : 'cursor-default'}`}
                    >
                      <span
                        className="text-xs font-bold pt-0.5 shrink-0"
                        style={{
                          color: rougeRevolution,
                          fontFamily: 'var(--font-revolution)',
                        }}
                      >
                        N°{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`text-xs font-bold leading-snug line-clamp-2 ${baseTextPrimary}`}
                          style={{ fontFamily: 'var(--font-gazette)' }}
                        >
                          {item.title}
                        </p>
                        {item.tag && (
                          <span className={`mt-1 inline-block text-[10px] font-mono ${baseMuted}`}>
                            #{item.tag}
                          </span>
                        )}
                      </div>
                    </button>
                  ))}

                  {topTags.length > 0 && (
                    <div
                      className={`pt-2.5 border-t ${
                        isDark ? 'border-slate-800' : 'border-stone-200/80'
                      }`}
                    >
                      <p
                        className={`text-[10px] font-bold uppercase tracking-[0.14em] mb-1.5 ${baseMuted}`}
                        style={{ fontFamily: 'var(--font-revolution)' }}
                      >
                        {en ? 'Rubrics' : 'Rubrik Topik'}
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
                                ? 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                                : 'border-stone-200 bg-stone-50 text-stone-700 hover:border-blue-300'
                            }`}
                            style={{
                              fontFamily: 'var(--font-gazette)',
                              ...(selectedTag === tag ? { backgroundColor: bleuFrance } : {}),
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

  // 16. Christmas (Pine Evergreen, Holly Berry Crimson, Warm Candlelight Gold, Mountains of Christmas & Alice)
  if (heroStyle === 'christmas') {
    const pineGreen = '#14532D';
    const hollyRed = hp.isManualOverride ? hp.primary : '#B91C1C';
    const candleGold = '#D4AF37';
    const winterNotes =
      recentNoteTitles.length > 0
        ? recentNoteTitles.slice(0, 2)
        : [
            {
              title: en ? 'Winter Reflections & Year-End Notes' : 'Refleksi Akhir Tahun & Catatan Hangat',
              slug: '',
              tag: en ? 'christmas' : 'natal',
            },
            {
              title: en ? 'Fireside Essays & Quiet Archives' : 'Arsip Tulisan & Syukur Musim Dingin',
              slug: '',
              tag: en ? 'archive' : 'arsip',
            },
          ];

    return (
      <section
        className={`relative overflow-hidden rounded-2xl border-2 transition-colors ${
          compactMobile ? 'mb-6' : 'mb-10'
        }`}
        style={{
          backgroundColor: isDark ? '#0B1611' : '#FBF8F1',
          borderColor: isDark ? 'rgba(212, 175, 55, 0.34)' : 'rgba(20, 83, 45, 0.24)',
          backgroundImage: isDark
            ? 'radial-gradient(circle at 86% 14%, rgba(185, 28, 28, 0.16) 0%, transparent 52%), radial-gradient(circle at 12% 85%, rgba(20, 83, 45, 0.28) 0%, transparent 50%)'
            : 'radial-gradient(circle at 86% 14%, rgba(212, 175, 55, 0.14) 0%, transparent 52%), radial-gradient(circle at 12% 85%, rgba(20, 83, 45, 0.06) 0%, transparent 50%)',
        }}
      >
        {/* Top Festive Pine, Gold & Holly Ribbon */}
        <div className="w-full">
          <div className="grid grid-cols-12 h-2.5 w-full">
            <div className="col-span-5" style={{ backgroundColor: pineGreen }} />
            <div className="col-span-2" style={{ backgroundColor: candleGold }} />
            <div className="col-span-5" style={{ backgroundColor: hollyRed }} />
          </div>
          <div className="h-[2px] w-full" style={{ backgroundColor: candleGold, opacity: 0.7 }} />
        </div>

        {/* Subtle geometric Star of Bethlehem corner accent */}
        <svg
          viewBox="0 0 80 80"
          className="absolute right-4 top-5 w-16 h-16 pointer-events-none opacity-15"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M40 4L45 35L76 40L45 45L40 76L35 45L4 40L35 35L40 4Z"
            fill={candleGold}
          />
          <path
            d="M40 16L43 37L64 40L43 43L40 64L37 43L16 40L37 37L40 16Z"
            stroke={hollyRed}
            strokeWidth="1.2"
          />
        </svg>

        {/* Inner Yuletide Frame */}
        <div
          className={`${compactMobile ? 'p-4 m-2' : 'p-6 sm:p-8 lg:p-10 m-2.5 sm:m-3'} rounded-xl border`}
          style={{
            borderColor: isDark ? 'rgba(212, 175, 55, 0.22)' : 'rgba(20, 83, 45, 0.16)',
          }}
        >
          <div
            className={`grid ${
              compactMobile ? 'grid-cols-1 gap-5' : 'grid-cols-1 lg:grid-cols-12 gap-8 items-center'
            }`}
          >
            <div className={compactMobile ? '' : 'lg:col-span-8'}>
              {/* Holly Leaves & Berries Crest + Author */}
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <div
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-md border"
                  style={{
                    backgroundColor: isDark ? 'rgba(20, 83, 45, 0.35)' : '#FFFFFF',
                    borderColor: isDark ? 'rgba(212, 175, 55, 0.35)' : 'rgba(20, 83, 45, 0.24)',
                  }}
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" aria-hidden="true">
                    <path
                      d="M12 12C9 7 4 7 3 10C5.5 11.5 7 13 8 16C10.5 15 11.5 13.5 12 12Z"
                      fill={pineGreen}
                    />
                    <path
                      d="M12 12C15 7 20 7 21 10C18.5 11.5 17 13 16 16C13.5 15 12.5 13.5 12 12Z"
                      fill="#166534"
                    />
                    <circle cx="12" cy="14.5" r="2.1" fill={hollyRed} />
                    <circle cx="10.2" cy="12.2" r="1.5" fill={hollyRed} />
                    <circle cx="13.8" cy="12.2" r="1.5" fill={hollyRed} />
                  </svg>
                  <span
                    className="text-xs font-bold tracking-wider"
                    style={{
                      fontFamily: 'var(--font-yuletide)',
                      color: isDark ? '#FDE68A' : pineGreen,
                    }}
                  >
                    {cleanAuthor}
                  </span>
                </div>

                {showKicker && cleanKicker && (
                  <span
                    className={`text-xs font-medium ${
                      isDark ? 'text-amber-100/85' : 'text-stone-700'
                    }`}
                    style={{ fontFamily: 'var(--font-yuletide)' }}
                  >
                    ✦ {cleanKicker}
                  </span>
                )}
              </div>

              {/* Festive Holiday Display Headline */}
              <HeroHeadingTag
              targetSlug={heroTitleTargetSlug}
              targetTitle={heroTitleTargetNoteTitle}
              baseUrl={baseUrl}
              onOpenNote={onOpenNote}
              en={en}
                style={{ fontFamily: resolvedFont }}
                className={`${
                  compactMobile
                    ? 'text-[1.95rem]'
                    : 'text-3xl sm:text-5xl lg:text-[3.6rem]'
                } font-bold tracking-[0.01em] leading-[1.12] text-balance ${baseTextPrimary}`}
              >
                <span>{parts.before}</span>
                {parts.keyword && (
                  <span
                    className="inline-block px-3.5 py-0.5 mx-1 rounded-md text-white border align-baseline"
                    style={{
                      backgroundColor: hollyRed,
                      borderColor: candleGold,
                    }}
                  >
                    {parts.keyword}
                  </span>
                )}
                <span>{parts.after}</span>
              </HeroHeadingTag>

              {/* Storybook Holiday Prose Lead */}
              {cleanDesc && (
                <p
                  style={{ fontFamily: 'var(--font-yuletide)' }}
                  className={`mt-4 ${
                    compactMobile ? 'text-sm' : 'text-base sm:text-[1.1rem]'
                  } leading-relaxed max-w-2xl ${baseTextSecondary}`}
                >
                  {cleanDesc}
                </p>
              )}

              {/* Holiday CTA & Count */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {onScrollToFeed && (
                  <button
                    type="button"
                    onClick={triggerFeedScroll}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-xs font-bold uppercase tracking-[0.14em] text-white border transition-transform hover:-translate-y-0.5"
                    style={{
                      fontFamily: 'var(--font-yuletide)',
                      backgroundColor: pineGreen,
                      borderColor: candleGold,
                    }}
                  >
                    <span>{en ? 'Read Holiday Notes' : 'Baca Catatan Natal'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md border text-xs font-semibold ${baseBorder} ${baseMuted}`}
                  style={{ fontFamily: 'var(--font-yuletide)' }}
                >
                  <span style={{ color: candleGold }}>✦</span>
                  <span>
                    {en
                      ? `${Math.max(1, totalNotesCount)} Winter Entries`
                      : `${Math.max(1, totalNotesCount)} Catatan Natal`}
                  </span>
                </span>
              </div>
            </div>

            {!compactMobile && (
              <aside
                className="lg:col-span-4 rounded-xl border overflow-hidden shadow-xs"
                style={{
                  backgroundColor: isDark ? 'rgba(13, 27, 20, 0.92)' : '#FFFFFF',
                  borderColor: isDark ? 'rgba(212, 175, 55, 0.3)' : 'rgba(20, 83, 45, 0.2)',
                }}
              >
                <div
                  className="px-4 py-2.5 flex items-center justify-between text-white border-b-2"
                  style={{
                    backgroundColor: pineGreen,
                    borderBottomColor: candleGold,
                  }}
                >
                  <span
                    className="text-xs font-bold tracking-wider"
                    style={{ fontFamily: 'var(--font-yuletide)' }}
                  >
                    {en ? 'Winter Dispatch' : 'Catatan Natal'}
                  </span>
                  <span
                    className="px-1.5 py-0.5 rounded-xs text-[10px] font-bold tracking-wider text-white"
                    style={{
                      backgroundColor: hollyRed,
                      fontFamily: 'var(--font-yuletide)',
                    }}
                  >
                    DEC · 25
                  </span>
                </div>

                <div className="p-4 space-y-3">
                  {winterNotes.map((item, idx) => (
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
                        style={{ color: hollyRed, fontFamily: 'var(--font-yuletide)' }}
                      >
                        ✦ 0{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-semibold leading-snug line-clamp-2 ${baseTextPrimary}`}
                          style={{ fontFamily: 'var(--font-yuletide)' }}
                        >
                          {item.title}
                        </p>
                        {item.tag && (
                          <span className={`mt-1 inline-block text-[10px] font-mono ${baseMuted}`}>
                            #{item.tag}
                          </span>
                        )}
                      </div>
                    </button>
                  ))}

                  {topTags.length > 0 && (
                    <div
                      className={`pt-2.5 border-t ${
                        isDark ? 'border-emerald-950/80' : 'border-stone-200/80'
                      }`}
                    >
                      <p
                        className={`text-[10px] font-bold uppercase tracking-[0.14em] mb-1.5 ${baseMuted}`}
                        style={{ fontFamily: 'var(--font-yuletide)' }}
                      >
                        {en ? 'Seasonal Topics' : 'Topik Pilihan'}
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
                                ? 'border-emerald-900/60 bg-emerald-950/40 text-slate-200 hover:border-amber-400/50'
                                : 'border-stone-200 bg-stone-50 text-stone-700 hover:border-emerald-700/40'
                            }`}
                            style={{
                              fontFamily: 'var(--font-yuletide)',
                              ...(selectedTag === tag ? { backgroundColor: pineGreen } : {}),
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

  // 17. Valentine's Day (Velvet Rose Stationery, Champagne Gold Wax-Seal Accent, Yeseva One & Dancing Script)
  if (heroStyle === 'valentines-day') {
    const velvetRose = hp.isManualOverride ? hp.primary : '#9F1239';
    const blushCrimson = '#BE123C';
    const champagneGold = '#C89B54';
    const loveNotes =
      recentNoteTitles.length > 0
        ? recentNoteTitles.slice(0, 2)
        : [
            {
              title: en ? 'Letters, Dedications & Quiet Devotions' : 'Surat Pilihan & Catatan Penuh Makna',
              slug: '',
              tag: en ? 'letters' : 'kasih',
            },
            {
              title: en ? 'Reflections on Craft & Affection' : 'Refleksi Hati & Kenangan Indah',
              slug: '',
              tag: en ? 'journal' : 'catatan',
            },
          ];

    return (
      <section
        className={`relative overflow-hidden rounded-2xl border-2 transition-colors ${
          compactMobile ? 'mb-6' : 'mb-10'
        }`}
        style={{
          backgroundColor: isDark ? '#180A11' : '#FFF7F8',
          borderColor: isDark ? 'rgba(200, 155, 84, 0.32)' : 'rgba(190, 18, 60, 0.22)',
          backgroundImage: isDark
            ? 'radial-gradient(circle at 86% 16%, rgba(190, 18, 60, 0.2) 0%, transparent 55%)'
            : 'radial-gradient(circle at 86% 16%, rgba(244, 63, 94, 0.08) 0%, transparent 55%)',
        }}
      >
        {/* Top Velvet Rose & Champagne Gold Stationery Ribbon */}
        <div className="w-full">
          <div className="h-2 w-full" style={{ backgroundColor: velvetRose }} />
          <div className="h-[2px] w-full" style={{ backgroundColor: champagneGold }} />
        </div>

        {/* Minimalist line-art Heart watermark filigree in upper right */}
        <svg
          viewBox="0 0 80 80"
          className="absolute right-5 top-5 w-16 h-16 pointer-events-none opacity-15"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M40 66C40 66 13 48.5 13 29.5C13 20.5 20 14 28.5 14C33.8 14 38 16.8 40 20.6C42 16.8 46.2 14 51.5 14C60 14 67 20.5 67 29.5C67 48.5 40 66 40 66Z"
            stroke={velvetRose}
            strokeWidth="2.4"
          />
          <path
            d="M40 57C40 57 21 44.5 21 31C21 25 25.5 20.5 31 20.5C35 20.5 38.2 22.8 40 25.8C41.8 22.8 45 20.5 49 20.5C54.5 20.5 59 25 59 31C59 44.5 40 57 40 57Z"
            stroke={champagneGold}
            strokeWidth="1.4"
          />
        </svg>

        {/* Inner Stationery Envelope Frame */}
        <div
          className={`${compactMobile ? 'p-4 m-2' : 'p-6 sm:p-8 lg:p-10 m-2.5 sm:m-3'} rounded-xl border`}
          style={{
            borderColor: isDark ? 'rgba(244, 114, 182, 0.18)' : 'rgba(190, 18, 60, 0.14)',
          }}
        >
          <div
            className={`grid ${
              compactMobile ? 'grid-cols-1 gap-5' : 'grid-cols-1 lg:grid-cols-12 gap-8 items-center'
            }`}
          >
            <div className={compactMobile ? '' : 'lg:col-span-8'}>
              {/* Heart Seal & Calligraphic Kicker */}
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <div
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full border"
                  style={{
                    backgroundColor: isDark ? 'rgba(159, 18, 57, 0.28)' : '#FFFFFF',
                    borderColor: isDark ? 'rgba(200, 155, 84, 0.35)' : 'rgba(190, 18, 60, 0.25)',
                  }}
                >
                  <svg viewBox="0 0 20 20" className="w-3.5 h-3.5 shrink-0" fill="none" aria-hidden="true">
                    <path
                      d="M10 16.5C10 16.5 3 12 3 7.1C3 4.8 4.8 3.2 7 3.2C8.4 3.2 9.5 3.9 10 4.9C10.5 3.9 11.6 3.2 13 3.2C15.2 3.2 17 4.8 17 7.1C17 12 10 16.5 10 16.5Z"
                      fill={blushCrimson}
                    />
                  </svg>
                  <span
                    className="text-sm font-bold leading-none"
                    style={{
                      fontFamily: 'var(--font-romance)',
                      color: isDark ? '#FBCFE8' : velvetRose,
                    }}
                  >
                    {cleanAuthor}
                  </span>
                </div>

                {showKicker && cleanKicker && (
                  <span
                    className={`text-sm font-semibold ${
                      isDark ? 'text-rose-200/85' : 'text-rose-900/75'
                    }`}
                    style={{ fontFamily: 'var(--font-romance)' }}
                  >
                    — {cleanKicker}
                  </span>
                )}
              </div>

              {/* Lush Romantic Editorial Display Headline */}
              <HeroHeadingTag
              targetSlug={heroTitleTargetSlug}
              targetTitle={heroTitleTargetNoteTitle}
              baseUrl={baseUrl}
              onOpenNote={onOpenNote}
              en={en}
                style={{ fontFamily: resolvedFont }}
                className={`${
                  compactMobile
                    ? 'text-[1.75rem]'
                    : 'text-3xl sm:text-[2.8rem] lg:text-[3.25rem]'
                } font-normal tracking-[-0.01em] leading-[1.14] text-balance ${baseTextPrimary}`}
              >
                <span>{parts.before}</span>
                {parts.keyword && (
                  <span
                    className="inline-block px-3.5 py-0.5 mx-1 rounded-md text-white border-b-2 align-baseline"
                    style={{
                      backgroundColor: velvetRose,
                      borderBottomColor: champagneGold,
                    }}
                  >
                    {parts.keyword}
                  </span>
                )}
                <span>{parts.after}</span>
              </HeroHeadingTag>

              {/* Stationery Prose Lead */}
              {cleanDesc && (
                <p
                  style={{ fontFamily: 'var(--font-proklamasi)' }}
                  className={`mt-4 italic ${
                    compactMobile ? 'text-sm' : 'text-base sm:text-[1.08rem]'
                  } leading-relaxed max-w-2xl ${baseTextSecondary}`}
                >
                  {cleanDesc}
                </p>
              )}

              {/* Romantic CTA & Letter Seal */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {onScrollToFeed && (
                  <button
                    type="button"
                    onClick={triggerFeedScroll}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-[0.14em] text-white border transition-transform hover:-translate-y-0.5"
                    style={{
                      backgroundColor: velvetRose,
                      borderColor: champagneGold,
                    }}
                  >
                    <span>{en ? 'Open Love Letters' : 'Baca Lembar Kasih'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                <span
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-sm font-semibold ${baseBorder} ${baseMuted}`}
                  style={{ fontFamily: 'var(--font-romance)' }}
                >
                  <span style={{ color: blushCrimson }}>♥</span>
                  <span>
                    {en
                      ? `${Math.max(1, totalNotesCount)} Letters & Notes`
                      : `${Math.max(1, totalNotesCount)} Surat & Catatan`}
                  </span>
                </span>
              </div>
            </div>

            {!compactMobile && (
              <aside
                className="lg:col-span-4 rounded-xl border overflow-hidden shadow-xs"
                style={{
                  backgroundColor: isDark ? 'rgba(30, 14, 22, 0.92)' : '#FFFFFF',
                  borderColor: isDark ? 'rgba(200, 155, 84, 0.28)' : 'rgba(190, 18, 60, 0.2)',
                }}
              >
                <div
                  className="px-4 py-2.5 flex items-center justify-between text-white border-b-2"
                  style={{
                    backgroundColor: velvetRose,
                    borderBottomColor: champagneGold,
                  }}
                >
                  <span
                    className="text-base font-bold leading-none"
                    style={{ fontFamily: 'var(--font-romance)' }}
                  >
                    {en ? 'Love Letters' : 'Lembar Kasih'}
                  </span>
                  <span
                    className="px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider text-slate-950"
                    style={{ backgroundColor: '#FDE8EC' }}
                  >
                    FEB · 14
                  </span>
                </div>

                <div className="p-4 space-y-3">
                  {loveNotes.map((item, idx) => (
                    <button
                      key={`${item.title}-${idx}`}
                      type="button"
                      disabled={!item.slug || !onOpenNote}
                      onClick={() => item.slug && onOpenNote?.(item.slug)}
                      className={`w-full text-left flex items-start gap-2.5 pb-2.5 border-b last:border-b-0 last:pb-0 transition-opacity ${
                        isDark ? 'border-rose-950/70' : 'border-rose-100'
                      } ${item.slug && onOpenNote ? 'hover:opacity-80 cursor-pointer' : 'cursor-default'}`}
                    >
                      <span
                        className="text-xs font-bold pt-0.5 shrink-0"
                        style={{ color: blushCrimson }}
                      >
                        ♥ 0{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-semibold leading-snug line-clamp-2 ${baseTextPrimary}`}
                          style={{ fontFamily: 'var(--font-proklamasi)' }}
                        >
                          {item.title}
                        </p>
                        {item.tag && (
                          <span className={`mt-1 inline-block text-[10px] font-mono ${baseMuted}`}>
                            #{item.tag}
                          </span>
                        )}
                      </div>
                    </button>
                  ))}

                  {topTags.length > 0 && (
                    <div
                      className={`pt-2.5 border-t ${
                        isDark ? 'border-rose-950/70' : 'border-rose-100'
                      }`}
                    >
                      <p
                        className={`text-xs font-bold mb-1.5 ${baseMuted}`}
                        style={{ fontFamily: 'var(--font-romance)' }}
                      >
                        {en ? 'Dedicated Topics' : 'Topik Pilihan'}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {topTags.slice(0, 3).map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => onSelectTag?.(tag)}
                            className={`px-2.5 py-0.5 rounded-full border text-[11px] font-medium transition-colors ${
                              selectedTag === tag
                                ? 'text-white border-transparent'
                                : isDark
                                ? 'border-rose-900/60 bg-rose-950/40 text-rose-100 hover:border-rose-400/50'
                                : 'border-rose-200 bg-rose-50/70 text-rose-900 hover:border-rose-400'
                            }`}
                            style={selectedTag === tag ? { backgroundColor: velvetRose } : undefined}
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

  // 18. Euro Flag (European Union Reflex Blue #003399, Circle of 12 Gold Stars #FFCC00, Montserrat & Source Serif 4)
  if (heroStyle === 'euro-flag') {
    const euroBlue = hp.isManualOverride ? hp.primary : '#003399';
    const euroGold = '#FFCC00';
    const euroStarAngles = Array.from({ length: 12 }, (_, idx) => (idx * 30 - 90) * (Math.PI / 180));
    const europaNotes =
      recentNoteTitles.length > 0
        ? recentNoteTitles.slice(0, 2)
        : [
            {
              title: en ? 'European Policy, Craft & Open Standards' : 'Standar Terbuka & Catatan Arsitektur',
              slug: '',
              tag: en ? 'europa' : 'eropa',
            },
            {
              title: en ? 'Continental Essays & Technical Briefs' : 'Ringkasan Teknis & Arsip Pengetahuan',
              slug: '',
              tag: en ? 'dispatch' : 'arsip',
            },
          ];

    return (
      <section
        className={`relative overflow-hidden rounded-2xl border-2 transition-colors ${
          compactMobile ? 'mb-6' : 'mb-10'
        }`}
        style={{
          backgroundColor: isDark ? '#07112B' : '#F8FAFD',
          borderColor: isDark ? 'rgba(255, 204, 0, 0.3)' : 'rgba(0, 51, 153, 0.24)',
          backgroundImage: isDark
            ? 'radial-gradient(circle at 85% 18%, rgba(0, 51, 153, 0.42) 0%, transparent 56%)'
            : 'radial-gradient(circle at 85% 18%, rgba(0, 51, 153, 0.07) 0%, transparent 56%)',
        }}
      >
        {/* Top European Union Flag Band (Reflex Blue with centered 12 Gold Stars) */}
        <div
          className="h-5 w-full flex items-center justify-center gap-2 border-b"
          style={{
            backgroundColor: euroBlue,
            borderBottomColor: euroGold,
          }}
          aria-hidden="true"
        >
          {Array.from({ length: 12 }).map((_, starIdx) => (
            <svg key={starIdx} viewBox="0 0 12 12" className="w-2.5 h-2.5" fill={euroGold}>
              <path d="M6 0.6L7.55 4.05L11.3 4.48L8.5 7L9.28 10.7L6 8.84L2.72 10.7L3.5 7L0.7 4.48L4.45 4.05L6 0.6Z" />
            </svg>
          ))}
        </div>

        <div className={compactMobile ? 'p-5' : 'p-6 sm:p-10 lg:p-11'}>
          <div
            className={`grid ${
              compactMobile ? 'grid-cols-1 gap-5' : 'grid-cols-1 lg:grid-cols-12 gap-8 items-center'
            }`}
          >
            <div className={compactMobile ? '' : 'lg:col-span-8'}>
              {/* 12-Star EU Medallion Crest + Institutional Kicker */}
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <div
                  className="inline-flex items-center gap-2.5 px-3 py-1 rounded-md border"
                  style={{
                    backgroundColor: euroBlue,
                    borderColor: euroGold,
                  }}
                >
                  <svg viewBox="0 0 36 36" className="w-5 h-5 shrink-0" aria-hidden="true">
                    <circle cx="18" cy="18" r="17" fill={euroBlue} />
                    {euroStarAngles.map((angle, i) => {
                      const cx = 18 + Math.cos(angle) * 11.2;
                      const cy = 18 + Math.sin(angle) * 11.2;
                      return (
                        <polygon
                          key={i}
                          points="0,-2.1 0.58,-0.65 2.1,-0.65 0.9,0.28 1.32,1.75 0,0.88 -1.32,1.75 -0.9,0.28 -2.1,-0.65 -0.58,-0.65"
                          transform={`translate(${cx.toFixed(2)}, ${cy.toFixed(2)})`}
                          fill={euroGold}
                        />
                      );
                    })}
                  </svg>
                  <span
                    className="text-[11px] font-bold uppercase tracking-[0.16em] text-white"
                    style={{ fontFamily: 'var(--font-euro)' }}
                  >
                    {cleanAuthor}
                  </span>
                </div>

                {showKicker && cleanKicker && (
                  <span
                    className={`text-xs font-semibold ${
                      isDark ? 'text-amber-200/90' : 'text-slate-700'
                    }`}
                    style={{ fontFamily: 'var(--font-europa)' }}
                  >
                    ★ {cleanKicker}
                  </span>
                )}
              </div>

              {/* Crisp European Civic Headline */}
              <HeroHeadingTag
              targetSlug={heroTitleTargetSlug}
              targetTitle={heroTitleTargetNoteTitle}
              baseUrl={baseUrl}
              onOpenNote={onOpenNote}
              en={en}
                style={{ fontFamily: resolvedFont }}
                className={`${
                  compactMobile
                    ? 'text-[1.7rem]'
                    : 'text-3xl sm:text-5xl lg:text-[3.25rem]'
                } font-extrabold tracking-[-0.025em] leading-[1.1] text-balance ${baseTextPrimary}`}
              >
                <span>{parts.before}</span>
                {parts.keyword && (
                  <span
                    className="inline-block px-3 py-0.5 mx-1 rounded-sm text-white border-b-[3px] align-baseline"
                    style={{
                      backgroundColor: euroBlue,
                      borderBottomColor: euroGold,
                    }}
                  >
                    {parts.keyword}
                  </span>
                )}
                <span>{parts.after}</span>
              </HeroHeadingTag>

              {/* European Broadsheet Prose Lead */}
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

              {/* Euro CTA & Edition Count */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {onScrollToFeed && (
                  <button
                    type="button"
                    onClick={triggerFeedScroll}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm text-xs font-bold uppercase tracking-[0.14em] text-white border-b-[3px] transition-transform hover:-translate-y-0.5"
                    style={{
                      fontFamily: 'var(--font-euro)',
                      backgroundColor: euroBlue,
                      borderBottomColor: euroGold,
                    }}
                  >
                    <span>{en ? 'Read Europa Briefs' : 'Baca Warta Eropa'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-sm border text-[11px] font-bold uppercase tracking-[0.12em] ${baseBorder} ${baseMuted}`}
                  style={{ fontFamily: 'var(--font-euro)' }}
                >
                  <span style={{ color: isDark ? euroGold : euroBlue }}>★</span>
                  <span>
                    {en
                      ? `${Math.max(1, totalNotesCount)} PUBLICATIONS`
                      : `${Math.max(1, totalNotesCount)} PUBLIKASI`}
                  </span>
                </span>
              </div>
            </div>

            {!compactMobile && (
              <aside
                className="lg:col-span-4 rounded-xl border overflow-hidden shadow-xs"
                style={{
                  backgroundColor: isDark ? 'rgba(11, 23, 54, 0.92)' : '#FFFFFF',
                  borderColor: isDark ? 'rgba(255, 204, 0, 0.25)' : 'rgba(0, 51, 153, 0.2)',
                }}
              >
                <div
                  className="px-4 py-2.5 flex items-center justify-between text-white border-b-[3px]"
                  style={{
                    backgroundColor: euroBlue,
                    borderBottomColor: euroGold,
                  }}
                >
                  <span
                    className="text-xs font-bold uppercase tracking-[0.14em]"
                    style={{ fontFamily: 'var(--font-euro)' }}
                  >
                    {en ? 'Europa Dispatch' : 'Warta Eropa'}
                  </span>
                  <span
                    className="px-1.5 py-0.5 rounded-xs text-[10px] font-extrabold tracking-wider text-slate-950"
                    style={{
                      backgroundColor: euroGold,
                      fontFamily: 'var(--font-euro)',
                    }}
                  >
                    EUR
                  </span>
                </div>

                <div className="p-4 space-y-3">
                  {europaNotes.map((item, idx) => (
                    <button
                      key={`${item.title}-${idx}`}
                      type="button"
                      disabled={!item.slug || !onOpenNote}
                      onClick={() => item.slug && onOpenNote?.(item.slug)}
                      className={`w-full text-left flex items-start gap-2.5 pb-2.5 border-b last:border-b-0 last:pb-0 transition-opacity ${
                        isDark ? 'border-blue-950/80' : 'border-slate-200/80'
                      } ${item.slug && onOpenNote ? 'hover:opacity-80 cursor-pointer' : 'cursor-default'}`}
                    >
                      <span
                        className="text-xs font-extrabold pt-0.5 shrink-0"
                        style={{
                          color: isDark ? euroGold : euroBlue,
                          fontFamily: 'var(--font-euro)',
                        }}
                      >
                        ★ 0{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`text-xs font-bold leading-snug line-clamp-2 ${baseTextPrimary}`}
                          style={{ fontFamily: 'var(--font-europa)' }}
                        >
                          {item.title}
                        </p>
                        {item.tag && (
                          <span className={`mt-1 inline-block text-[10px] font-mono ${baseMuted}`}>
                            #{item.tag}
                          </span>
                        )}
                      </div>
                    </button>
                  ))}

                  {topTags.length > 0 && (
                    <div
                      className={`pt-2.5 border-t ${
                        isDark ? 'border-blue-950/80' : 'border-slate-200/80'
                      }`}
                    >
                      <p
                        className={`text-[10px] font-bold uppercase tracking-[0.14em] mb-1.5 ${baseMuted}`}
                        style={{ fontFamily: 'var(--font-euro)' }}
                      >
                        {en ? 'Dossiers' : 'Topik Utama'}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {topTags.slice(0, 3).map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => onSelectTag?.(tag)}
                            className={`px-2 py-0.5 rounded-xs border text-[10px] font-mono font-semibold transition-colors ${
                              selectedTag === tag
                                ? 'text-white border-transparent'
                                : isDark
                                ? 'border-blue-900/70 bg-blue-950/50 text-slate-200 hover:border-amber-300/60'
                                : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-400'
                            }`}
                            style={selectedTag === tag ? { backgroundColor: euroBlue } : undefined}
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

  // 19. Berduka Cita (Solemn Mourning Ribbon, Black & Dove Silver, White Jasmine Emblem, Crimson Pro & Cardo)
  if (heroStyle === 'berduka-cita') {
    const mourningObsidian = hp.isManualOverride ? hp.primary : '#18181B';
    const mourningSlate = '#3F3F46';
    const doveSilver = '#A1A1AA';
    const jasmineCream = '#E4E4E7';
    const memorialNotes =
      recentNoteTitles.length > 0
        ? recentNoteTitles.slice(0, 2)
        : [
            {
              title: en ? 'Tributes, Memories & Quiet Reflections' : 'Untaian Doa, Kenangan & Penghormatan',
              slug: '',
              tag: en ? 'memorial' : 'kenangan',
            },
            {
              title: en ? 'In Loving Memory & Gratitude' : 'Mengenang Jasa & Keteladanan',
              slug: '',
              tag: en ? 'tribute' : 'duka',
            },
          ];

    return (
      <section
        className={`relative overflow-hidden rounded-2xl border-2 transition-colors ${
          compactMobile ? 'mb-6' : 'mb-10'
        }`}
        style={{
          backgroundColor: isDark ? '#0B0C0E' : '#F8F8F7',
          borderColor: isDark ? 'rgba(161, 161, 170, 0.28)' : 'rgba(24, 24, 27, 0.22)',
          backgroundImage: isDark
            ? 'radial-gradient(circle at 86% 16%, rgba(161, 161, 170, 0.08) 0%, transparent 55%)'
            : 'radial-gradient(circle at 86% 16%, rgba(24, 24, 27, 0.04) 0%, transparent 55%)',
        }}
      >
        {/* Top Solemn Black & Silver Mourning Band */}
        <div className="w-full">
          <div className="h-2.5 w-full" style={{ backgroundColor: mourningObsidian }} />
          <div className="h-[1px] w-full" style={{ backgroundColor: doveSilver }} />
        </div>

        {/* Diagonal corner mourning ribbon */}
        <div
          aria-hidden="true"
          className="absolute top-0 right-6 w-7 h-11 flex items-end justify-center pb-2 shadow-xs"
          style={{
            backgroundColor: '#09090B',
            clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%)',
            borderLeft: '1px solid rgba(255,255,255,0.14)',
            borderRight: '1px solid rgba(255,255,255,0.14)',
          }}
        >
          <span className="text-[9px] text-zinc-300 leading-none">✦</span>
        </div>

        {/* Inner Quiet Memorial Frame */}
        <div
          className={`${compactMobile ? 'p-4 m-2' : 'p-6 sm:p-8 lg:p-10 m-2.5 sm:m-3'} rounded-xl border`}
          style={{
            borderColor: isDark ? 'rgba(161, 161, 170, 0.16)' : 'rgba(24, 24, 27, 0.12)',
          }}
        >
          <div
            className={`grid ${
              compactMobile ? 'grid-cols-1 gap-5' : 'grid-cols-1 lg:grid-cols-12 gap-8 items-center'
            }`}
          >
            <div className={compactMobile ? '' : 'lg:col-span-8'}>
              {/* Mourning Ribbon SVG + Respectful Kicker */}
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <div
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-sm border"
                  style={{
                    backgroundColor: isDark ? '#18181B' : '#FFFFFF',
                    borderColor: isDark ? 'rgba(161, 161, 170, 0.28)' : 'rgba(24, 24, 27, 0.22)',
                  }}
                >
                  {/* Awareness / Mourning Loop Ribbon SVG */}
                  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" aria-hidden="true">
                    <path
                      d="M8.5 19.5L13.6 10.6C14.7 8.7 14.5 6.2 12 6.2C9.5 6.2 9.3 8.7 10.4 10.6L15.5 19.5"
                      stroke={isDark ? jasmineCream : '#18181B'}
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span
                    className="text-[11px] font-semibold uppercase tracking-[0.18em]"
                    style={{
                      fontFamily: 'var(--font-elegy)',
                      color: isDark ? jasmineCream : '#18181B',
                    }}
                  >
                    {en ? 'In Memoriam' : 'Turut Berduka Cita'}
                  </span>
                </div>

                {showKicker && cleanKicker && (
                  <span
                    className={`text-xs italic ${
                      isDark ? 'text-zinc-300' : 'text-zinc-600'
                    }`}
                    style={{ fontFamily: 'var(--font-elegy)' }}
                  >
                    — {cleanKicker}
                  </span>
                )}
              </div>

              {/* Solemn Memorial Serif Headline */}
              <HeroHeadingTag
              targetSlug={heroTitleTargetSlug}
              targetTitle={heroTitleTargetNoteTitle}
              baseUrl={baseUrl}
              onOpenNote={onOpenNote}
              en={en}
                style={{ fontFamily: resolvedFont }}
                className={`${
                  compactMobile
                    ? 'text-[1.85rem]'
                    : 'text-3xl sm:text-5xl lg:text-[3.4rem]'
                } font-semibold tracking-[-0.015em] leading-[1.12] text-balance ${baseTextPrimary}`}
              >
                <span>{parts.before}</span>
                {parts.keyword && (
                  <span
                    className="inline-block px-3 py-0.5 mx-1 rounded-sm border-b-2 align-baseline"
                    style={{
                      backgroundColor: isDark ? '#27272A' : mourningObsidian,
                      color: '#F4F4F5',
                      borderBottomColor: doveSilver,
                    }}
                  >
                    {parts.keyword}
                  </span>
                )}
                <span>{parts.after}</span>
              </HeroHeadingTag>

              {/* Elegy Prose Lead */}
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

              {/* Restrained CTA & Memorial Author */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {onScrollToFeed && (
                  <button
                    type="button"
                    onClick={triggerFeedScroll}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm text-xs font-semibold uppercase tracking-[0.14em] text-white border transition-opacity hover:opacity-90"
                    style={{
                      fontFamily: 'var(--font-elegy)',
                      backgroundColor: mourningObsidian,
                      borderColor: mourningSlate,
                    }}
                  >
                    <span>{en ? 'Read Tributes & Notes' : 'Baca Catatan & Kenangan'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-sm border text-xs ${baseBorder} ${baseMuted}`}
                  style={{ fontFamily: 'var(--font-elegy)' }}
                >
                  <span>{cleanAuthor}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {en
                      ? `${Math.max(1, totalNotesCount)} Entries`
                      : `${Math.max(1, totalNotesCount)} Catatan`}
                  </span>
                </span>
              </div>
            </div>

            {!compactMobile && (
              <aside
                className="lg:col-span-4 rounded-xl border overflow-hidden shadow-xs"
                style={{
                  backgroundColor: isDark ? 'rgba(17, 17, 20, 0.94)' : '#FFFFFF',
                  borderColor: isDark ? 'rgba(161, 161, 170, 0.22)' : 'rgba(24, 24, 27, 0.16)',
                }}
              >
                <div
                  className="px-4 py-2.5 flex items-center justify-between text-zinc-100 border-b"
                  style={{
                    backgroundColor: mourningObsidian,
                    borderBottomColor: doveSilver,
                  }}
                >
                  <span
                    className="text-xs font-semibold uppercase tracking-[0.14em]"
                    style={{ fontFamily: 'var(--font-elegy)' }}
                  >
                    {en ? 'In Memoriam' : 'Lembar Kenangan'}
                  </span>
                  <span
                    className="text-[11px] text-zinc-300"
                    style={{ fontFamily: 'var(--font-elegy)' }}
                  >
                    ✦
                  </span>
                </div>

                <div className="p-4 space-y-3">
                  {memorialNotes.map((item, idx) => (
                    <button
                      key={`${item.title}-${idx}`}
                      type="button"
                      disabled={!item.slug || !onOpenNote}
                      onClick={() => item.slug && onOpenNote?.(item.slug)}
                      className={`w-full text-left flex items-start gap-2.5 pb-2.5 border-b last:border-b-0 last:pb-0 transition-opacity ${
                        isDark ? 'border-zinc-800' : 'border-zinc-200/80'
                      } ${item.slug && onOpenNote ? 'hover:opacity-80 cursor-pointer' : 'cursor-default'}`}
                    >
                      <span
                        className="text-xs font-semibold pt-0.5 shrink-0 text-zinc-500 dark:text-zinc-400"
                        style={{ fontFamily: 'var(--font-elegy)' }}
                      >
                        0{idx + 1}.
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-semibold leading-snug line-clamp-2 ${baseTextPrimary}`}
                          style={{ fontFamily: 'var(--font-elegy)' }}
                        >
                          {item.title}
                        </p>
                        {item.tag && (
                          <span className={`mt-1 inline-block text-[10px] font-mono ${baseMuted}`}>
                            #{item.tag}
                          </span>
                        )}
                      </div>
                    </button>
                  ))}

                  {topTags.length > 0 && (
                    <div
                      className={`pt-2.5 border-t ${
                        isDark ? 'border-zinc-800' : 'border-zinc-200/80'
                      }`}
                    >
                      <p
                        className={`text-[10px] font-semibold uppercase tracking-[0.14em] mb-1.5 ${baseMuted}`}
                        style={{ fontFamily: 'var(--font-elegy)' }}
                      >
                        {en ? 'Archives' : 'Arsip Topik'}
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
                                ? 'border-zinc-700 bg-zinc-900 text-zinc-300 hover:border-zinc-500'
                                : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-400'
                            }`}
                            style={{
                              fontFamily: 'var(--font-elegy)',
                              ...(selectedTag === tag ? { backgroundColor: mourningObsidian } : {}),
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

  const extraTheme = renderExtraHeroTheme({
    heroStyle,
    isDark,
    en,
    compactMobile,
    cleanTitle,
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
  });
  if (extraTheme) {
    return extraTheme;
  }

  // 0. Clean Editorial Default
  return (
    <section className={compactMobile ? 'mb-6' : 'max-w-3xl mb-10'}>
      {showKicker && cleanKicker && (
        <p className={`text-xs font-medium mb-3 ${baseMuted}`}>{cleanKicker}</p>
      )}
      <HeroHeadingTag
        targetSlug={heroTitleTargetSlug}
        targetTitle={heroTitleTargetNoteTitle}
        baseUrl={baseUrl}
        onOpenNote={onOpenNote}
        en={en}
        style={{ fontFamily: resolvedFont }}
        className={`${
          compactMobile
            ? 'text-2xl'
            : 'text-3xl sm:text-4xl lg:text-[2.75rem]'
        } font-bold tracking-tight leading-[1.15] text-balance ${baseTextPrimary}`}
      >
        {cleanTitle}
      </HeroHeadingTag>
      {cleanDesc && (
        <p
          className={`mt-4 ${
            compactMobile ? 'text-sm' : 'text-base sm:text-lg'
          } leading-relaxed max-w-2xl ${baseTextSecondary}`}
        >
          {cleanDesc}
        </p>
      )}
    </section>
  );
}
