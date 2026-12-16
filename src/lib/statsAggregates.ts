import type { Note, PeriodStatsSummary, PeriodViewBreakdown } from '../types/note';
import { computeEditorTextStats } from './textStats';

export type StatsPeriodKey = 'total' | 'today' | 'last7Days' | 'last15Days' | 'thisMonth';

export type DetailTempoKey =
  | '1h'
  | '3h'
  | '6h'
  | '12h'
  | 'today'
  | '3d'
  | '7d'
  | '15d'
  | 'month'
  | 'total'
  | 'custom';

export interface CustomDateFilter {
  year: number;
  month: number | null; // 1-12, or null = whole year
  day: number | null; // 1-31, or null = whole month
}

export interface StatsTimeRange {
  startIso: string | null;
  endIso: string | null;
  archiveStartDay?: string | null;
  archiveEndDay?: string | null;
}

export interface StatsPeriodBoundaries {
  todayStartMs: number;
  last7DaysStartMs: number;
  last15DaysStartMs: number;
  thisMonthStartMs: number;
  todayStartIso: string;
  last7DaysStartIso: string;
  last15DaysStartIso: string;
  thisMonthStartIso: string;
}

export interface PublishedAggregateMetrics {
  articles: number;
  words: number;
}

export interface PublishedAggregatesByPeriod {
  total: PublishedAggregateMetrics;
  today: PublishedAggregateMetrics;
  last7Days: PublishedAggregateMetrics;
  last15Days: PublishedAggregateMetrics;
  thisMonth: PublishedAggregateMetrics;
  draftCount: number;
}

function emptyViewBreakdown(): PeriodViewBreakdown {
  return { totalViews: 0, humanViews: 0, botViews: 0 };
}

function parseTimestampMs(raw?: string | null): number | null {
  if (!raw || typeof raw !== 'string') return null;
  const ms = Date.parse(raw);
  return Number.isFinite(ms) ? ms : null;
}

function formatLocalYmd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDaysInMonth(year: number, month1To12: number): number {
  return new Date(year, month1To12, 0).getDate();
}

