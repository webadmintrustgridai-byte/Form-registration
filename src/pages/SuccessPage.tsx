import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  CheckCircle2,
  Download,
  Home,
  Mail,
  Printer,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { SubmissionResult } from '@/types/application'
import { PROGRAM_INFO } from '@/lib/constants'
import { formatDateReadable } from '@/lib/utils'
import { useBranding } from '@/lib/branding'
import { downloadAcknowledgementPdf } from '@/services/pdfGenerator'
import { Navbar } from '@/components/common/Navbar'
import { Footer } from '@/components/common/Footer'
import { BrandLogo } from '@/components/common/BrandLogo'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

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
    candidateName: 'Candidate Preview',
    email: 'candidate@university.edu',
    programName: PROGRAM_INFO.programName,
    position: PROGRAM_INFO.position,
    photoUrl: '',
    resumeUrl: '',
    mode: 'demo',
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 py-12 sm:py-20">
        <div className="container max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45 }}
            className="glass-card rounded-3xl p-6 sm:p-10 space-y-8"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/70 pb-6">
              <BrandLogo size="md" subtitle="Application Acknowledgement" />
              <Badge variant="emerald" className="w-fit gap-1.5 px-3 py-1">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Verified Submission
              </Badge>
            </div>

            <div className="text-center space-y-3">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#10B981]/20 to-[#06B6D4]/20 text-[#10B981] border border-emerald-500/30">
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <p className="text-sm font-semibold uppercase tracking-widest text-[#10B981]">
                Thank You
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-foreground">
                Application Submitted Successfully
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground max-w-xl mx-auto">
                Your candidacy for <strong>{displayData.programName}</strong> ({displayData.position})
                has been logged into the TRUSTGRID.AI evaluation pipeline.
              </p>
            </div>

            {/* Key Summary Grid */}
            <div className="grid gap-4 sm:grid-cols-2 rounded-2xl border border-border/80 bg-muted/25 p-5 sm:p-6">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Candidate Name</p>
                <p className="font-display text-base font-bold text-foreground">
                  {displayData.candidateName}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Application ID</p>
                <p className="font-mono text-base font-bold text-[#3B82F6]">
                  {displayData.applicationId}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Submission Date</p>
                <p className="text-sm font-semibold text-foreground">
                  {formatDateReadable(displayData.timestamp)}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Confirmation Email</p>
                <p className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-[#06B6D4]" />
                  {displayData.email}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-blue-500/25 bg-blue-500/5 p-4 text-xs sm:text-sm text-muted-foreground">
              <ShieldCheck className="h-5 w-5 text-[#3B82F6] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-foreground">What happens next?</p>
                <p className="mt-0.5">
                  {displayData.mode === 'live'
                    ? 'A confirmation email with your Application ID has been dispatched. Shortlisted candidates receive online assessment links on a rolling basis.'
                    : 'Your application is saved in local evaluation mode and visible in the Recruiter Dashboard. Connect Google Apps Script to enable live email dispatch.'}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="no-print flex flex-wrap items-center justify-center gap-3 pt-2">
              <Button
                type="button"
                size="lg"
                onClick={() => downloadAcknowledgementPdf(displayData, logoSrc)}
                className="gap-2"
              >
                <Download className="h-4 w-4" />
                Download Acknowledgement PDF
              </Button>
              <Button
                type="button"
                size="lg"
                variant="outline"
                onClick={() => window.print()}
                className="gap-2"
              >
                <Printer className="h-4 w-4" />
                Print Application
              </Button>
              <Link to="/">
                <Button type="button" size="lg" variant="ghost" className="gap-2">
                  <Home className="h-4 w-4" />
                  Return Home
                </Button>
              </Link>
            </div>

            <div className="no-print flex justify-center pt-2">
              <Link
                to="/recruiter"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary"
              >
                <Sparkles className="h-3.5 w-3.5" />
                View in Recruiter Analytics Dashboard →
              </Link>
            </div>
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
