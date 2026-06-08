/**
 * UTP Smart Registration — programmatic color tokens.
 * Keep in sync with src/styles/colors.css
 */
export const colors = {
  white: '#ffffff',
  blue: '#082e67',
  blueHover: '#0a3d85',
  blueLight: '#e8eef5',
  brown: '#c67d03',
  brownHover: '#a86802',
  brownLight: '#fdf6e8',
  greyBrown: '#92671d',
  greyBrownMuted: '#625337',
  slate: '#343f51',
  slateMuted: '#5c6678',
  border: '#e2e8f0',
  surface: '#f8fafc',
} as const

export type BrandColor = keyof typeof colors
