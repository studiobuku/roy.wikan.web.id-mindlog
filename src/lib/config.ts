import type {
  AdSenseConfig,
  ArticleTocLayoutMode,
  CommentsConfig,
  DevLogConfig,
  PreloadedArticleComments,
} from '../types/note';
import {
  DEFAULT_ABOUT_BIO_EN,
  DEFAULT_ABOUT_BIO_ID,
  DEFAULT_CONTACT_NOTE_EN,
  DEFAULT_CONTACT_NOTE_ID,
  DEFAULT_HERO_TITLE_EN,
  DEFAULT_HERO_TITLE_ID,
  DEFAULT_SITE_DESC_EN,
  DEFAULT_SITE_DESC_ID,
  isEnglishLang,
  normalizeSiteLanguage,
} from './i18n';
import {
  createDefaultBannerRotatorConfig,
  normalizeBannerRotatorConfig,
} from './bannerRotator';
import {
  createDefaultShopeeRotatorConfig,
  normalizeShopeeRotatorConfig,
} from './shopeeAffiliate';
import {
  createDefaultHeroArticleAdConfig,
  createDefaultManualAdsConfig,
  normalizeHeroArticleAdConfig,
  normalizeManualAdsConfig,
} from './adsense';
import {
  createDefaultCustomSnippetsConfig,
  normalizeCustomSnippetsConfig,
} from './customSnippets';
import {
  normalizeHeroTitleMode,
  normalizeHeroTitleRotationInterval,
} from './heroAutoHeadline';
import { isValidHeroFont, isValidHeroStyle, normalizeHexColor } from './heroThemes';
import {
  isValidLogoFont,
  isValidLogoSloganFont,
  isValidLogoSloganLayout,
  isValidLogoWordmarkMode,
} from './logoThemes';
import { isValidBackgroundMode, isValidLogoStyle, isValidPaletteId } from './palettes';
import {
  DEFAULT_READING_FONT_PRESET,
  isValidReadingFontPreset,
} from './readingTypography';
import { normalizeTagVisibilityRulesMap } from './articleVisibility';

declare global {
  interface Window {
    DEVLOG_CONFIG?: Partial<DevLogConfig>;
    __DEVLOG_INITIAL_COMMENTS__?: PreloadedArticleComments;
  }
}

const OVERRIDE_STORAGE_KEY = 'devlog_runtime_config_override';
const REMOTE_CONFIG_CACHE_KEY = 'devlog_remote_config_cache';
const LOCAL_CONFIG_UPDATED_AT_KEY = 'devlog_config_local_updated_at';

const DEFAULT_ADSENSE: AdSenseConfig = {
  publisherId: '',
  enableVerificationScript: false,
  enableCookieNotice: true,
  contactEmail: '',
  contactPhone: '',
  location: 'Indonesia',
  legalEntityName: '',
  aboutBio: DEFAULT_ABOUT_BIO_ID,
  contactNote: DEFAULT_CONTACT_NOTE_ID,
  customPrivacyExtra: '',
  lastUpdated: '2026-12-08',
  manualAds: createDefaultManualAdsConfig(),
  heroArticleAd: createDefaultHeroArticleAdConfig(),
};

export const DEFAULT_COMMENTS_CONFIG: CommentsConfig = {
  enabled: true,
  moderationMode: 'strict-pending',
  minChars: 40,
  minWords: 6,
  maxChars: 1200,
  maxCommentsPerHour: 3,
  strictSeoValueFilter: true,
  blockAllLinksAndContacts: true,
  includeInJsonLd: true,
  requireTurnstile: true,
  turnstileSiteKey: '',
  customBlockedWords: '',
  lockedSlugs: [],
};

export function normalizeCommentsConfig(raw?: Partial<CommentsConfig> | null): CommentsConfig {
  const src = raw && typeof raw === 'object' ? raw : {};
  const clamp = (val: unknown, min: number, max: number, fallback: number): number => {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, Math.round(n)));
  };
  const minChars = clamp(src.minChars, 20, 200, DEFAULT_COMMENTS_CONFIG.minChars);
  const maxChars = clamp(src.maxChars, Math.max(minChars + 40, 200), 2500, DEFAULT_COMMENTS_CONFIG.maxChars);
  const rawLocked = Array.isArray(src.lockedSlugs) ? src.lockedSlugs : [];
  const lockedSlugs = Array.from(
    new Set(rawLocked.map((s) => String(s || '').trim().toLowerCase()).filter(Boolean))
  ).slice(0, 200);

  return {
    enabled: src.enabled !== undefined ? Boolean(src.enabled) : DEFAULT_COMMENTS_CONFIG.enabled,
    moderationMode:
      src.moderationMode === 'auto-clean' || src.moderationMode === 'frozen'
        ? src.moderationMode
        : DEFAULT_COMMENTS_CONFIG.moderationMode,
    minChars,
    minWords: clamp(src.minWords, 3, 30, DEFAULT_COMMENTS_CONFIG.minWords),
    maxChars,
    maxCommentsPerHour: clamp(
      src.maxCommentsPerHour,
      1,
      20,
      DEFAULT_COMMENTS_CONFIG.maxCommentsPerHour
    ),
    strictSeoValueFilter:
      src.strictSeoValueFilter !== undefined
        ? Boolean(src.strictSeoValueFilter)
        : DEFAULT_COMMENTS_CONFIG.strictSeoValueFilter,
    blockAllLinksAndContacts:
      src.blockAllLinksAndContacts !== undefined
        ? Boolean(src.blockAllLinksAndContacts)
        : DEFAULT_COMMENTS_CONFIG.blockAllLinksAndContacts,
    includeInJsonLd:
      src.includeInJsonLd !== undefined
        ? Boolean(src.includeInJsonLd)
        : DEFAULT_COMMENTS_CONFIG.includeInJsonLd,
    requireTurnstile:
      src.requireTurnstile !== undefined
        ? Boolean(src.requireTurnstile)
        : DEFAULT_COMMENTS_CONFIG.requireTurnstile,
    turnstileSiteKey: String(src.turnstileSiteKey || '').trim().slice(0, 120),
    customBlockedWords: String(src.customBlockedWords || '').slice(0, 2000),
    lockedSlugs,
  };
}