export function resolveDetailTimeRange(
  tempo: DetailTempoKey,
  customDate: CustomDateFilter,
  now: Date = new Date()
): StatsTimeRange {
  const y = now.getFullYear();
  const m = now.getMonth();
  const d = now.getDate();
  const nowMs = now.getTime();

  switch (tempo) {
    case '1h': {
      const start = new Date(nowMs - 1 * 3600 * 1000);
      return { startIso: start.toISOString(), endIso: null, archiveStartDay: formatLocalYmd(start), archiveEndDay: null };
    }
    case '3h': {
      const start = new Date(nowMs - 3 * 3600 * 1000);
      return { startIso: start.toISOString(), endIso: null, archiveStartDay: formatLocalYmd(start), archiveEndDay: null };
    }
    case '6h': {
      const start = new Date(nowMs - 6 * 3600 * 1000);
      return { startIso: start.toISOString(), endIso: null, archiveStartDay: formatLocalYmd(start), archiveEndDay: null };
    }
    case '12h': {
      const start = new Date(nowMs - 12 * 3600 * 1000);
      return { startIso: start.toISOString(), endIso: null, archiveStartDay: formatLocalYmd(start), archiveEndDay: null };
    }
    case 'today': {
      const start = new Date(y, m, d, 0, 0, 0, 0);
      return { startIso: start.toISOString(), endIso: null, archiveStartDay: formatLocalYmd(start), archiveEndDay: null };
    }
    case '3d': {
      const start = new Date(y, m, d - 2, 0, 0, 0, 0);
      return { startIso: start.toISOString(), endIso: null, archiveStartDay: formatLocalYmd(start), archiveEndDay: null };
    }
    case '7d': {
      const start = new Date(y, m, d - 6, 0, 0, 0, 0);
      return { startIso: start.toISOString(), endIso: null, archiveStartDay: formatLocalYmd(start), archiveEndDay: null };
    }
    case '15d': {
      const start = new Date(y, m, d - 14, 0, 0, 0, 0);
      return { startIso: start.toISOString(), endIso: null, archiveStartDay: formatLocalYmd(start), archiveEndDay: null };
    }
    case 'month': {
      const start = new Date(y, m, 1, 0, 0, 0, 0);
      return { startIso: start.toISOString(), endIso: null, archiveStartDay: formatLocalYmd(start), archiveEndDay: null };
    }
    case 'custom': {
      const safeYear = Number.isFinite(customDate.year) ? customDate.year : y;
      if (customDate.month === null) {
        const start = new Date(safeYear, 0, 1, 0, 0, 0, 0);
        const end = new Date(safeYear + 1, 0, 1, 0, 0, 0, 0);
        return {
          startIso: start.toISOString(),
          endIso: end.toISOString(),
          archiveStartDay: formatLocalYmd(start),
          archiveEndDay: formatLocalYmd(end),
        };
      }
      const safeMonth = Math.max(1, Math.min(12, customDate.month));
      if (customDate.day === null) {
        const start = new Date(safeYear, safeMonth - 1, 1, 0, 0, 0, 0);
        const end = new Date(safeYear, safeMonth, 1, 0, 0, 0, 0);
        return {
          startIso: start.toISOString(),
          endIso: end.toISOString(),
          archiveStartDay: formatLocalYmd(start),
          archiveEndDay: formatLocalYmd(end),
        };
      }
      const maxDay = getDaysInMonth(safeYear, safeMonth);
      const safeDay = Math.max(1, Math.min(maxDay, customDate.day));
      const start = new Date(safeYear, safeMonth - 1, safeDay, 0, 0, 0, 0);
      const end = new Date(safeYear, safeMonth - 1, safeDay + 1, 0, 0, 0, 0);
      return {
        startIso: start.toISOString(),
        endIso: end.toISOString(),
        archiveStartDay: formatLocalYmd(start),
        archiveEndDay: formatLocalYmd(end),
      };
    }
    case 'total':
    default:
      return { startIso: null, endIso: null, archiveStartDay: null, archiveEndDay: null };
  }
}

export function isTimestampInRange(iso: string, range?: StatsTimeRange | null): boolean {
  if (!range || (!range.startIso && !range.endIso)) return true;
  const ts = parseTimestampMs(iso);
  if (ts === null) return false;
  if (range.startIso) {
    const startMs = parseTimestampMs(range.startIso);
    if (startMs !== null && ts < startMs) return false;
  }
  if (range.endIso) {
    const endMs = parseTimestampMs(range.endIso);
    if (endMs !== null && ts >= endMs) return false;
  }
  return true;
}

export function isDayInArchiveRange(dayDate: string, range?: StatsTimeRange | null): boolean {
  if (!range) return true;
  const startDay = range.archiveStartDay ?? null;
  const endDay = range.archiveEndDay ?? null;
  if (!startDay && !endDay) return true;
  if (startDay && dayDate < startDay) return false;
  if (endDay && dayDate >= endDay) return false;
  return true;
}

export function getStatsPeriodBoundaries(now: Date = new Date()): StatsPeriodBoundaries {
  const y = now.getFullYear();
  const m = now.getMonth();
  const d = now.getDate();

  const todayDate = new Date(y, m, d, 0, 0, 0, 0);
  const last7Date = new Date(y, m, d - 6, 0, 0, 0, 0);
  const last15Date = new Date(y, m, d - 14, 0, 0, 0, 0);
  const thisMonthDate = new Date(y, m, 1, 0, 0, 0, 0);

  return {
    todayStartMs: todayDate.getTime(),
    last7DaysStartMs: last7Date.getTime(),
    last15DaysStartMs: last15Date.getTime(),
    thisMonthStartMs: thisMonthDate.getTime(),
    todayStartIso: todayDate.toISOString(),
    last7DaysStartIso: last7Date.toISOString(),
    last15DaysStartIso: last15Date.toISOString(),
    thisMonthStartIso: thisMonthDate.toISOString(),
  };
}

