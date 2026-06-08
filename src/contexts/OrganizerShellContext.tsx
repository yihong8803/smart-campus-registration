import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

export interface OrganizerMobileHeaderConfig {
  /** Shown in the app header instead of "Organizer Portal" (typically device name). */
  title: string
  backTo?: string
  backLabel?: string
  editTo?: string
  editLabel?: string
  rightAction?: ReactNode
}

interface OrganizerShellContextValue {
  mobileHeader: OrganizerMobileHeaderConfig | null
  setMobileHeader: (config: OrganizerMobileHeaderConfig | null) => void
}

const OrganizerShellContext = createContext<OrganizerShellContextValue | null>(null)

export function OrganizerShellProvider({ children }: { children: ReactNode }) {
  const [mobileHeader, setMobileHeaderState] = useState<OrganizerMobileHeaderConfig | null>(null)

  const setMobileHeader = useCallback((config: OrganizerMobileHeaderConfig | null) => {
    setMobileHeaderState(config)
  }, [])

  const value = useMemo(
    () => ({ mobileHeader, setMobileHeader }),
    [mobileHeader, setMobileHeader],
  )

  return (
    <OrganizerShellContext.Provider value={value}>{children}</OrganizerShellContext.Provider>
  )
}

export function useOrganizerShell() {
  const ctx = useContext(OrganizerShellContext)
  if (!ctx) {
    throw new Error('useOrganizerShell must be used within OrganizerShellProvider')
  }
  return ctx
}

/** Register mobile header content for the current organizer page (cleared on unmount). */
export function useOrganizerMobileHeader(config: OrganizerMobileHeaderConfig | null) {
  const { setMobileHeader } = useOrganizerShell()

  useEffect(() => {
    setMobileHeader(config)
    return () => setMobileHeader(null)
  }, [
    setMobileHeader,
    config?.title,
    config?.backTo,
    config?.backLabel,
    config?.editTo,
    config?.editLabel,
    config?.rightAction,
  ])
}
