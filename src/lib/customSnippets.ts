import type { CustomSnippetsConfig, DevLogConfig } from '../types/note';

export const MAX_CUSTOM_SNIPPET_CHARS = 16_000;

export function createDefaultCustomSnippetsConfig(): CustomSnippetsConfig {
  return {
    enabled: false,
    publicOnly: true,
    headHtml: '',
    bodyHtml: '',
  };
}

export function normalizeCustomSnippetsConfig(
  raw?: Partial<CustomSnippetsConfig> | null
): CustomSnippetsConfig {
  if (!raw || typeof raw !== 'object') {
    return createDefaultCustomSnippetsConfig();
  }
  return {
    enabled: Boolean(raw.enabled),
    publicOnly: raw.publicOnly !== false,
    headHtml: typeof raw.headHtml === 'string' ? raw.headHtml.slice(0, MAX_CUSTOM_SNIPPET_CHARS) : '',
    bodyHtml: typeof raw.bodyHtml === 'string' ? raw.bodyHtml.slice(0, MAX_CUSTOM_SNIPPET_CHARS) : '',
  };
}

/**
 * Deterministic 32-bit FNV-1a signature (hex) matching worker.js, Edge function, and generate-seo.mjs.
 */
export function computeSnippetSignature(raw: string): string {
  const clean = String(raw || '').trim();
  if (!clean) return '';
  let hash = 0x811c9dc5;
  for (let i = 0; i < clean.length; i++) {
    hash ^= clean.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export interface SnippetAnalysisResult {
  totalElements: number;
  scripts: number;
  metas: number;
  links: number;
  styles: number;
  noscripts: number;
  others: number;
  warnings: string[];
}

export function analyzeHtmlSnippet(
  rawHtml: string,
  slot: 'head' | 'body',
  en = false
): SnippetAnalysisResult {
  const trimmed = rawHtml.trim();
  if (!trimmed) {
    return {
      totalElements: 0,
      scripts: 0,
      metas: 0,
      links: 0,
      styles: 0,
      noscripts: 0,
      others: 0,
      warnings: [],
    };
  }

  const warnings: string[] = [];

  const openScripts = (trimmed.match(/<script\b[^>]*>/gi) || []).length;
  const closeScripts = (trimmed.match(/<\/script\s*>/gi) || []).length;
  if (openScripts !== closeScripts) {
    warnings.push(
      en
        ? `Unbalanced <script> tags detected (${openScripts} opening, ${closeScripts} closing).`
        : `Jumlah tag pembuka <script> (${openScripts}) dan penutup </script> (${closeScripts}) tidak seimbang.`
    );
  }

  if (typeof DOMParser === 'undefined') {
    return {
      totalElements: openScripts,
      scripts: openScripts,
      metas: 0,
      links: 0,
      styles: 0,
      noscripts: 0,
      others: 0,
      warnings,
    };
  }

  const doc = new DOMParser().parseFromString(
    slot === 'head'
      ? `<!doctype html><html><head>${trimmed}</head><body></body></html>`
      : `<!doctype html><html><head></head><body>${trimmed}</body></html>`,
    'text/html'
  );

  const container = slot === 'head' ? doc.head : doc.body;
  const children = Array.from(container.children);
  const allElements = Array.from(container.querySelectorAll('*'));

  let scripts = 0;
  let metas = 0;
  let links = 0;
  let styles = 0;
  let noscripts = 0;
  let others = 0;

  for (const el of allElements) {
    const tag = el.tagName.toLowerCase();
    if (tag === 'script') scripts++;
    else if (tag === 'meta') metas++;
    else if (tag === 'link') links++;
    else if (tag === 'style') styles++;
    else if (tag === 'noscript') noscripts++;
    else others++;
  }

  if (slot === 'head') {
    const invalidHeadChildren = children.filter((el) => {
      const tag = el.tagName.toLowerCase();
      return !['script', 'meta', 'link', 'style', 'noscript', 'base', 'title'].includes(tag);
    });
    if (invalidHeadChildren.length > 0) {
      warnings.push(
        en
          ? `Non-metadata element (<${invalidHeadChildren[0].tagName.toLowerCase()}>) placed in <head>; consider moving visual/widget tags to <body>.`
          : `Elemen visual (<${invalidHeadChildren[0].tagName.toLowerCase()}>) ditemukan di <head>; pertimbangkan memindahkannya ke slot <body>.`
      );
    }
  } else {
    const headOnlyInBody = children.filter((el) => el.tagName.toLowerCase() === 'meta');
    if (headOnlyInBody.length > 0) {
      warnings.push(
        en
          ? '<meta> verification tags belong in the <head> slot, not <body>.'
          : 'Tag verifikasi <meta> sebaiknya ditempatkan di slot <head>, bukan di <body>.'
      );
    }
  }

  if (children.length === 0 && trimmed.length > 0) {
    warnings.push(
      en
        ? 'No valid HTML elements detected (plain text or unclosed tags only).'
        : 'Tidak ada elemen HTML valid yang terdeteksi (hanya teks biasa atau tag belum tertutup).'
    );
  }

  return {
    totalElements: children.length,
    scripts,
    metas,
    links,
    styles,
    noscripts,
    others,
    warnings,
  };
}

let activeHeadSignature: string | null = null;
let activeBodySignature: string | null = null;

function recreateElementWithExecutableScripts(
  el: Element,
  slot: 'head' | 'body',
  signature: string
): Element {
  if (el.tagName.toLowerCase() === 'script') {
    const script = document.createElement('script');
    for (const attr of Array.from(el.attributes)) {
      script.setAttribute(attr.name, attr.value);
    }
    script.textContent = el.textContent || '';
    script.setAttribute('data-mindlog-custom-snippet', slot);
    script.setAttribute('data-mindlog-snippet-sig', signature);
    return script;
  }

  const clone = el.cloneNode(true) as Element;
  clone.setAttribute('data-mindlog-custom-snippet', slot);
  clone.setAttribute('data-mindlog-snippet-sig', signature);

  const nestedScripts = Array.from(clone.querySelectorAll('script'));
  for (const oldScript of nestedScripts) {
    const freshScript = document.createElement('script');
    for (const attr of Array.from(oldScript.attributes)) {
      freshScript.setAttribute(attr.name, attr.value);
    }
    freshScript.textContent = oldScript.textContent || '';
    oldScript.replaceWith(freshScript);
  }

  return clone;
}

function clearInjectedSlot(slot: 'head' | 'body'): void {
  const nodes = document.querySelectorAll(`[data-mindlog-custom-snippet="${slot}"]`);
  nodes.forEach((n) => n.remove());
}

function injectSlotHtml(
  target: HTMLElement | null,
  rawHtml: string,
  slot: 'head' | 'body',
  signature: string
): void {
  if (!target || !rawHtml.trim()) return;
  const tpl = document.createElement('template');
  tpl.innerHTML = rawHtml;
  const nodes = Array.from(tpl.content.childNodes);

  for (const node of nodes) {
    if (node.nodeType === Node.ELEMENT_NODE) {
      const prepared = recreateElementWithExecutableScripts(node as Element, slot, signature);
      target.appendChild(prepared);
    }
  }
}

/**
 * Menyuntikkan snippet HTML/JS kustom ke <head> dan <body> secara dinamis.
 * Menghindari injeksi ulang apabila SSR/Edge sudah menyisipkan signature yang identik.
 */
export function syncCustomSnippets(config: DevLogConfig, isAdminRoute: boolean): void {
  if (typeof document === 'undefined') return;

  const snippets = normalizeCustomSnippetsConfig(config.site.customSnippets);
  const shouldInject = snippets.enabled && !(snippets.publicOnly && isAdminRoute);

  const targetHeadSig = shouldInject ? computeSnippetSignature(snippets.headHtml) : '';
  const targetBodySig = shouldInject ? computeSnippetSignature(snippets.bodyHtml) : '';

  const ssrHeadMeta = document.querySelector<HTMLMetaElement>(
    'meta[name="mindlog-ssr-snippets-head"]'
  );
  const ssrBodyMeta = document.querySelector<HTMLMetaElement>(
    'meta[name="mindlog-ssr-snippets-body"]'
  );
  const ssrHeadSig = ssrHeadMeta?.content?.trim() || '';
  const ssrBodySig = ssrBodyMeta?.content?.trim() || '';

  if (activeHeadSignature === null && targetHeadSig && ssrHeadSig === targetHeadSig) {
    activeHeadSignature = targetHeadSig;
  } else if (activeHeadSignature !== targetHeadSig) {
    clearInjectedSlot('head');
    if (targetHeadSig) {
      injectSlotHtml(document.head, snippets.headHtml, 'head', targetHeadSig);
    }
    activeHeadSignature = targetHeadSig;
  }

  if (activeBodySignature === null && targetBodySig && ssrBodySig === targetBodySig) {
    activeBodySignature = targetBodySig;
  } else if (activeBodySignature !== targetBodySig) {
    clearInjectedSlot('body');
    if (targetBodySig) {
      injectSlotHtml(document.body, snippets.bodyHtml, 'body', targetBodySig);
    }
    activeBodySignature = targetBodySig;
  }
}