const DEFAULT_CONFIG: DevLogConfig = {
  storageMode: 'github',
  site: {
    title: 'Mind Log',
    logoText: 'Mind Log',
    heroTitle: DEFAULT_HERO_TITLE_ID,
    heroTitleMode: 'manual',
    heroTitleRotationInterval: '1h',
    description: DEFAULT_SITE_DESC_ID,
    author: 'Developer Owner',
    baseUrl: '',
    language: 'id-ID',
    palette: 'professional',
    paletteMode: 'light',
    logoStyle: 'auto',
    logoFont: 'auto',
    logoSlogan: '',
    logoSloganLayout: 'stacked-below',
    logoSloganFont: 'auto',
    logoWordmarkMode: 'solid',
    readingFontPreset: DEFAULT_READING_FONT_PRESET,
    faviconUrl: '',
    showHeroKicker: true,
    heroKicker: '',
    heroStyle: 'default',
    heroFont: 'auto',
    heroHighlight: '',
    heroAccentOverride: '',
    heroBgImageUrl: '',
    notesPerPage: 5,
    articleTocLayout: 'sidebar-right',
    showArticleToc: true,
    showInlineRelated: true,
    tagVisibilityRules: {},
    footerCopyright: 'Pak Proyek',
    footerWhatsapp: '+628986886061',
    frontpageOgImage: '',
    frontpageOgSignature: '',
    frontpageSeoTitle: '',
    frontpageOgTitle: '',
    frontpageSeoDescription: '',
    frontpageSocialHook: '',
    tagDescriptions: {},
    tagArchiveForceShow: [],
    bannerRotator: createDefaultBannerRotatorConfig(false),
    shopeeRotator: createDefaultShopeeRotatorConfig(),
    customSnippets: createDefaultCustomSnippetsConfig(),
  },
  github: {
    owner: '',
    repo: '',
    branch: 'main',
    notesPath: 'content/notes',
    imagesPath: 'content/images',
  },
  d1: {
    workerUrl: '',
  },
  admin: {
    passwordHash: '',
  },
  adsense: DEFAULT_ADSENSE,
  comments: DEFAULT_COMMENTS_CONFIG,
};

function inferDefaultEmail(hostname: string): string {
  if (
    !hostname ||
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname.endsWith('.run.app') ||
    hostname.endsWith('.github.io') ||
    hostname.endsWith('.pages.dev')
  ) {
    return 'redaksi@mindlog.example.com';
  }
  return `halo@${hostname.replace(/^www\./, '')}`;
}

export function isValidArticleTocLayout(value: unknown): value is ArticleTocLayoutMode {
  return value === 'sidebar-right' || value === 'sidebar-left' || value === 'horizontal';
}

export function normalizeTagDescriptionsMap(raw?: unknown): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, string> = {};
  const entries = Object.entries(raw as Record<string, unknown>);
  for (const [rawKey, rawVal] of entries) {
    const key = String(rawKey || '')
      .trim()
      .replace(/^#+/, '')
      .toLowerCase()
      .slice(0, 64);
    if (!key) continue;
    const rawStr = String(rawVal ?? '').slice(0, 1200);
    if (!rawStr.trim()) continue;
    out[key] = rawStr;
    if (Object.keys(out).length >= 100) break;
  }
  return out;
}

export function normalizeTagArchiveForceShowList(raw?: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    const clean = String(item ?? '')
      .trim()
      .replace(/^#+/, '')
      .toLowerCase()
      .slice(0, 64);
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    out.push(clean);
    if (out.length >= 200) break;
  }
  return out;
}

export function isDevPreviewEnvironment(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname.toLowerCase();
  return (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    /^ais-(?:dev|pre)-[^.]+\.[^.]+\.run\.app$/i.test(host)
  );
}

function hasHeroArticleAdUserConfig(
  raw?: Partial<AdSenseConfig['heroArticleAd']> | null
): boolean {
  if (!raw || typeof raw !== 'object') return false;
  if (raw.enabled) return true;
  if (raw.mode && raw.mode !== 'off') return true;
  if ((raw.slotId || '').trim()) return true;
  if ((raw.customHtml || '').trim()) return true;
  if (
    Array.isArray(raw.customSlots) &&
    raw.customSlots.some((s) => Boolean(s && (s.enabled || (s.html || '').trim())))
  ) {
    return true;
  }
  return false;
}

