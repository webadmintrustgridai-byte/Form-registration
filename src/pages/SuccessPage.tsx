import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  CheckCircle2,
  Download,
  Home,
  MailCheck,
  Printer,
} from 'lucide-react'
import { SubmissionResult } from '@/types/application'
import { PROGRAM_INFO } from '@/lib/constants'
import { formatDateReadable } from '@/lib/utils'
import { Navbar } from '@/components/common/Navbar'
import { Footer } from '@/components/common/Footer'
import { BrandLogo } from '@/components/common/BrandLogo'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useBranding } from '@/lib/branding'
import { downloadAcknowledgementPdf } from '@/services/pdfGenerator'

const LAST_SUBMISSION_KEY = 'trustgrid_last_submission_v1'

export function SuccessPage() {
  const location = useLocation()
  const { logoSrc } = useBranding()
  const [submission] = useState<SubmissionResult | null>(() => {
    const stateSub = (location.state as { submission?: SubmissionResult } | null)?.submission
    if (stateSub) return stateSub
    try {
      const raw = sessionStorage.getItem(LAST_SUBMISSION_KEY)
      return raw ? (JSON.parse(raw) as SubmissionResult) : null
    } catch {
      return null
    }
  })

  useEffect(() => {
    if (submission) {
      sessionStorage.setItem(LAST_SUBMISSION_KEY, JSON.stringify(submission))
    }
  }, [submission])

  const displayData: SubmissionResult = submission || {
    success: true,
    applicationId: 'TGAI-GETG3-2028-00001',
    timestamp: new Date().toISOString(),
    candidateName: 'Candidate',
    email: 'candidate@university.edu',
    programName: PROGRAM_INFO.programName,
    position: PROGRAM_INFO.position,
    photoUrl: '',
    resumeUrl: '',
    mode: 'live',
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 flex items-center py-10 sm:py-16">
        <div className="container max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="rounded-3xl border border-border bg-white dark:bg-card p-6 sm:p-10 shadow-sm space-y-7"
          >
            <div className="flex items-center justify-between border-b border-border/70 pb-5">
              <BrandLogo
                size="md"
                subtitle={'SDE/FDE Skill Acceleration Internship\nBatch: INT2028G3'}
              />
              <Badge variant="emerald" className="gap-1.5 px-3 py-1">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Submitted
              </Badge>
            </div>

            <div className="text-center space-y-2.5">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-[#10B981] border border-emerald-500/25">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
                Thank You
              </h1>
              <p className="text-sm text-muted-foreground max-w-md mx-auto">
                Application Submitted Successfully
              </p>
            </div>

            {/* Simple Confirmation Details */}
            <div className="grid gap-4 sm:grid-cols-2 rounded-2xl border border-border/80 bg-slate-50/80 dark:bg-muted/25 p-5">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Candidate Name</p>
                <p className="font-display text-base font-bold text-foreground">
                  {displayData.candidateName}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Application ID</p>
                <p className="font-mono text-base font-bold text-[#2563EB]">
                  {displayData.applicationId}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Submitted On</p>
                <p className="text-sm font-semibold text-foreground">
                  {formatDateReadable(displayData.timestamp)}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Confirmation Email</p>
                <p className="text-sm font-semibold text-foreground flex items-center gap-1.5 break-all">
                  <MailCheck className="h-4 w-4 shrink-0 text-[#10B981]" />
                  {displayData.email}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-4 text-xs sm:text-sm text-muted-foreground">
              <MailCheck className="h-5 w-5 text-[#10B981] shrink-0 mt-0.5" />
              <p>
                A confirmation email with your Application ID (
                <strong className="text-foreground">{displayData.applicationId}</strong>) has been
                sent to <strong className="text-foreground">{displayData.email}</strong>. You can
                reply directly to that email for any application queries.
              </p>
            </div>

            <div className="no-print flex flex-wrap items-center justify-center gap-3 pt-1">
              <Button
                type="button"
                variant="outline"
                onClick={() => void downloadAcknowledgementPdf(displayData, logoSrc)}
                className="gap-2"
              >
                <Download className="h-4 w-4" />
                Download Acknowledgement
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => window.print()}
                className="gap-2"
              >
                <Printer className="h-4 w-4" />
                Print
              </Button>
              <Link to="/">
                <Button type="button" className="gap-2">
                  <Home className="h-4 w-4" />
                  Return to Application Form
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