export function computePeriodViewStatsFromLogs(
  logs: Array<{ viewerType: 'human' | 'bot'; viewedAt: string }>,
  boundaries: StatsPeriodBoundaries = getStatsPeriodBoundaries()
): PeriodStatsSummary {
  const summary: PeriodStatsSummary = {
    total: emptyViewBreakdown(),
    today: emptyViewBreakdown(),
    last7Days: emptyViewBreakdown(),
    last15Days: emptyViewBreakdown(),
    thisMonth: emptyViewBreakdown(),
  };

  const addHit = (bucket: PeriodViewBreakdown, viewerType: 'human' | 'bot') => {
    bucket.totalViews += 1;
    if (viewerType === 'bot') bucket.botViews += 1;
    else bucket.humanViews += 1;
  };

  for (const log of logs) {
    addHit(summary.total, log.viewerType);
    const ts = parseTimestampMs(log.viewedAt);
    if (ts === null) continue;
    if (ts >= boundaries.todayStartMs) addHit(summary.today, log.viewerType);
    if (ts >= boundaries.last7DaysStartMs) addHit(summary.last7Days, log.viewerType);
    if (ts >= boundaries.last15DaysStartMs) addHit(summary.last15Days, log.viewerType);
    if (ts >= boundaries.thisMonthStartMs) addHit(summary.thisMonth, log.viewerType);
  }

  return summary;
}

export function computePublishedArticleAggregates(
  notes: Note[],
  boundaries: StatsPeriodBoundaries = getStatsPeriodBoundaries()
): PublishedAggregatesByPeriod {
  const result: PublishedAggregatesByPeriod = {
    total: { articles: 0, words: 0 },
    today: { articles: 0, words: 0 },
    last7Days: { articles: 0, words: 0 },
    last15Days: { articles: 0, words: 0 },
    thisMonth: { articles: 0, words: 0 },
    draftCount: 0,
  };

  const addArticle = (bucket: PublishedAggregateMetrics, wordCount: number) => {
    bucket.articles += 1;
    bucket.words += wordCount;
  };

  for (const note of notes) {
    if (note.status === 'draft') {
      result.draftCount += 1;
      continue;
    }
    if (note.status !== 'published') continue;

    const wordCount = computeEditorTextStats(note.contentMd || '').words;
    addArticle(result.total, wordCount);

    const publishedTs = parseTimestampMs(note.createdAt) ?? parseTimestampMs(note.updatedAt);
    if (publishedTs === null) continue;

    if (publishedTs >= boundaries.todayStartMs) addArticle(result.today, wordCount);
    if (publishedTs >= boundaries.last7DaysStartMs) addArticle(result.last7Days, wordCount);
    if (publishedTs >= boundaries.last15DaysStartMs) addArticle(result.last15Days, wordCount);
    if (publishedTs >= boundaries.thisMonthStartMs) addArticle(result.thisMonth, wordCount);
  }

  return result;
}

const GENERIC_UA_TOKENS = new Set([
  'mozilla',
  'applewebkit',
  'khtml',
  'gecko',
  'chrome',
  'safari',
  'firefox',
  'edge',
  'edg',
  'opr',
  'opera',
  'compatible',
  'mobile',
  'linux',
  'android',
  'windows',
  'macintosh',
  'http',
  'https',
  'www',
  'bot',
  'crawler',
  'spider',
  'slurp',
]);

function extractGenericCrawlerToken(userAgent: string): string | null {
  const withoutUrls = String(userAgent || '').replace(/https?:\/\/[^\s);]+/gi, ' ');
  const tokens = withoutUrls.match(/[A-Za-z][A-Za-z0-9._-]{2,48}(?:\/[0-9A-Za-z._-]+)?/g) || [];

  for (const token of tokens) {
    const base = token.split('/')[0].replace(/^[._-]+|[._-]+$/g, '');
    const lower = base.toLowerCase();
    if (!base || base.length < 4 || GENERIC_UA_TOKENS.has(lower)) continue;
    if (/(?:bot|crawl|spider|slurp|fetcher|scraper|archiver)/i.test(base)) {
      return base;
    }
  }
  return null;
}

