import React from 'react';
import { buildNoteHref, isPlainSpaClick } from '../lib/seo';

export interface HeroHeadingTagProps extends React.HTMLAttributes<HTMLHeadingElement> {
  targetSlug?: string;
  targetTitle?: string;
  baseUrl?: string;
  onOpenNote?: (slug: string) => void;
  en?: boolean;
  children: React.ReactNode;
}

export const HeroHeadingTag: React.FC<HeroHeadingTagProps> = ({
  targetSlug,
  targetTitle,
  baseUrl,
  onOpenNote,
  en = false,
  children,
  ...rest
}) => {
  const cleanSlug = (targetSlug || '').trim();
  if (!cleanSlug) {
    return <h1 {...rest}>{children}</h1>;
  }

  const href = buildNoteHref(cleanSlug, baseUrl);
  const tooltip = targetTitle
    ? en
      ? `Read article: ${targetTitle}`
      : `Baca artikel: ${targetTitle}`
    : en
    ? 'Open source article'
    : 'Buka artikel sumber';

  return (
    <h1 {...rest}>
      <a
        href={href}
        title={tooltip}
        onClick={(e) => {
          if (isPlainSpaClick(e) && onOpenNote) {
            e.preventDefault();
            onOpenNote(cleanSlug);
          }
        }}
        className="block text-inherit no-underline hover:underline decoration-2 underline-offset-4 cursor-pointer transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current rounded-sm"
      >
        {children}
      </a>
    </h1>
  );
};