export function getRuntimeConfig(): DevLogConfig {
  const globalCfg = (typeof window !== 'undefined' && window.DEVLOG_CONFIG) || {};
  const rawEnvMode =
    typeof import.meta !== 'undefined' && import.meta.env?.VITE_STORAGE_MODE
      ? String(import.meta.env.VITE_STORAGE_MODE).trim().toLowerCase()
      : '';
  const envStorageMode =
    rawEnvMode === 'd1' || rawEnvMode === 'github' ? rawEnvMode : undefined;
  const envWorkerUrl =
    typeof import.meta !== 'undefined' && import.meta.env?.VITE_D1_WORKER_URL
      ? String(import.meta.env.VITE_D1_WORKER_URL).trim()
      : '';

  let remoteCacheCfg: Partial<DevLogConfig> = {};
  let overrideCfg: Partial<DevLogConfig> = {};

  if (typeof window !== 'undefined') {
    try {
      const rawRemote = window.localStorage.getItem(REMOTE_CONFIG_CACHE_KEY);
      if (rawRemote) {
        const parsedRemote = JSON.parse(rawRemote) as { config?: Partial<DevLogConfig> };
        if (parsedRemote && parsedRemote.config) {
          remoteCacheCfg = parsedRemote.config;
        }
      }
    } catch {
      remoteCacheCfg = {};
    }

    try {
      const raw = window.localStorage.getItem(OVERRIDE_STORAGE_KEY);
      if (raw) {
        overrideCfg = JSON.parse(raw) as Partial<DevLogConfig>;
      }
    } catch {
      overrideCfg = {};
    }
  }

  const rawPalette =
    overrideCfg.site?.palette ??
    remoteCacheCfg.site?.palette ??
    globalCfg.site?.palette ??
    DEFAULT_CONFIG.site.palette;
  const rawPaletteMode =
    overrideCfg.site?.paletteMode ??
    remoteCacheCfg.site?.paletteMode ??
    globalCfg.site?.paletteMode ??
    DEFAULT_CONFIG.site.paletteMode;
  const rawLogoStyle =
    overrideCfg.site?.logoStyle ??
    remoteCacheCfg.site?.logoStyle ??
    globalCfg.site?.logoStyle ??
    DEFAULT_CONFIG.site.logoStyle;
  const rawLogoFont =
    overrideCfg.site?.logoFont ??
    remoteCacheCfg.site?.logoFont ??
    globalCfg.site?.logoFont ??
    DEFAULT_CONFIG.site.logoFont;
  const rawLogoSloganLayout =
    overrideCfg.site?.logoSloganLayout ??
    remoteCacheCfg.site?.logoSloganLayout ??
    globalCfg.site?.logoSloganLayout ??
    DEFAULT_CONFIG.site.logoSloganLayout;
  const rawLogoSloganFont =
    overrideCfg.site?.logoSloganFont ??
    remoteCacheCfg.site?.logoSloganFont ??
    globalCfg.site?.logoSloganFont ??
    DEFAULT_CONFIG.site.logoSloganFont;
  const rawLogoWordmarkMode =
    overrideCfg.site?.logoWordmarkMode ??
    remoteCacheCfg.site?.logoWordmarkMode ??
    globalCfg.site?.logoWordmarkMode ??
    DEFAULT_CONFIG.site.logoWordmarkMode;
  const rawReadingFontPreset =
    overrideCfg.site?.readingFontPreset ??
    remoteCacheCfg.site?.readingFontPreset ??
    globalCfg.site?.readingFontPreset ??
    DEFAULT_CONFIG.site.readingFontPreset;
  const rawHeroStyle =
    overrideCfg.site?.heroStyle ??
    remoteCacheCfg.site?.heroStyle ??
    globalCfg.site?.heroStyle ??
    DEFAULT_CONFIG.site.heroStyle;
  const rawHeroFont =
    overrideCfg.site?.heroFont ??
    remoteCacheCfg.site?.heroFont ??
    globalCfg.site?.heroFont ??
    DEFAULT_CONFIG.site.heroFont;
  const rawShowHeroKicker =
    overrideCfg.site?.showHeroKicker ??
    remoteCacheCfg.site?.showHeroKicker ??
    globalCfg.site?.showHeroKicker ??
    DEFAULT_CONFIG.site.showHeroKicker;
  const rawPerPage = Number(
    overrideCfg.site?.notesPerPage ??
      remoteCacheCfg.site?.notesPerPage ??
      globalCfg.site?.notesPerPage ??
      DEFAULT_CONFIG.site.notesPerPage
  );
  const rawTocLayout =
    overrideCfg.site?.articleTocLayout ??
    remoteCacheCfg.site?.articleTocLayout ??
    globalCfg.site?.articleTocLayout ??
    DEFAULT_CONFIG.site.articleTocLayout;

  const siteTitle =
    overrideCfg.site?.title ??
    remoteCacheCfg.site?.title ??
    globalCfg.site?.title ??
    DEFAULT_CONFIG.site.title;
  const siteAuthor =
    overrideCfg.site?.author ??
    remoteCacheCfg.site?.author ??
    globalCfg.site?.author ??
    DEFAULT_CONFIG.site.author;
  const footerWhatsapp =
    overrideCfg.site?.footerWhatsapp ??
    remoteCacheCfg.site?.footerWhatsapp ??
    globalCfg.site?.footerWhatsapp ??
    DEFAULT_CONFIG.site.footerWhatsapp;

  const hostname = typeof window !== 'undefined' ? window.location.hostname : '';
  const resolvedLanguage = normalizeSiteLanguage(
    overrideCfg.site?.language ??
      remoteCacheCfg.site?.language ??
      globalCfg.site?.language ??
      DEFAULT_CONFIG.site.language
  );
  const isEn = resolvedLanguage === 'en-US';

  const mergedAdsense: AdSenseConfig = {
    ...DEFAULT_ADSENSE,
    ...(globalCfg.adsense || {}),
    ...(remoteCacheCfg.adsense || {}),
    ...(overrideCfg.adsense || {}),
    manualAds: normalizeManualAdsConfig(
      overrideCfg.adsense?.manualAds ??
        remoteCacheCfg.adsense?.manualAds ??
        globalCfg.adsense?.manualAds
    ),
    heroArticleAd: normalizeHeroArticleAdConfig(
      (hasHeroArticleAdUserConfig(overrideCfg.adsense?.heroArticleAd)
        ? overrideCfg.adsense?.heroArticleAd
        : undefined) ??
        (hasHeroArticleAdUserConfig(remoteCacheCfg.adsense?.heroArticleAd)
          ? remoteCacheCfg.adsense?.heroArticleAd
          : undefined) ??
        globalCfg.adsense?.heroArticleAd ??
        overrideCfg.adsense?.heroArticleAd ??
        remoteCacheCfg.adsense?.heroArticleAd
    ),
  };

  if (!mergedAdsense.contactEmail.trim()) {
    mergedAdsense.contactEmail = inferDefaultEmail(hostname);
  }
  if (!mergedAdsense.contactPhone.trim()) {
    mergedAdsense.contactPhone = footerWhatsapp.trim() || DEFAULT_CONFIG.site.footerWhatsapp;
  }
  if (!mergedAdsense.legalEntityName.trim()) {
    mergedAdsense.legalEntityName = `${siteTitle} (${siteAuthor})`;
  }
  if (isEn && mergedAdsense.aboutBio.trim() === DEFAULT_ABOUT_BIO_ID) {
    mergedAdsense.aboutBio = DEFAULT_ABOUT_BIO_EN;
  }
  if (isEn && mergedAdsense.contactNote.trim() === DEFAULT_CONTACT_NOTE_ID) {
    mergedAdsense.contactNote = DEFAULT_CONTACT_NOTE_EN;
  }

  const rawHeroTitle =
    overrideCfg.site?.heroTitle ??
    remoteCacheCfg.site?.heroTitle ??
    globalCfg.site?.heroTitle ??
    DEFAULT_CONFIG.site.heroTitle;
  const resolvedHeroTitle =
    isEn && rawHeroTitle.trim() === DEFAULT_HERO_TITLE_ID
      ? DEFAULT_HERO_TITLE_EN
      : rawHeroTitle;

  const resolvedLogoText =
    overrideCfg.site?.logoText ??
    remoteCacheCfg.site?.logoText ??
    globalCfg.site?.logoText ??
    remoteCacheCfg.site?.title ??
    globalCfg.site?.title ??
    DEFAULT_CONFIG.site.logoText;

  const rawDescription =
    overrideCfg.site?.description ??
    remoteCacheCfg.site?.description ??
    globalCfg.site?.description ??
    DEFAULT_CONFIG.site.description;
  const resolvedDescription =
    isEn && rawDescription.trim() === DEFAULT_SITE_DESC_ID
      ? DEFAULT_SITE_DESC_EN
      : rawDescription;

  const merged: DevLogConfig = {
    storageMode:
      overrideCfg.storageMode ??
      envStorageMode ??
      globalCfg.storageMode ??
      DEFAULT_CONFIG.storageMode,
    site: {
      ...DEFAULT_CONFIG.site,
      ...(globalCfg.site || {}),
      ...(remoteCacheCfg.site || {}),
      ...(overrideCfg.site || {}),
      logoText: resolvedLogoText,
      heroTitle: resolvedHeroTitle,
      heroTitleMode: normalizeHeroTitleMode(
        overrideCfg.site?.heroTitleMode ??
          remoteCacheCfg.site?.heroTitleMode ??
          globalCfg.site?.heroTitleMode ??
          DEFAULT_CONFIG.site.heroTitleMode
      ),
      heroTitleRotationInterval: normalizeHeroTitleRotationInterval(
        overrideCfg.site?.heroTitleRotationInterval ??
          remoteCacheCfg.site?.heroTitleRotationInterval ??
          globalCfg.site?.heroTitleRotationInterval ??
          DEFAULT_CONFIG.site.heroTitleRotationInterval
      ),
      description: resolvedDescription,
      language: resolvedLanguage,
      palette: isValidPaletteId(rawPalette) ? rawPalette : DEFAULT_CONFIG.site.palette,
      paletteMode: isValidBackgroundMode(rawPaletteMode)
        ? rawPaletteMode
        : DEFAULT_CONFIG.site.paletteMode,
      logoStyle: isValidLogoStyle(rawLogoStyle) ? rawLogoStyle : DEFAULT_CONFIG.site.logoStyle,
      logoFont: isValidLogoFont(rawLogoFont) ? rawLogoFont : DEFAULT_CONFIG.site.logoFont,
      logoSlogan: String(
        overrideCfg.site?.logoSlogan ??
          remoteCacheCfg.site?.logoSlogan ??
          globalCfg.site?.logoSlogan ??
          DEFAULT_CONFIG.site.logoSlogan
      ),
      logoSloganLayout: isValidLogoSloganLayout(rawLogoSloganLayout)
        ? rawLogoSloganLayout
        : DEFAULT_CONFIG.site.logoSloganLayout,
      logoSloganFont: isValidLogoSloganFont(rawLogoSloganFont)
        ? rawLogoSloganFont
        : DEFAULT_CONFIG.site.logoSloganFont,
      logoWordmarkMode: isValidLogoWordmarkMode(rawLogoWordmarkMode)
        ? rawLogoWordmarkMode
        : DEFAULT_CONFIG.site.logoWordmarkMode,
      readingFontPreset: isValidReadingFontPreset(rawReadingFontPreset)
        ? rawReadingFontPreset
        : DEFAULT_CONFIG.site.readingFontPreset,
      faviconUrl: (() => {
        const rawFav = String(
          overrideCfg.site?.faviconUrl ??
            remoteCacheCfg.site?.faviconUrl ??
            globalCfg.site?.faviconUrl ??
            DEFAULT_CONFIG.site.faviconUrl ??
            ''
        ).trim();
        if (
          rawFav &&
          (/^(https?:\/\/|\/)/i.test(rawFav) ||
            /^data:image\/(?:x-icon|vnd\.microsoft\.icon|png|webp|svg\+xml);base64,[A-Za-z0-9+/=]+$/i.test(
              rawFav
            ))
        ) {
          return rawFav.slice(0, 190000);
        }
        return '';
      })(),
      showHeroKicker: rawShowHeroKicker !== false,
      heroKicker: String(
        overrideCfg.site?.heroKicker ??
          remoteCacheCfg.site?.heroKicker ??
          globalCfg.site?.heroKicker ??
          DEFAULT_CONFIG.site.heroKicker
      ),
      heroStyle: isValidHeroStyle(rawHeroStyle) ? rawHeroStyle : DEFAULT_CONFIG.site.heroStyle,
      heroFont: isValidHeroFont(rawHeroFont) ? rawHeroFont : DEFAULT_CONFIG.site.heroFont,
      heroHighlight: String(
        overrideCfg.site?.heroHighlight ??
          remoteCacheCfg.site?.heroHighlight ??
          globalCfg.site?.heroHighlight ??
          DEFAULT_CONFIG.site.heroHighlight
      ),
      heroAccentOverride:
        normalizeHexColor(
          overrideCfg.site?.heroAccentOverride ??
            remoteCacheCfg.site?.heroAccentOverride ??
            globalCfg.site?.heroAccentOverride
        ) || '',
      heroBgImageUrl: String(
        overrideCfg.site?.heroBgImageUrl ??
          remoteCacheCfg.site?.heroBgImageUrl ??
          globalCfg.site?.heroBgImageUrl ??
          DEFAULT_CONFIG.site.heroBgImageUrl
      ),
      notesPerPage:
        Number.isFinite(rawPerPage) && rawPerPage >= 2 && rawPerPage <= 50 ? rawPerPage : 5,
      articleTocLayout: isValidArticleTocLayout(rawTocLayout)
        ? rawTocLayout
        : DEFAULT_CONFIG.site.articleTocLayout,
      showArticleToc:
        (overrideCfg.site?.showArticleToc ??
          remoteCacheCfg.site?.showArticleToc ??
          globalCfg.site?.showArticleToc ??
          DEFAULT_CONFIG.site.showArticleToc) !== false,
      showInlineRelated:
        (overrideCfg.site?.showInlineRelated ??
          remoteCacheCfg.site?.showInlineRelated ??
          globalCfg.site?.showInlineRelated ??
          DEFAULT_CONFIG.site.showInlineRelated) !== false,
      tagVisibilityRules: normalizeTagVisibilityRulesMap(
        overrideCfg.site?.tagVisibilityRules ??
          remoteCacheCfg.site?.tagVisibilityRules ??
          globalCfg.site?.tagVisibilityRules
      ),
      frontpageOgImage: String(
        overrideCfg.site?.frontpageOgImage ??
          remoteCacheCfg.site?.frontpageOgImage ??
          globalCfg.site?.frontpageOgImage ??
          ''
      ),
      frontpageOgSignature: String(
        overrideCfg.site?.frontpageOgSignature ??
          remoteCacheCfg.site?.frontpageOgSignature ??
          globalCfg.site?.frontpageOgSignature ??
          ''
      ),
      frontpageSeoTitle: String(
        overrideCfg.site?.frontpageSeoTitle ??
          remoteCacheCfg.site?.frontpageSeoTitle ??
          globalCfg.site?.frontpageSeoTitle ??
          ''
      ),
      frontpageOgTitle: String(
        overrideCfg.site?.frontpageOgTitle ??
          remoteCacheCfg.site?.frontpageOgTitle ??
          globalCfg.site?.frontpageOgTitle ??
          ''
      ),
      frontpageSeoDescription: String(
        overrideCfg.site?.frontpageSeoDescription ??
          remoteCacheCfg.site?.frontpageSeoDescription ??
          globalCfg.site?.frontpageSeoDescription ??
          ''
      ),
      frontpageSocialHook: String(
        overrideCfg.site?.frontpageSocialHook ??
          remoteCacheCfg.site?.frontpageSocialHook ??
          globalCfg.site?.frontpageSocialHook ??
          ''
      ),
      tagDescriptions: normalizeTagDescriptionsMap(
        overrideCfg.site?.tagDescriptions ??
          remoteCacheCfg.site?.tagDescriptions ??
          globalCfg.site?.tagDescriptions
      ),
      tagArchiveForceShow: normalizeTagArchiveForceShowList(
        overrideCfg.site?.tagArchiveForceShow ??
          remoteCacheCfg.site?.tagArchiveForceShow ??
          globalCfg.site?.tagArchiveForceShow
      ),
      bannerRotator: normalizeBannerRotatorConfig(
        overrideCfg.site?.bannerRotator ??
          remoteCacheCfg.site?.bannerRotator ??
          globalCfg.site?.bannerRotator,
        isEn
      ),
      shopeeRotator: (() => {
        const rawBaseUrl = String(
          overrideCfg.site?.baseUrl ??
            remoteCacheCfg.site?.baseUrl ??
            globalCfg.site?.baseUrl ??
            DEFAULT_CONFIG.site.baseUrl ??
            ''
        )
          .trim()
          .replace(/\/+$/, '');
        let inferredBaseUrl = rawBaseUrl;
        if (!inferredBaseUrl && typeof window !== 'undefined') {
          const pathname = window.location.pathname;
          const segments = pathname.split('/').filter(Boolean);
          if (
            window.location.hostname.endsWith('github.io') &&
            segments.length > 0 &&
            segments[0] !== 'note'
          ) {
            inferredBaseUrl = `${window.location.origin}/${segments[0]}`;
          } else {
            inferredBaseUrl = window.location.origin;
          }
        }
        return normalizeShopeeRotatorConfig(
          overrideCfg.site?.shopeeRotator ??
            remoteCacheCfg.site?.shopeeRotator ??
            globalCfg.site?.shopeeRotator,
          inferredBaseUrl
        );
      })(),
      customSnippets: normalizeCustomSnippetsConfig(
        overrideCfg.site?.customSnippets ??
          remoteCacheCfg.site?.customSnippets ??
          globalCfg.site?.customSnippets
      ),
    },
    github: {
      ...DEFAULT_CONFIG.github,
      ...(globalCfg.github || {}),
      ...(overrideCfg.github || {}),
    },
    d1: {
      ...DEFAULT_CONFIG.d1,
      ...(globalCfg.d1 || {}),
      ...(envWorkerUrl ? { workerUrl: envWorkerUrl } : {}),
      ...(overrideCfg.d1 || {}),
    },
    admin: {
      ...DEFAULT_CONFIG.admin,
      ...(globalCfg.admin || {}),
      ...(overrideCfg.admin || {}),
    },
    adsense: mergedAdsense,
    comments: normalizeCommentsConfig({
      ...(globalCfg.comments || {}),
      ...(remoteCacheCfg.comments || {}),
      ...(overrideCfg.comments || {}),
    }),
  };

  if (!merged.site.baseUrl && typeof window !== 'undefined') {
    const pathname = window.location.pathname;
    const segments = pathname.split('/').filter(Boolean);
    if (
      window.location.hostname.endsWith('github.io') &&
      segments.length > 0 &&
      segments[0] !== 'note'
    ) {
      merged.site.baseUrl = `${window.location.origin}/${segments[0]}`;
    } else {
      merged.site.baseUrl = window.location.origin;
    }
  }

  merged.site.baseUrl = merged.site.baseUrl.replace(/\/+$/, '');
  if (merged.d1.workerUrl) {
    merged.d1.workerUrl = normalizeWorkerBaseUrl(merged.d1.workerUrl);
  }

  return merged;
}

