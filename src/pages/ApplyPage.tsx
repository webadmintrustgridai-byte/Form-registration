import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Navbar } from '@/components/common/Navbar'
import { Footer } from '@/components/common/Footer'
import { BrandLogo } from '@/components/common/BrandLogo'
import { ApplicationWizard } from '@/components/application/ApplicationWizard'
import { PROGRAM_INFO } from '@/lib/constants'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

export function ApplyPage() {
  const navigate = useNavigate()
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [pendingTarget, setPendingTarget] = useState<string | null>(null)

  const handleBeforeNavigate = (target: string) => {
    if (!hasUnsavedChanges) return true
    setPendingTarget(target)
    return false
  }

  const confirmLeave = () => {
    const target = pendingTarget
    setPendingTarget(null)
    setHasUnsavedChanges(false)
    if (!target) return
    if (target.startsWith('/#')) {
      window.location.href = target
    } else {
      navigate(target)
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar onBeforeNavigate={handleBeforeNavigate} />
      <main className="flex-1 py-8 sm:py-12">
        <div className="container max-w-5xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-border/80 bg-white dark:bg-card p-5 shadow-sm">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="cyan">{PROGRAM_INFO.company}</Badge>
                <Badge variant="emerald">{PROGRAM_INFO.shortPosition}</Badge>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
                {PROGRAM_INFO.programName}
              </h1>
              <p className="text-sm text-muted-foreground">
                Position: {PROGRAM_INFO.position} • Begin with your contact details, then complete the application at your own pace. Required fields are
                marked with <span className="text-destructive">*</span>.
              </p>
            </div>
            <BrandLogo size="lg" showWordmark={false} className="shrink-0" />
          </div>

          <ApplicationWizard onDirtyChange={setHasUnsavedChanges} />
        </div>
      </main>
      <Footer />

      {/* In-App Unsaved Changes Guard */}
      <Dialog open={Boolean(pendingTarget)} onOpenChange={() => setPendingTarget(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Leave application form?</DialogTitle>
            <DialogDescription>
              You have unsaved changes in your current session. Your text fields are auto-saved as
              a local draft, but uploaded files may need to be re-selected.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setPendingTarget(null)}>
              Stay on Form
            </Button>
            <Button variant="destructive" onClick={confirmLeave}>
              Leave Page
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
