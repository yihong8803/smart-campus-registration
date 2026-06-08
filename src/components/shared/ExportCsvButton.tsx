import { exportToCsv } from '@/lib/csv-export'
import { Button } from '@/components/ui/button'
import { Download } from 'lucide-react'

interface ExportCsvButtonProps<T extends object> {
  filename: string
  rows: T[]
  columns: { key: keyof T; label: string }[]
  disabled?: boolean
}

export function ExportCsvButton<T extends object>({
  filename,
  rows,
  columns,
  disabled,
}: ExportCsvButtonProps<T>) {
  return (
    <Button
      variant="outline"
      disabled={disabled || rows.length === 0}
      onClick={() => exportToCsv(filename, rows, columns)}
    >
      <Download className="h-4 w-4" />
      Export CSV
    </Button>
  )
}