export function detectBotFromUserAgent(userAgent: string): { isBot: boolean; botName: string | null } {
  const raw = String(userAgent || '');
  const lower = raw.toLowerCase();
  if (!lower) return { isBot: false, botName: null };

  const bots: Array<[RegExp, string]> = [
    [/google-inspectiontool/, 'Google-InspectionTool'],
    [/storebot-google/, 'Storebot-Google'],
    [/googleother/, 'GoogleOther'],
    [/google-extended/, 'Google-Extended'],
    [
      /googlebot|adsbot-google|apis-google|mediapartners-google|feedfetcher-google|google-read-aloud|googleproducer/,
      'Googlebot',
    ],
    [/bingbot|msnbot|adidxbot|bingpreview/, 'Bingbot'],
    [/oai-searchbot/, 'OAI-SearchBot'],
    [/chatgpt-user/, 'ChatGPT-User'],
    [/gptbot/, 'GPTBot'],
    [/claudebot|claude-web|claude-user|anthropic-ai/, 'ClaudeBot'],
    [/perplexitybot|perplexity-user/, 'PerplexityBot'],
    [/reflectionbot/, 'ReflectionBot'],
    [/bytespider/, 'Bytespider'],
    [/amazonbot/, 'Amazonbot'],
    [/meta-externalagent|meta-externalfetcher|facebookbot/, 'Meta-ExternalAgent'],
    [/applebot/, 'Applebot'],
    [/ccbot/, 'CCBot'],
    [/cohere-ai/, 'Cohere-AI'],
    [/mistralai-user/, 'MistralAI'],
    [/youbot/, 'YouBot'],
    [/diffbot/, 'Diffbot'],
    [/timpibot/, 'Timpibot'],
    [/omgili|webzio/, 'Webz.io'],
    [/yandexbot|yandeximages|yandex/, 'YandexBot'],
    [/duckduckbot|duckassistbot/, 'DuckDuckBot'],
    [/baiduspider/, 'Baiduspider'],
    [/petalbot/, 'PetalBot'],
    [/seznambot/, 'SeznamBot'],
    [/sogou/, 'SogouSpider'],
    [/qwantify|qwantbot/, 'Qwantify'],
    [/coccocbot/, 'CocCocBot'],
    [/mojeekbot/, 'MojeekBot'],
    [/ahrefsbot|ahrefssiteaudit/, 'AhrefsBot'],
    [/semrushbot|siteauditbot/, 'SemrushBot'],
    [/mj12bot/, 'MJ12bot'],
    [/dotbot/, 'DotBot'],
    [/blexbot/, 'BLEXBot'],
    [/dataforseobot/, 'DataForSeoBot'],
    [/screaming frog/, 'ScreamingFrog'],
    [/ia_archiver|archive\.org_bot/, 'Archive.org'],
    [/chrome-lighthouse|lighthouse/, 'Lighthouse'],
    [/whatsapp/, 'WhatsAppBot'],
    [/telegrambot/, 'TelegramBot'],
    [/facebookexternalhit|facebot/, 'FacebookPreview'],
    [/twitterbot/, 'X/TwitterBot'],
    [/linkedinbot/, 'LinkedInBot'],
    [/discordbot/, 'DiscordBot'],
    [/slackbot/, 'SlackBot'],
    [/pinterestbot|pinterest/, 'PinterestBot'],
    [/uptimerobot|better stack|statuscake|pingdom|hetrixtools/, 'UptimeMonitor'],
    [/headlesschrome/, 'HeadlessChrome'],
  ];

  for (const [pattern, name] of bots) {
    if (pattern.test(lower)) {
      return { isBot: true, botName: name };
    }
  }

  if (/bot|crawl|spider|slurp|fetcher|scraper|archiver/.test(lower)) {
    const extracted = extractGenericCrawlerToken(raw);
    return { isBot: true, botName: extracted || 'CrawlerLainnya' };
  }

  return { isBot: false, botName: null };
}