export function normalizeWorkerBaseUrl(rawUrl?: string): string {
  const trimmed = (rawUrl || '').trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('/')) {
    return trimmed;
  }
  const isLocalHost = /^(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(trimmed);
  return `${isLocalHost ? 'http' : 'https'}://${trimmed}`;
}

export function saveRuntimeConfigOverride(partial: Partial<DevLogConfig>): DevLogConfig {
  if (typeof window !== 'undefined') {
    const current = getRuntimeConfig();
    const next: DevLogConfig = {
      ...current,
      ...partial,
      site: { ...current.site, ...(partial.site || {}) },
      github: { ...current.github, ...(partial.github || {}) },
      d1: { ...current.d1, ...(partial.d1 || {}) },
      admin: { ...current.admin, ...(partial.admin || {}) },
      adsense: { ...current.adsense, ...(partial.adsense || {}) },
      comments: normalizeCommentsConfig({
        ...(current.comments || DEFAULT_COMMENTS_CONFIG),
        ...(partial.comments || {}),
      }),
    };
    window.localStorage.setItem(OVERRIDE_STORAGE_KEY, JSON.stringify(next));
    window.localStorage.setItem(LOCAL_CONFIG_UPDATED_AT_KEY, String(Date.now()));
    return getRuntimeConfig();
  }
  return getRuntimeConfig();
}

