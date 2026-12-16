import type { CSSProperties } from 'react';
import type { ReadingFontPresetId } from '../types/note';

export interface ReadingFontPresetMeta {
  id: ReadingFontPresetId;
  nameId: string;
  nameEn: string;
  audienceId: string;
  audienceEn: string;
  descriptionId: string;
  descriptionEn: string;
  bodyPx: number;
  bodyRem: string;
  bodyLineHeight: string;
  tocItemPx: number;
  tocItemRem: string;
  tocSubPx: number;
  tocSubRem: string;
  tocIndexPx: number;
  tocIndexRem: string;
  tocHeaderPx: number;
  tocHeaderRem: string;
}

export const DEFAULT_READING_FONT_PRESET: ReadingFontPresetId = 'mahasiswa';

export const READING_FONT_PRESET_OPTIONS: ReadingFontPresetMeta[] = [
  {
    id: 'pelajar',
    nameId: 'Pelajar',
    nameEn: 'Students',
    audienceId: 'Mata Muda · Fokus Padat',
    audienceEn: 'Young Eyes · Compact Study',
    descriptionId:
      'Ukuran ringkas untuk mata tajam pelajar agar lebih banyak paragraf & daftar isi muat dalam satu layar.',
    descriptionEn:
      'Crisp, compact sizing tailored for sharp young eyes so more paragraphs and TOC entries fit cleanly per screen.',
    bodyPx: 16,
    bodyRem: '1rem',
    bodyLineHeight: '1.66',
    tocItemPx: 13,
    tocItemRem: '0.8125rem',
    tocSubPx: 12.5,
    tocSubRem: '0.78125rem',
    tocIndexPx: 11,
    tocIndexRem: '0.6875rem',
    tocHeaderPx: 11,
    tocHeaderRem: '0.6875rem',
  },
  {
    id: 'mahasiswa',
    nameId: 'Mahasiswa',
    nameEn: 'University',
    audienceId: 'Standar Editorial · Seimbang',
    audienceEn: 'Editorial Standard · Balanced',
    descriptionId:
      'Proporsi seimbang untuk bacaan panjang, riset, dan dokumentasi teknis tanpa terasa terlalu rapat maupun kebesaran.',
    descriptionEn:
      'Balanced editorial proportions for long-form reading, research, and technical docs with comfortable rhythm.',
    bodyPx: 17.5,
    bodyRem: '1.09375rem',
    bodyLineHeight: '1.75',
    tocItemPx: 14,
    tocItemRem: '0.875rem',
    tocSubPx: 13,
    tocSubRem: '0.8125rem',
    tocIndexPx: 11.5,
    tocIndexRem: '0.71875rem',
    tocHeaderPx: 11.5,
    tocHeaderRem: '0.71875rem',
  },
  {
    id: 'dewasa',
    nameId: 'Dewasa',
    nameEn: 'Adult',
    audienceId: 'Nyaman & Longgar · Anti-Lelah',
    audienceEn: 'Relaxed & Airy · Low Fatigue',
    descriptionId:
      'Huruf lebih lega dengan jarak antarbaris longgar untuk menjaga kenyamanan mata pembaca dewasa saat membaca lama.',
    descriptionEn:
      'Generous type size and airy line spacing designed to reduce eye strain for adult readers during extended sessions.',
    bodyPx: 19,
    bodyRem: '1.1875rem',
    bodyLineHeight: '1.8',
    tocItemPx: 15,
    tocItemRem: '0.9375rem',
    tocSubPx: 14,
    tocSubRem: '0.875rem',
    tocIndexPx: 12.5,
    tocIndexRem: '0.78125rem',
    tocHeaderPx: 12,
    tocHeaderRem: '0.75rem',
  },
  {
    id: 'manula',
    nameId: 'Manula',
    nameEn: 'Senior',
    audienceId: 'Huruf Besar · Ramah Lansia',
    audienceEn: 'Large Print · Senior Friendly',
    descriptionId:
      'Ukuran teks artikel dan daftar isi ekstra besar dengan spasi luas agar mudah terbaca oleh mata senior tanpa perlu zoom.',
    descriptionEn:
      'Extra-large article body and TOC text with generous line height for effortless reading by senior readers without zooming.',
    bodyPx: 21,
    bodyRem: '1.3125rem',
    bodyLineHeight: '1.88',
    tocItemPx: 16.5,
    tocItemRem: '1.03125rem',
    tocSubPx: 15.5,
    tocSubRem: '0.96875rem',
    tocIndexPx: 13.5,
    tocIndexRem: '0.84375rem',
    tocHeaderPx: 13,
    tocHeaderRem: '0.8125rem',
  },
];

export function isValidReadingFontPreset(value: unknown): value is ReadingFontPresetId {
  return (
    value === 'pelajar' ||
    value === 'mahasiswa' ||
    value === 'dewasa' ||
    value === 'manula'
  );
}

export function resolveReadingFontPreset(value?: unknown): ReadingFontPresetMeta {
  if (isValidReadingFontPreset(value)) {
    const found = READING_FONT_PRESET_OPTIONS.find((item) => item.id === value);
    if (found) return found;
  }
  return READING_FONT_PRESET_OPTIONS[1]; // mahasiswa
}

export function getArticleTypographyVars(presetId?: unknown): CSSProperties {
  const preset = resolveReadingFontPreset(presetId);
  return {
    '--ml-article-body-size': preset.bodyRem,
    '--ml-article-body-lh': preset.bodyLineHeight,
    '--ml-toc-item-size': preset.tocItemRem,
    '--ml-toc-sub-size': preset.tocSubRem,
    '--ml-toc-index-size': preset.tocIndexRem,
    '--ml-toc-header-size': preset.tocHeaderRem,
  } as CSSProperties;
}
