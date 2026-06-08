export function getPortalBaseUrl(): string {
  return typeof window !== 'undefined'
    ? window.location.origin
    : 'https://utp-smart-registration.vercel.app'
}

export function getFullPortalUrl(portalSlug: string): string {
  return `${getPortalBaseUrl()}/devices/${portalSlug}`
}