export function applyRemoteConfigCache(
  remote: {
    site?: Partial<DevLogConfig['site']>;
    adsense?: Partial<DevLogConfig['adsense']>;
    comments?: Partial<DevLogConfig['comments']>;
  },
  remoteUpdatedAt?: string | null,
  options?: { forceApply?: boolean }
): { config: DevLogConfig; applied: boolean } {
  if (typeof window === 'undefined') {
    return { config: getRuntimeConfig(), applied: false };
  }

  const remoteTs = remoteUpdatedAt ? Date.parse(remoteUpdatedAt) : 0;
  try {
    window.localStorage.setItem(
      REMOTE_CONFIG_CACHE_KEY,
      JSON.stringify({
        config: remote,
        updatedAt: remoteUpdatedAt || new Date().toISOString(),
      })
    );
  } catch {
    // ignore storage quota errors
  }

  const localTs = Number(window.localStorage.getItem(LOCAL_CONFIG_UPDATED_AT_KEY) || '0');
  const shouldApplyOnOverride =
    Boolean(options?.forceApply) ||
    !localTs ||
    (Number.isFinite(remoteTs) && remoteTs > 0 && remoteTs >= localTs - 5000);

  if (shouldApplyOnOverride) {
    const rawOverride = window.localStorage.getItem(OVERRIDE_STORAGE_KEY);
    if (rawOverride) {
      try {
        const parsed = JSON.parse(rawOverride) as Partial<DevLogConfig>;
        const globalHero = (typeof window !== 'undefined' && window.DEVLOG_CONFIG?.adsense?.heroArticleAd) || undefined;
        const nextAdsense: Partial<DevLogConfig['adsense']> = {
          ...(parsed.adsense || {}),
          ...(remote.adsense || {}),
        };
        if (
          !remote.adsense?.heroArticleAd &&
          !hasHeroArticleAdUserConfig(parsed.adsense?.heroArticleAd) &&
          hasHeroArticleAdUserConfig(globalHero)
        ) {
          nextAdsense.heroArticleAd = globalHero;
        }
        const nextOverride: Partial<DevLogConfig> = {
          ...parsed,
          site: { ...(parsed.site || {}), ...(remote.site || {}) } as DevLogConfig['site'],
          adsense: nextAdsense as DevLogConfig['adsense'],
          ...(remote.comments
            ? {
                comments: normalizeCommentsConfig({
                  ...(parsed.comments || DEFAULT_COMMENTS_CONFIG),
                  ...remote.comments,
                }),
              }
            : {}),
        };
        window.localStorage.setItem(OVERRIDE_STORAGE_KEY, JSON.stringify(nextOverride));
      } catch {
        // ignore parse errors
      }
    }
    if (Number.isFinite(remoteTs) && remoteTs > 0) {
      window.localStorage.setItem(LOCAL_CONFIG_UPDATED_AT_KEY, String(remoteTs));
    }
  }

  return { config: getRuntimeConfig(), applied: shouldApplyOnOverride };
}

