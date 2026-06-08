export function validateSessionDateRange(startAt: string, endAt: string): string | null {
  if (!startAt || !endAt) {
    return 'Start time and end time are required.'
  }

  const start = new Date(startAt)
  const end = new Date(endAt)

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return 'Please enter valid start and end times.'
  }

  if (end.getTime() <= start.getTime()) {
    return 'End time must be later than start time.'
  }

  return null
}

/** Inline hint while editing — only when both times are set */
export function getSessionScheduleFieldError(startAt: string, endAt: string): string | null {
  if (!startAt || !endAt) return null

  const start = new Date(startAt)
  const end = new Date(endAt)

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return null
  }

  if (end.getTime() <= start.getTime()) {
    return 'End time must be later than start time.'
  }

  return null
}
