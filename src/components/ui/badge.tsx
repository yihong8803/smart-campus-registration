import { cn } from '@/lib/utils'
import { cva, type VariantProps } from 'class-variance-authority'
import type { HTMLAttributes } from 'react'

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-accent text-accent-foreground',
        secondary: 'border-transparent bg-[var(--utp-slate)] text-white',
        outline: 'border-border text-foreground bg-white',
        success: 'border-transparent bg-[var(--color-success-bg)] text-[var(--color-success)]',
        warning: 'border-transparent bg-[var(--color-warning-bg)] text-[var(--utp-grey-brown)]',
        danger: 'border-transparent bg-red-50 text-red-700',
        muted: 'border-transparent bg-muted text-muted-foreground',
        tertiary: 'border-transparent bg-[var(--utp-brown-light)] text-[var(--utp-brown)]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

export interface BadgeProps
  extends HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}