export function markRemoteConfigSynced(
  remote: {
    site?: Partial<DevLogConfig['site']>;
    adsense?: Partial<DevLogConfig['adsense']>;
    comments?: Partial<DevLogConfig['comments']>;
  },
  remoteUpdatedAt?: string | null
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      REMOTE_CONFIG_CACHE_KEY,
      JSON.stringify({
        config: remote,
        updatedAt: remoteUpdatedAt || new Date().toISOString(),
      })
    );
    const remoteTs = remoteUpdatedAt ? Date.parse(remoteUpdatedAt) : Date.now();
    if (Number.isFinite(remoteTs) && remoteTs > 0) {
      window.localStorage.setItem(LOCAL_CONFIG_UPDATED_AT_KEY, String(remoteTs));
    }
  } catch {
    // ignore
  }
}

export function clearRuntimeConfigOverride(): void {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(OVERRIDE_STORAGE_KEY);
    window.localStorage.removeItem(REMOTE_CONFIG_CACHE_KEY);
    window.localStorage.removeItem(LOCAL_CONFIG_UPDATED_AT_KEY);
  }
}

export function exportConfigJsContent(cfg: DevLogConfig): string {
  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : '';
  const clean = {
    storageMode: cfg.storageMode,
    site: {
      title: cfg.site.title,
      logoText: cfg.site.logoText,
      heroTitle: cfg.site.heroTitle,
      heroTitleMode: normalizeHeroTitleMode(cfg.site.heroTitleMode),
      heroTitleRotationInterval: normalizeHeroTitleRotationInterval(
        cfg.site.heroTitleRotationInterval
      ),
      description: cfg.site.description,
      author: cfg.site.author,
      baseUrl: currentOrigin && cfg.site.baseUrl === currentOrigin ? '' : cfg.site.baseUrl,
      language: cfg.site.language,
      palette: cfg.site.palette,
      paletteMode: cfg.site.paletteMode,
      logoStyle: cfg.site.logoStyle,
      logoFont: cfg.site.logoFont,
      logoSlogan: cfg.site.logoSlogan,
      logoSloganLayout: cfg.site.logoSloganLayout,
      logoSloganFont: cfg.site.logoSloganFont,
      logoWordmarkMode: cfg.site.logoWordmarkMode,
      readingFontPreset: isValidReadingFontPreset(cfg.site.readingFontPreset)
        ? cfg.site.readingFontPreset
        : DEFAULT_READING_FONT_PRESET,
      ...(cfg.site.faviconUrl?.trim() ? { faviconUrl: cfg.site.faviconUrl.trim() } : {}),
      showHeroKicker: cfg.site.showHeroKicker,
      heroKicker: cfg.site.heroKicker,
      heroStyle: cfg.site.heroStyle,
      heroFont: cfg.site.heroFont,
      heroHighlight: cfg.site.heroHighlight,
      heroAccentOverride: cfg.site.heroAccentOverride,
      heroBgImageUrl: cfg.site.heroBgImageUrl,
      notesPerPage: cfg.site.notesPerPage,
      articleTocLayout: isValidArticleTocLayout(cfg.site.articleTocLayout)
        ? cfg.site.articleTocLayout
        : 'sidebar-right',
      showArticleToc: cfg.site.showArticleToc !== false,
      showInlineRelated: cfg.site.showInlineRelated !== false,
      ...(cfg.site.tagVisibilityRules &&
      Object.keys(normalizeTagVisibilityRulesMap(cfg.site.tagVisibilityRules)).length > 0
        ? { tagVisibilityRules: normalizeTagVisibilityRulesMap(cfg.site.tagVisibilityRules) }
        : {}),
      footerCopyright: cfg.site.footerCopyright,
      footerWhatsapp: cfg.site.footerWhatsapp,
      ...(cfg.site.frontpageOgImage && !cfg.site.frontpageOgImage.startsWith('data:')
        ? { frontpageOgImage: cfg.site.frontpageOgImage }
        : {}),
      ...(cfg.site.frontpageOgSignature
        ? { frontpageOgSignature: cfg.site.frontpageOgSignature }
        : {}),
      ...(cfg.site.frontpageSeoTitle ? { frontpageSeoTitle: cfg.site.frontpageSeoTitle } : {}),
      ...(cfg.site.frontpageOgTitle ? { frontpageOgTitle: cfg.site.frontpageOgTitle } : {}),
      ...(cfg.site.frontpageSeoDescription
        ? { frontpageSeoDescription: cfg.site.frontpageSeoDescription }
        : {}),
      ...(cfg.site.frontpageSocialHook
        ? { frontpageSocialHook: cfg.site.frontpageSocialHook }
        : {}),
      ...(cfg.site.tagDescriptions &&
      Object.keys(normalizeTagDescriptionsMap(cfg.site.tagDescriptions)).length > 0
        ? { tagDescriptions: normalizeTagDescriptionsMap(cfg.site.tagDescriptions) }
        : {}),
      ...(cfg.site.tagArchiveForceShow &&
      normalizeTagArchiveForceShowList(cfg.site.tagArchiveForceShow).length > 0
        ? {
            tagArchiveForceShow: normalizeTagArchiveForceShowList(
              cfg.site.tagArchiveForceShow
            ),
          }
        : {}),
      bannerRotator: cfg.site.bannerRotator,
      ...(cfg.site.shopeeRotator
        ? { shopeeRotator: normalizeShopeeRotatorConfig(cfg.site.shopeeRotator, cfg.site.baseUrl) }
        : {}),
      ...(cfg.site.customSnippets &&
      (cfg.site.customSnippets.enabled ||
        cfg.site.customSnippets.headHtml.trim() ||
        cfg.site.customSnippets.bodyHtml.trim())
        ? { customSnippets: normalizeCustomSnippetsConfig(cfg.site.customSnippets) }
        : {}),
    },
    github: cfg.github,
    d1: cfg.d1,
    admin: cfg.admin,
    adsense: cfg.adsense,
    comments: normalizeCommentsConfig(cfg.comments),
  };

  return `/**
 * Mind Log — File Konfigurasi Pusat (public/config.js)
 */
window.DEVLOG_CONFIG = ${JSON.stringify(clean, null, 2)};
`;
}

