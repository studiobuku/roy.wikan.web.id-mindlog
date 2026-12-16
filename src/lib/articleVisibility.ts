import type {
  ArticleFeatureVisibility,
  CommentsConfig,
  DevLogConfig,
  Note,
  VisibilityRuleMode,
} from '../types/note';

export type VisibilityFeatureKey = 'comments' | 'toc' | 'related' | 'affiliate';

export interface FeatureVisibilityDetail {
  enabled: boolean;
  source: 'article' | 'tag-hide' | 'tag-show' | 'global';
  matchedTags: string[];
}

export interface ResolvedArticleVisibility {
  comments: boolean;
  toc: boolean;
  related: boolean;
  affiliate: boolean;
  details: {
    comments: FeatureVisibilityDetail;
    toc: FeatureVisibilityDetail;
    related: FeatureVisibilityDetail;
    affiliate: FeatureVisibilityDetail;
  };
}

export function normalizeVisibilityMode(raw: unknown): VisibilityRuleMode {
  if (raw === 'show' || raw === 'hide') return raw;
  return 'inherit';
}

export function normalizeTagKey(raw: unknown): string {
  return String(raw || '')
    .trim()
    .replace(/^#+/, '')
    .toLowerCase()
    .slice(0, 64);
}

export function normalizeArticleVisibility(raw: unknown): ArticleFeatureVisibility | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const src = raw as Record<string, unknown>;
  const comments = normalizeVisibilityMode(src.comments);
  const toc = normalizeVisibilityMode(src.toc);
  const related = normalizeVisibilityMode(src.related);
  const affiliate = normalizeVisibilityMode(src.affiliate);

  const out: ArticleFeatureVisibility = {};
  if (comments !== 'inherit') out.comments = comments;
  if (toc !== 'inherit') out.toc = toc;
  if (related !== 'inherit') out.related = related;
  if (affiliate !== 'inherit') out.affiliate = affiliate;

  return Object.keys(out).length > 0 ? out : undefined;
}

export function hasCustomVisibilityOverride(raw: unknown): boolean {
  return Boolean(normalizeArticleVisibility(raw));
}

export function normalizeTagVisibilityRulesMap(
  raw?: unknown
): Record<string, ArticleFeatureVisibility> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, ArticleFeatureVisibility> = {};
  for (const [rawKey, rawVal] of Object.entries(raw as Record<string, unknown>)) {
    const key = normalizeTagKey(rawKey);
    if (!key) continue;
    const normalized = normalizeArticleVisibility(rawVal);
    if (!normalized) continue;
    out[key] = normalized;
    if (Object.keys(out).length >= 200) break;
  }
  return out;
}

function resolveSingleFeature(
  feature: VisibilityFeatureKey,
  globalEnabled: boolean,
  normalizedTags: string[],
  tagRules: Record<string, ArticleFeatureVisibility>,
  articleVisibility?: ArticleFeatureVisibility | null
): FeatureVisibilityDetail {
  const articleMode = normalizeVisibilityMode(articleVisibility?.[feature]);
  if (articleMode === 'show') {
    return { enabled: true, source: 'article', matchedTags: [] };
  }
  if (articleMode === 'hide') {
    return { enabled: false, source: 'article', matchedTags: [] };
  }

  const hideTags: string[] = [];
  const showTags: string[] = [];

  for (const tag of normalizedTags) {
    const rule = tagRules[tag];
    if (!rule) continue;
    const mode = normalizeVisibilityMode(rule[feature]);
    if (mode === 'hide') hideTags.push(tag);
    else if (mode === 'show') showTags.push(tag);
  }

  // Restrictive priority across multiple tags: any tag set to 'hide' disables the feature.
  if (hideTags.length > 0) {
    return { enabled: false, source: 'tag-hide', matchedTags: hideTags };
  }
  if (showTags.length > 0) {
    return { enabled: true, source: 'tag-show', matchedTags: showTags };
  }

  return { enabled: globalEnabled, source: 'global', matchedTags: [] };
}

export function resolveArticleVisibility(
  config: {
    site?: Partial<DevLogConfig['site']> | null;
    comments?: Partial<CommentsConfig> | null;
  },
  note?: Pick<Note, 'tags' | 'visibility'> | null
): ResolvedArticleVisibility {
  const globalComments = config.comments?.enabled !== false;
  const globalToc = config.site?.showArticleToc !== false;
  const globalRelated = config.site?.showInlineRelated !== false;
  const globalAffiliate = Boolean(config.site?.shopeeRotator?.enabled);

  const tagRules = normalizeTagVisibilityRulesMap(config.site?.tagVisibilityRules);
  const seenTags = new Set<string>();
  const normalizedTags: string[] = [];
  for (const rawTag of note?.tags || []) {
    const key = normalizeTagKey(rawTag);
    if (!key || seenTags.has(key)) continue;
    seenTags.add(key);
    normalizedTags.push(key);
  }

  const articleVis = note?.visibility;
  const comments = resolveSingleFeature(
    'comments',
    globalComments,
    normalizedTags,
    tagRules,
    articleVis
  );
  const toc = resolveSingleFeature('toc', globalToc, normalizedTags, tagRules, articleVis);
  const related = resolveSingleFeature(
    'related',
    globalRelated,
    normalizedTags,
    tagRules,
    articleVis
  );
  const affiliate = resolveSingleFeature(
    'affiliate',
    globalAffiliate,
    normalizedTags,
    tagRules,
    articleVis
  );

  return {
    comments: comments.enabled,
    toc: toc.enabled,
    related: related.enabled,
    affiliate: affiliate.enabled,
    details: { comments, toc, related, affiliate },
  };
}
