import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { isEnglishLang } from '../lib/i18n';
import type { SiteLanguage } from '../types/note';

interface ShareBarProps {
  title: string;
  url: string;
  hookText?: string;
  compact?: boolean;
  language?: SiteLanguage;
}

export function ShareBar({ title, url, hookText, compact = false, language = 'id-ID' }: ShareBarProps) {
  const [copiedSource, setCopiedSource] = useState<'ig' | 'caption' | null>(null);
  const en = isEnglishLang(language);

  const shareTitle = title.trim();
  const cleanHook = (hookText || '').trim();
  const shareText = cleanHook ? `${shareTitle}\n${cleanHook}` : shareTitle;
  const xShareText = cleanHook ? `${shareTitle} — ${cleanHook}`.slice(0, 220) : shareTitle;
  const safeUrl = url.trim();

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n\n${safeUrl}`)}`;
  const telegramHref = `https://t.me/share/url?url=${encodeURIComponent(safeUrl)}&text=${encodeURIComponent(shareText)}`;
  const xHref = `https://x.com/intent/tweet?url=${encodeURIComponent(safeUrl)}&text=${encodeURIComponent(xShareText)}`;
  const facebookHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(safeUrl)}`;
  const linkedinHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(safeUrl)}`;

  const handleCopyCaption = async (source: 'ig' | 'caption') => {
    try {
      await navigator.clipboard.writeText(`${shareText}\n\n${safeUrl}`);
      setCopiedSource(source);
      setTimeout(() => setCopiedSource(null), 3200);
    } catch {
      // Clipboard may be restricted in non-HTTPS contexts; anchor navigation still proceeds
    }
  };

  const buttonClass =
    'inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 text-slate-700 dark:text-slate-200 hover:border-[var(--ml-accent)] hover:text-[var(--ml-accent-text)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ml-accent)]';

  return (
    <section
      aria-label={en ? 'Share to your social media' : 'Bagikan ke medsos-mu'}
      className={
        compact
          ? 'pt-6 mt-8 border-t border-slate-200 dark:border-slate-800'
          : 'pt-6 border-t border-slate-200 dark:border-slate-800'
      }
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-end gap-3">
        <div className="sm:text-right">
          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            {en ? 'Share to your social media' : 'Bagikan ke medsos-mu'}
          </p>
          {copiedSource && (
            <p className="text-[11px] text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1 mt-0.5">
              <Check className="w-3 h-3 shrink-0" />
              <span>
                {copiedSource === 'ig'
                  ? en
                    ? 'Caption, hook & URL copied — ready to paste on Instagram.'
                    : 'Judul, hook & URL disalin — siap ditempel di Instagram.'
                  : en
                  ? 'Title, hook & link copied to clipboard.'
                  : 'Judul, hook & tautan disalin ke clipboard.'}
              </span>
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* WhatsApp */}
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={en ? 'Share on WhatsApp' : 'Bagikan ke WhatsApp'}
            title={en ? 'Share on WhatsApp' : 'Bagikan ke WhatsApp'}
            className={buttonClass}
          >
            <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] fill-current" aria-hidden="true">
              <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.07c-.24.68-1.4 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12-.42-.14-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.93-4.37-.14-.19-1.18-1.57-1.18-3 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.78-.36h.56c.18 0 .42-.07.66.5.24.58.82 2 .89 2.15.07.15.12.32.02.51-.1.19-.15.31-.29.48-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.29.76 1.25 1.63 2.02 1.12 1 2.06 1.31 2.35 1.46.29.15.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.15.48.22.55.34.07.12.07.7-.17 1.38z" />
            </svg>
          </a>

          {/* Telegram */}
          <a
            href={telegramHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={en ? 'Share on Telegram' : 'Bagikan ke Telegram'}
            title={en ? 'Share on Telegram' : 'Bagikan ke Telegram'}
            className={buttonClass}
          >
            <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] fill-current" aria-hidden="true">
              <path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z" />
            </svg>
          </a>

          {/* X (Twitter) */}
          <a
            href={xHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={en ? 'Share on X' : 'Bagikan ke X'}
            title={en ? 'Share on X' : 'Bagikan ke X'}
            className={buttonClass}
          >
            <svg viewBox="0 0 24 24" className="w-[17px] h-[17px] fill-current" aria-hidden="true">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
          </a>

          {/* LinkedIn */}
          <a
            href={linkedinHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={en ? 'Share on LinkedIn' : 'Bagikan ke LinkedIn'}
            title={en ? 'Share on LinkedIn' : 'Bagikan ke LinkedIn'}
            className={buttonClass}
          >
            <svg viewBox="0 0 24 24" className="w-[17px] h-[17px] fill-current" aria-hidden="true">
              <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
            </svg>
          </a>

          {/* Instagram (copies caption + URL & opens Instagram) */}
          <a
            href="https://www.instagram.com/"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => void handleCopyCaption('ig')}
            aria-label={
              en
                ? 'Share to Instagram (copy caption & open Instagram)'
                : 'Bagikan ke Instagram (salin caption & buka Instagram)'
            }
            title={
              en
                ? 'Share to Instagram (copy caption & open Instagram)'
                : 'Bagikan ke Instagram (salin caption & buka Instagram)'
            }
            className={buttonClass}
          >
            <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] fill-current" aria-hidden="true">
              <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5zm8.9 1.35a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 1.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4z" />
            </svg>
          </a>

          {/* Facebook */}
          <a
            href={facebookHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={en ? 'Share on Facebook' : 'Bagikan ke Facebook'}
            title={en ? 'Share on Facebook' : 'Bagikan ke Facebook'}
            className={buttonClass}
          >
            <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] fill-current" aria-hidden="true">
              <path d="M13.5 22v-8.2h2.75l.41-3.2H13.5V8.55c0-.93.26-1.56 1.59-1.56h1.7V4.12c-.29-.04-1.3-.12-2.48-.12-2.45 0-4.13 1.5-4.13 4.24v2.36H7.4v3.2h2.78V22h3.32z" />
            </svg>
          </a>

          {/* Copy Rich Caption + Hook + Link */}
          <button
            type="button"
            onClick={() => void handleCopyCaption('caption')}
            aria-label={en ? 'Copy caption and link' : 'Salin judul, hook & tautan'}
            title={en ? 'Copy caption and link' : 'Salin judul, hook & tautan'}
            className={buttonClass}
          >
            {copiedSource === 'caption' ? (
              <Check className="w-[17px] h-[17px] text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Copy className="w-[17px] h-[17px]" />
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