export function exportD1BootstrapConfigJsContent(cfg: DevLogConfig): string {
  const bootstrap = {
    storageMode: 'd1',
    d1: {
      workerUrl: normalizeWorkerBaseUrl(cfg.d1.workerUrl),
    },
  };
  return `/**
 * Mind Log — Bootstrap Minimal Cloudflare D1 (public/config.js)
 * Seluruh pengaturan tampilan, Hero, Logo, Banner Rotator & AdSense diambil live dari tabel site_config di D1.
 */
window.DEVLOG_CONFIG = ${JSON.stringify(bootstrap, null, 2)};
`;
}

let lastSyncedWorkspaceConfigContent: string | null = null;

export async function syncWorkspaceConfigJs(
  cfg: DevLogConfig,
  options?: { force?: boolean }
): Promise<{ written: boolean; skipped?: boolean; error?: string }> {
  if (typeof window === 'undefined' || !import.meta.env.DEV) {
    return { written: false };
  }

  const en = isEnglishLang(cfg.site.language);
  const content = exportConfigJsContent(cfg);
  if (!options?.force && lastSyncedWorkspaceConfigContent === content) {
    return { written: true, skipped: true };
  }

  const basePrefix = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  const endpoint = `${basePrefix}/__dev/write-config-js`;

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content }),
    });
    if (!res.ok) {
      const errBody = (await res.json().catch(() => ({}))) as { error?: string };
      return {
        written: false,
        error:
          errBody.error ||
          (en
            ? `Failed to update public/config.js (${res.status})`
            : `Gagal memperbarui public/config.js (${res.status})`),
      };
    }
    lastSyncedWorkspaceConfigContent = content;
    return { written: true };
  } catch (err) {
    return {
      written: false,
      error:
        err instanceof Error
          ? err.message
          : en
          ? 'Failed to connect to the dev server.'
          : 'Gagal terhubung ke dev server.',
    };
  }
}

export function formatFooterCopyright(raw: string): string {
  const year = String(new Date().getFullYear());
  const trimmed = (raw || '').trim();
  if (!trimmed) return `© ${year} Pak Proyek`;
  if (trimmed.includes('{year}')) {
    return trimmed.replace(/\{year\}/g, year);
  }
  return `© ${year} ${trimmed}`;
}

export function buildWaMeUrl(rawPhone: string): string | null {
  let digits = (rawPhone || '').replace(/\D/g, '');
  if (!digits) return null;
  if (digits.startsWith('0')) {
    digits = `62${digits.slice(1)}`;
  }
  if (digits.length < 7 || digits.length > 16) return null;
  return `https://wa.me/${digits}`;
}
