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
    <div className="min-h-screen flex flex-col bg-slate-50/50 dark:bg-background">
      <Navbar onBeforeNavigate={handleBeforeNavigate} />
      <main className="flex-1 py-7 sm:py-10">
        <div className="container max-w-6xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl border border-slate-200/90 bg-white dark:bg-card p-5 sm:p-6 shadow-sm">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="cyan">{PROGRAM_INFO.company}</Badge>
                <Badge variant="emerald">Batch: INT2028G3</Badge>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
                {PROGRAM_INFO.programName}
              </h1>
              <p className="text-sm text-slate-600 dark:text-muted-foreground">
                {PROGRAM_INFO.position} • Build your engineering profile freely across sections.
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
            <DialogTitle>Leave profile builder?</DialogTitle>
            <DialogDescription>
              You have unsaved changes in your current session. Your text fields are auto-saved as
              a draft, though uploaded files may need to be re-attached.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setPendingTarget(null)}>
              Stay Here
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
