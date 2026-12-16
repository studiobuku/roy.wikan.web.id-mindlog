import { useEffect, useRef } from 'react';
import {
  isManualAdsGloballyReady,
  normalizeAdSlotId,
  normalizeManualAdsConfig,
  normalizePublisherId,
} from '../lib/adsense';
import { isEnglishLang } from '../lib/i18n';
import type { DevLogConfig } from '../types/note';

export type ArticleAdPlacement = 'topArticle' | 'midArticle' | 'bottomArticle';

interface AdSenseSlotProps {
  config: DevLogConfig;
  placement: ArticleAdPlacement;
  noteSlug: string;
  isPublished: boolean;
}

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

export function AdSenseSlot({ config, placement, noteSlug, isPublished }: AdSenseSlotProps) {
  const insRef = useRef<HTMLModElement | null>(null);
  const customContainerRef = useRef<HTMLDivElement | null>(null);
  const pushedKeyRef = useRef<string>('');

  const en = isEnglishLang(config.site.language);
  const parsedPub = normalizePublisherId(config.adsense.publisherId);
  const manual = normalizeManualAdsConfig(config.adsense.manualAds);
  const slot = manual[placement];
  const cleanSlotId = normalizeAdSlotId(slot.slotId);
  const customHtml = (slot.customHtml || '').trim();

  const canRender =
    isPublished &&
    isManualAdsGloballyReady(config) &&
    Boolean(parsedPub) &&
    slot.enabled &&
    (Boolean(cleanSlotId) || Boolean(customHtml));

  const renderKey = `${noteSlug}:${placement}:${parsedPub?.caPub || ''}:${cleanSlotId}:${slot.format}:${customHtml}`;

  useEffect(() => {
    if (!canRender || customHtml) return;
    const insEl = insRef.current;
    if (!insEl) return;
    if (pushedKeyRef.current === renderKey) return;
    if (insEl.getAttribute('data-adsbygoogle-status')) return;

    pushedKeyRef.current = renderKey;
    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
    } catch {
      // Abaikan jika adblocker memblokir adsbygoogle.js
    }
  }, [canRender, customHtml, renderKey]);

  useEffect(() => {
    if (!canRender || !customHtml) return;
    const container = customContainerRef.current;
    if (!container) return;

    container.innerHTML = '';
    const tpl = document.createElement('template');
    tpl.innerHTML = customHtml;

    for (const node of Array.from(tpl.content.childNodes)) {
      if (node.nodeType !== Node.ELEMENT_NODE) continue;
      const el = node as Element;
      if (el.tagName.toLowerCase() === 'script') {
        const script = document.createElement('script');
        for (const attr of Array.from(el.attributes)) {
          script.setAttribute(attr.name, attr.value);
        }
        script.textContent = el.textContent || '';
        container.appendChild(script);
      } else {
        container.appendChild(el.cloneNode(true));
      }
    }
  }, [canRender, customHtml, renderKey]);

  if (!canRender || !parsedPub) {
    return null;
  }

  return (
    <aside
      aria-label={en ? 'Advertisement' : 'Iklan'}
      data-mindlog-ad-placement={placement}
      className="my-7 py-3 px-2 sm:px-4 rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-slate-50/60 dark:bg-slate-900/35 text-center overflow-hidden"
    >
      <p className="text-[10px] uppercase tracking-widest font-semibold text-slate-400 dark:text-slate-500 mb-2 select-none">
        {en ? 'Advertisement' : 'Iklan'}
      </p>

      {customHtml ? (
        <div ref={customContainerRef} className="min-h-[50px]" />
      ) : slot.format === 'in-article' ? (
        <ins
          key={renderKey}
          ref={insRef}
          className="adsbygoogle block text-center"
          data-ad-layout="in-article"
          data-ad-format="fluid"
          data-ad-client={parsedPub.caPub}
          data-ad-slot={cleanSlotId}
        />
      ) : slot.format === 'multiplex' ? (
        <ins
          key={renderKey}
          ref={insRef}
          className="adsbygoogle block"
          data-ad-format="autorelaxed"
          data-ad-client={parsedPub.caPub}
          data-ad-slot={cleanSlotId}
        />
      ) : (
        <ins
          key={renderKey}
          ref={insRef}
          className="adsbygoogle block"
          data-ad-client={parsedPub.caPub}
          data-ad-slot={cleanSlotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      )}
    </aside>
  );
}
