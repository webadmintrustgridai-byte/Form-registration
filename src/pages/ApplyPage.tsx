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
          <div className="relative isolate flex flex-col sm:flex-row sm:items-center justify-between gap-4 overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm dark:bg-card sm:p-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-56 overflow-hidden"
            >
              <span className="absolute -right-8 top-7 h-3 w-48 rotate-[-24deg] rounded-full bg-gradient-to-r from-blue-400/0 via-blue-300/35 to-cyan-300/0" />
              <span className="absolute -right-10 top-14 h-2.5 w-52 rotate-[-24deg] rounded-full bg-gradient-to-r from-cyan-400/0 via-cyan-300/30 to-emerald-300/0" />
            </div>
            <div aria-hidden="true" className="absolute inset-x-8 top-0 h-1 bg-gradient-to-r from-blue-600 via-cyan-400 to-emerald-400" />
            <div className="relative z-10 space-y-1.5">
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
            <BrandLogo size="lg" showWordmark={false} className="relative z-10 shrink-0" />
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
