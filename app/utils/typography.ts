import React from 'react';

export interface TypographyStyle {
  className: string;
  style?: React.CSSProperties;
}

export interface SubtitleTypographyStyle extends TypographyStyle {
  barStyle?: React.CSSProperties;
  barClass?: string;
}

/**
 * Resolves title color into CSS classes or inline style for custom hex colors.
 */
export function resolveTitleColor(
  color?: string | null,
  customColor?: string | null,
  fallbackClass: string = 'text-gray-900'
): TypographyStyle {
  if (color === 'custom' && customColor?.trim()) {
    return { className: '', style: { color: customColor.trim() } };
  }
  switch (color) {
    case 'white':
      return { className: 'text-white' };
    case 'dark':
      return { className: 'text-gray-900' };
    case 'blue':
      return { className: 'text-[#005288]' };
    case 'muted':
      return { className: 'text-gray-500' };
    default:
      return { className: fallbackClass };
  }
}

/**
 * Resolves title font size into Tailwind CSS classes.
 */
export function resolveTitleSize(
  size?: string | null,
  fallbackClass: string = 'text-3xl'
): string {
  switch (size) {
    case 'sm':
      return 'text-xl md:text-2xl';
    case 'md':
      return 'text-2xl md:text-3xl';
    case 'lg':
      return 'text-2xl md:text-4xl';
    case 'xl':
      return 'text-3xl md:text-5xl';
    case '2xl':
      return 'text-3xl md:text-5xl lg:text-6xl';
    default:
      return fallbackClass;
  }
}

/**
 * Resolves subtitle color into CSS classes and optional bar background color.
 */
export function resolveSubtitleColor(
  color?: string | null,
  customColor?: string | null,
  fallbackClass: string = 'text-[#005288]'
): SubtitleTypographyStyle {
  if (color === 'custom' && customColor?.trim()) {
    const trimmed = customColor.trim();
    return {
      className: '',
      style: { color: trimmed },
      barStyle: { backgroundColor: trimmed },
    };
  }
  switch (color) {
    case 'white':
      return {
        className: 'text-white',
        barClass: 'bg-white',
        barStyle: { backgroundColor: '#ffffff' },
      };
    case 'dark':
      return {
        className: 'text-gray-900',
        barClass: 'bg-gray-900',
        barStyle: { backgroundColor: '#111827' },
      };
    case 'blue':
      return {
        className: 'text-[#005288]',
        barClass: 'bg-[#005288]',
        barStyle: { backgroundColor: '#005288' },
      };
    case 'muted':
      return {
        className: 'text-gray-500',
        barClass: 'bg-gray-500',
        barStyle: { backgroundColor: '#6b7280' },
      };
    default:
      return {
        className: fallbackClass,
        barClass: 'bg-[#005288]',
        barStyle: undefined,
      };
  }
}

/**
 * Resolves subtitle font size into Tailwind CSS classes.
 */
export function resolveSubtitleSize(
  size?: string | null,
  fallbackClass: string = 'text-[10px]'
): string {
  switch (size) {
    case 'sm':
      return 'text-xs';
    case 'md':
      return 'text-sm';
    case 'lg':
      return 'text-base';
    default:
      return fallbackClass;
  }
}

/**
 * Resolves description text color into CSS classes or inline style for custom hex colors.
 */
export function resolveDescriptionColor(
  color?: string | null,
  customColor?: string | null,
  fallbackClass: string = 'text-gray-500'
): TypographyStyle {
  return resolveTitleColor(color, customColor, fallbackClass);
}

/**
 * Resolves description font size into Tailwind CSS classes.
 */
export function resolveDescriptionSize(
  size?: string | null,
  fallbackClass: string = 'text-sm md:text-base'
): string {
  switch (size) {
    case 'xs':
      return 'text-xs';
    case 'sm':
      return 'text-sm';
    case 'md':
      return 'text-sm md:text-base';
    case 'lg':
      return 'text-base md:text-lg';
    case 'xl':
      return 'text-base md:text-xl';
    case '2xl':
      return 'text-lg md:text-2xl';
    default:
      return fallbackClass;
  }
}

/**
 * Resolves a bold checkbox boolean into Tailwind CSS font-weight class,
 * preserving the caller's default weight when unset (undefined/null).
 */
export function resolveFontWeight(
  bold?: boolean | null,
  defaultWeight: 'font-light' | 'font-normal' | 'font-bold' = 'font-light'
): string {
  if (bold === true) return 'font-bold';
  if (bold === false) return defaultWeight === 'font-bold' ? 'font-normal' : defaultWeight;
  return defaultWeight;
}

const TOP_PADDING_MAP: Record<string, string> = {
  none: 'pt-0',
  xs: 'pt-4',
  sm: 'pt-8',
  md: 'pt-12',
  lg: 'pt-16',
  xl: 'pt-24',
};

const BOTTOM_PADDING_MAP: Record<string, string> = {
  none: 'pb-0',
  xs: 'pb-4',
  sm: 'pb-8',
  md: 'pb-12',
  lg: 'pb-16',
  xl: 'pb-24',
};

/**
 * Resolves Editorial / section top & bottom padding options into explicit Tailwind utility classes.
 */
export function resolveSectionPadding(
  paddingTop?: string | null,
  paddingBottom?: string | null,
  fallbackTop: string = 'pt-12',
  fallbackBottom: string = 'pb-12'
): string {
  const topClass = (paddingTop && TOP_PADDING_MAP[paddingTop]) || fallbackTop;
  const bottomClass = (paddingBottom && BOTTOM_PADDING_MAP[paddingBottom]) || fallbackBottom;
  return `${topClass} ${bottomClass}`;
}
