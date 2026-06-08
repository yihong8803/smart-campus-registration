import { QRCodeSVG } from 'qrcode.react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Copy } from 'lucide-react'
import { useState } from 'react'

interface DevicePortalQrProps {
  portalUrl: string
}

export function DevicePortalQr({ portalUrl }: DevicePortalQrProps) {
  const [copied, setCopied] = useState(false)

  async function copyLink() {
    await navigator.clipboard.writeText(portalUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Device Portal QR</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4">
        <div className="rounded-xl bg-white p-4">
          <QRCodeSVG value={portalUrl} size={180} />
        </div>
        <p className="break-all text-center text-sm text-muted-foreground">{portalUrl}</p>
        <Button variant="outline" onClick={copyLink}>
          <Copy className="h-4 w-4" />
          {copied ? 'Copied!' : 'Copy Link'}
        </Button>
      </CardContent>
    </Card>
  )
}
