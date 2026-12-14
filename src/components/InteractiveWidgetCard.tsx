import { Cpu, RotateCcw, ShieldCheck } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { isEnglishLang } from '../lib/i18n';
import type { SiteLanguage, WidgetBlock } from '../types/note';

interface InteractiveWidgetCardProps {
  block: WidgetBlock;
  language?: SiteLanguage;
  isDark?: boolean;
}

function readHostAccentHex(isDark: boolean): string {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return isDark ? '#38bdf8' : '#2563eb';
  }
  const styles = window.getComputedStyle(document.documentElement);
  const candidate =
    styles.getPropertyValue('--ml-accent').trim() ||
    styles.getPropertyValue('--ml-primary').trim();
  if (/^#[0-9a-fA-F]{3,8}$/.test(candidate) || /^rgb/i.test(candidate)) {
    return candidate;
  }
  return isDark ? '#38bdf8' : '#2563eb';
}

function buildWidgetSrcDoc(block: WidgetBlock, isDark: boolean): string {
  const accent = readHostAccentHex(isDark);
  const bg = isDark ? '#0f172a' : '#ffffff';
  const surface = isDark ? '#111c33' : '#f8fafc';
  const surfaceAlt = isDark ? '#172542' : '#f1f5f9';
  const text = isDark ? '#f1f5f9' : '#0f172a';
  const muted = isDark ? '#94a3b8' : '#475569';
  const border = isDark ? '#23324d' : '#e2e8f0';

  const safeIdLiteral = JSON.stringify(block.id);

  const injectedHead = `<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<style id="mindlog-widget-theme-vars">
  :root {
    color-scheme: ${isDark ? 'dark' : 'light'};
    --ml-bg: ${bg};
    --ml-surface: ${surface};
    --ml-surface-alt: ${surfaceAlt};
    --ml-text: ${text};
    --ml-muted: ${muted};
    --ml-border: ${border};
    --ml-accent: ${accent};
  }
  *, *::before, *::after { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    background: var(--ml-bg);
    color: var(--ml-text);
    font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    line-height: 1.5;
    -webkit-font-smoothing: antialiased;
  }
  body {
    padding: 18px;
    overflow-x: hidden;
  }
</style>`;

  const heightReporterScript = `<script>
(function(){
  var widgetId = ${safeIdLiteral};
  var lastHeight = 0;
  function reportHeight() {
    try {
      var body = document.body;
      var docEl = document.documentElement;
      if (!body || !docEl) return;
      var h = Math.max(body.scrollHeight, body.offsetHeight, docEl.scrollHeight);
      if (h > 100 && Math.abs(h - lastHeight) > 3) {
        lastHeight = h;
        window.parent.postMessage({ type: 'mindlog-widget-height', widgetId: widgetId, height: h }, '*');
      }
    } catch (e) {}
  }
  if (typeof ResizeObserver !== 'undefined') {
    var ro = new ResizeObserver(function(){ reportHeight(); });
    ro.observe(document.documentElement);
    if (document.body) ro.observe(document.body);
  }
  window.addEventListener('load', function(){ setTimeout(reportHeight, 40); setTimeout(reportHeight, 220); });
  document.addEventListener('DOMContentLoaded', function(){ setTimeout(reportHeight, 20); });
  setTimeout(reportHeight, 60);
})();
</script>`;

  const rawPayload = String(block.payload || '').trim();
  const isFullHtmlDoc = /<!doctype\s+html|<html[\s>]/i.test(rawPayload);

  if (isFullHtmlDoc) {
    let doc = rawPayload;
    if (/<head[^>]*>/i.test(doc)) {
      doc = doc.replace(/<head([^>]*)>/i, `<head$1>\n${injectedHead}`);
    } else if (/<html[^>]*>/i.test(doc)) {
      doc = doc.replace(/<html([^>]*)>/i, `<html$1>\n<head>${injectedHead}</head>`);
    }
    if (/<\/body>/i.test(doc)) {
      doc = doc.replace(/<\/body>/i, `${heightReporterScript}\n</body>`);
    } else {
      doc = `${doc}\n${heightReporterScript}`;
    }
    return doc;
  }

  return `<!doctype html>
<html lang="id" data-theme="${isDark ? 'dark' : 'light'}">
<head>
${injectedHead}
</head>
<body>
${rawPayload}
${heightReporterScript}
</body>
</html>`;
}

export function InteractiveWidgetCard({
  block,
  language = 'id-ID',
  isDark = false,
}: InteractiveWidgetCardProps) {
  const en = isEnglishLang(language);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [frameHeight, setFrameHeight] = useState<number>(block.height || 520);
  const [resetNonce, setResetNonce] = useState(0);

  useEffect(() => {
    setFrameHeight(block.height || 520);
  }, [block.height, block.id, block.payload]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!iframeRef.current || event.source !== iframeRef.current.contentWindow) {
        return;
      }
      const data = event.data as
        | { type?: string; widgetId?: string; height?: number }
        | null
        | undefined;
      if (!data || data.type !== 'mindlog-widget-height' || data.widgetId !== block.id) {
        return;
      }
      const nextH = Number(data.height);
      if (!Number.isFinite(nextH)) return;
      const clamped = Math.max(220, Math.min(1600, Math.ceil(nextH) + 6));
      setFrameHeight((prev) => (Math.abs(clamped - prev) > 4 ? clamped : prev));
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [block.id]);

  const srcDoc = useMemo(() => buildWidgetSrcDoc(block, isDark), [block, isDark]);

  return (
    <section
      aria-label={block.title || (en ? 'Interactive Widget' : 'Alat Interaktif')}
      data-no-lightbox="true"
      data-mindlog-widget={block.id}
      className="my-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden"
    >
      <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/95 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-7 h-7 rounded-lg ml-accent-bg-soft flex items-center justify-center shrink-0">
            <Cpu className="w-3.5 h-3.5 ml-accent-text" />
          </span>
          <div className="min-w-0">
            <h3 className="text-xs sm:text-sm font-display font-bold text-slate-900 dark:text-slate-100 truncate">
              {block.title}
            </h3>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 shrink-0">
            <ShieldCheck className="w-3 h-3" />
            <span>{en ? 'Sandboxed Tool' : 'Alat Interaktif'}</span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => setResetNonce((n) => n + 1)}
          title={en ? 'Reset interactive tool' : 'Reset ulang alat'}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
        >
          <RotateCcw className="w-3 h-3" />
          <span>{en ? 'Reset' : 'Reset'}</span>
        </button>
      </div>

      <div className="w-full bg-white dark:bg-slate-900">
        <iframe
          key={`${block.id}-${resetNonce}`}
          ref={iframeRef}
          title={block.title || 'Interactive Tool'}
          srcDoc={srcDoc}
          sandbox="allow-scripts allow-downloads allow-forms"
          referrerPolicy="no-referrer"
          style={{ height: `${frameHeight}px` }}
          className="w-full border-0 block transition-[height] duration-150 ease-out"
        />
      </div>
    </section>
  );
}
