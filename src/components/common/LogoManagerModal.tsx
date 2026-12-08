import React, { useRef, useState } from 'react'
import { ImagePlus, RotateCcw, Sparkles, Check } from 'lucide-react'
import { useBranding } from '@/lib/branding'
import { fileToDataUrl } from '@/lib/utils'
import { useToast } from '@/components/common/ToastProvider'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

export function LogoManagerModal({ trigger }: { trigger?: React.ReactNode }) {
  const { logoSrc, isCustomLogo, setCustomLogo, resetLogo, faviconReady } = useBranding()
  const { toast } = useToast()
  const inputRef = useRef<HTMLInputElement>(null)
  const [open, setOpen] = useState(false)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'].includes(file.type)) {
      toast({
        type: 'error',
        title: 'Unsupported Logo Format',
        description: 'Please upload a PNG, SVG, JPG, or WEBP logo.',
      })
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      toast({
        type: 'error',
        title: 'Logo Too Large',
        description: 'Brand logo must be under 2 MB.',
      })
      return
    }

    const dataUrl = await fileToDataUrl(file)
    setCustomLogo(dataUrl)
    toast({
      type: 'success',
      title: 'TRUSTGRID.AI Logo Updated',
      description: 'Brand mark & browser favicon regenerated across the entire platform.',
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm" className="gap-1.5">
            <ImagePlus className="h-3.5 w-3.5" />
            Brand Logo
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#3B82F6]" />
            TRUSTGRID.AI Brand Identity Manager
          </DialogTitle>
          <DialogDescription>
            Upload the official TRUSTGRID.AI logo here (or place it at{' '}
            <code className="rounded bg-muted px-1 py-0.5 text-xs">public/trustgrid-logo.png</code>).
            The platform automatically applies it everywhere and generates the browser favicon.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="flex items-center gap-4 rounded-xl border border-border/80 bg-muted/40 p-4">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-blue-500/30 bg-[#0F172A] p-1.5">
              <img src={logoSrc} alt="Current TRUSTGRID.AI Logo" className="h-full w-full object-contain" />
            </div>
            <div className="space-y-1 text-xs">
              <p className="font-semibold text-foreground">
                {isCustomLogo ? 'Custom Uploaded Logo Active' : 'Default Vector Emblem Active'}
              </p>
              <p className="text-muted-foreground flex items-center gap-1">
                <Check className="h-3.5 w-3.5 text-[#10B981]" />
                {faviconReady ? 'Auto-generated 64×64 PNG Favicon active' : 'Generating favicon...'}
              </p>
            </div>
          </div>

          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/svg+xml"
            className="hidden"
            onChange={handleFileChange}
          />

          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={() => inputRef.current?.click()} className="flex-1">
              <ImagePlus className="h-4 w-4" />
              Upload Logo File
            </Button>
            {isCustomLogo && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  resetLogo()
                  toast({
                    type: 'info',
                    title: 'Restored Default Emblem',
                    description: 'Reverted to built-in TRUSTGRID.AI logo.',
                  })
                }}
              >
                <RotateCcw className="h-4 w-4" />
                Reset
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
