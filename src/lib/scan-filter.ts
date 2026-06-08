import type { ScanRecord } from '@/types'

export function filterScanRecordsBySearch(records: ScanRecord[], query: string): ScanRecord[] {
  const trimmed = query.trim().toLowerCase()
  if (!trimmed) return records

  return records.filter(
    (record) =>
      record.studentId.toLowerCase().includes(trimmed) ||
      record.studentName.toLowerCase().includes(trimmed) ||
      record.studentEmail.toLowerCase().includes(trimmed),
  )
}
