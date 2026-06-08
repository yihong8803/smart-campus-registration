/** Shared class for primary action links (matches Button default variant). */
export const primaryLinkClass =
  'inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:brightness-110 cursor-pointer sm:w-auto'

export const textLinkClass =
  'text-sm font-medium text-primary underline-offset-4 hover:underline cursor-pointer'

export const outlineLinkClass =
  'inline-flex min-h-11 w-full items-center justify-center rounded-lg border-2 border-primary bg-transparent px-4 text-sm font-semibold text-primary transition-colors hover:bg-accent cursor-pointer sm:w-auto'

/** Icon-only primary action (e.g. create on mobile). */
export const iconPrimaryLinkClass =
  'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm transition-all hover:brightness-110 cursor-pointer'

/** Compact edit control for the mobile app header. */
export const mobileEditLinkClass =
  'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border bg-white text-primary shadow-sm transition-colors hover:bg-[var(--utp-blue-light)]/50 cursor-pointer'
