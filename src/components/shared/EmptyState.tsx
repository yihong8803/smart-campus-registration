import { ClipboardList } from 'lucide-react'

export function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-[var(--utp-surface)] py-16 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--utp-blue-light)]">
        <ClipboardList className="h-7 w-7 text-primary" />
      </div>
      <h3 className="text-lg font-semibold text-[var(--utp-blue)]">{title}</h3>
      {description ? (
        <p className="mt-2 max-w-md px-4 text-sm text-muted-foreground">{description}</p>
      ) : null}
    </div>
  )
}
