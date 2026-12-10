import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  CheckCircle2,
  Clock,
  Download,
  Eye,
  Home,
  MailCheck,
  Printer,
} from 'lucide-react'
import { SubmissionResult } from '@/types/application'
import { formatDateReadable } from '@/lib/utils'
import { Navbar } from '@/components/common/Navbar'
import { Footer } from '@/components/common/Footer'
import { BrandLogo } from '@/components/common/BrandLogo'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useBranding } from '@/lib/branding'
import {
  downloadAcknowledgementPdf,
  downloadUndertakingAgreementPdf,
} from '@/services/pdfGenerator'

const LAST_SUBMISSION_KEY = 'trustgrid_last_submission_v1'

function formatSubmissionTime(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return `${formatDateReadable(iso)} • ${date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })}`
}

export function SuccessPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const { logoSrc } = useBranding()
  const [showViewModal, setShowViewModal] = useState(false)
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
    if (!submission || !submission.success || submission.mode !== 'live') {
      navigate('/apply', { replace: true })
      return
    }
    sessionStorage.setItem(LAST_SUBMISSION_KEY, JSON.stringify(submission))
  }, [navigate, submission])

  if (!submission || !submission.success || submission.mode !== 'live') return null

  const displayData = submission

  const snap = displayData.applicationSnapshot

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/50 dark:bg-background">
      <Navbar />
      <main className="flex-1 flex items-center py-10 sm:py-16">
        <div className="container max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="rounded-3xl border border-slate-200/90 bg-white dark:bg-card p-6 sm:p-10 shadow-lg shadow-slate-900/[0.04] space-y-7"
          >
            <div className="flex items-center justify-between border-b border-border/70 pb-5">
              <BrandLogo
                size="md"
                subtitle={'SDE/FDE Skill Acceleration Internship\nBatch: INT2028G3'}
              />
              <Badge variant="emerald" className="gap-1.5 px-3 py-1">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Verified Submission
              </Badge>
            </div>

            <div className="text-center space-y-3">
              <motion.div
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.15, type: 'spring', stiffness: 260, damping: 18 }}
                className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-[#10B981] border border-emerald-200"
              >
                <CheckCircle2 className="h-9 w-9" />
              </motion.div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-foreground">
                Application Submitted Successfully
              </h1>
              <p className="text-sm text-slate-600 dark:text-muted-foreground max-w-md mx-auto">
                Thank you for applying to{' '}
                <strong className="text-slate-900 dark:text-foreground">
                  {displayData.programName}
                </strong>
                .
              </p>
            </div>

            {/* Confirmation Details Grid */}
            <div className="grid gap-4 sm:grid-cols-2 rounded-2xl border border-slate-200/80 bg-slate-50/70 dark:bg-muted/25 p-5">
              <div className="space-y-1">
                <p className="text-xs font-medium text-slate-500">Application ID</p>
                <p className="font-mono text-base font-bold text-[#2563EB]">
                  {displayData.applicationId}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-medium text-slate-500">Candidate Name</p>
                <p className="font-display text-base font-bold text-slate-900 dark:text-foreground">
                  {displayData.candidateName}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-medium text-slate-500">Submission Time</p>
                <p className="text-sm font-semibold text-slate-900 dark:text-foreground flex items-center gap-1.5">
                  <Clock className="h-4 w-4 shrink-0 text-[#06B6D4]" />
                  {formatSubmissionTime(displayData.timestamp)}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-medium text-slate-500">Email Address</p>
                <p className="text-sm font-semibold text-slate-900 dark:text-foreground flex items-center gap-1.5 break-all">
                  <MailCheck className="h-4 w-4 shrink-0 text-[#10B981]" />
                  {displayData.email}
                </p>
              </div>
            </div>

            <div className="space-y-2 rounded-2xl border border-blue-200 bg-blue-50/70 p-4 text-xs sm:text-sm text-blue-950">
              <p className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                <span>
                  Your application was accepted by the live Google Sheets backend.
                  {displayData.message ? ` ${displayData.message}` : ''}
                </span>
              </p>
              <p className="flex items-start gap-3">
                <MailCheck className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                <span>
                  Candidate email request:{' '}
                  {displayData.emailStatus
                    ? displayData.emailStatus.candidate.accepted
                      ? 'accepted by Apps Script; inbox delivery is not verified.'
                      : `failed${displayData.emailStatus.candidate.error ? `: ${displayData.emailStatus.candidate.error}` : '.'}`
                    : 'status unavailable from this backend deployment; inbox delivery is not verified.'}
                </span>
              </p>
              <p className="flex items-start gap-3">
                <MailCheck className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                <span>
                  Recruiter email request:{' '}
                  {displayData.emailStatus
                    ? displayData.emailStatus.recruiters.accepted
                      ? 'accepted by Apps Script; inbox delivery is not verified.'
                      : `failed${displayData.emailStatus.recruiters.error ? `: ${displayData.emailStatus.recruiters.error}` : '.'}`
                    : 'status unavailable from this backend deployment; inbox delivery is not verified.'}
                </span>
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
                Download Application PDF
              </Button>
              {snap && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    downloadUndertakingAgreementPdf(
                      snap,
                      displayData.applicationId,
                      displayData.timestamp
                    )
                  }
                  className="gap-2"
                >
                  <Download className="h-4 w-4" />
                  Download Undertaking PDF
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowViewModal(true)}
                className="gap-2"
              >
                <Eye className="h-4 w-4" />
                View Application
              </Button>
              <Link to="/">
                <Button type="button" className="gap-2">
                  <Home className="h-4 w-4" />
                  Return Home
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </main>
      <Footer />

      {/* View Submitted Application Modal */}
      <Dialog open={showViewModal} onOpenChange={setShowViewModal}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Submitted Application — {displayData.applicationId}</DialogTitle>
            <DialogDescription>
              {displayData.candidateName} • {displayData.email} •{' '}
              {formatSubmissionTime(displayData.timestamp)}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 text-sm pt-2">
            {snap ? (
              <>
                <div className="grid gap-3 sm:grid-cols-3 rounded-xl border border-border/70 bg-slate-50 p-4 text-xs sm:text-sm">
                  <div>
                    <span className="text-xs text-muted-foreground block">10th Percentage</span>
                    <span className="font-semibold">{snap.tenthPercentage}%</span>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground block">12th Percentage</span>
                    <span className="font-semibold">{snap.twelfthPercentage}%</span>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground block">MPE Cut-Off</span>
                    <span className="font-semibold">{snap.mpeCutOff} / 200</span>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground block">Undergraduate</span>
                    <span className="font-semibold">
                      {snap.ugCollegeName} ({snap.ugCgpa} CGPA)
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground block">Preferred Domain</span>
                    <span className="font-semibold">{snap.preferredDomain || '—'}</span>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground block">Digital Signature</span>
                    <span className="font-semibold">{snap.digitalSignature}</span>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-1.5 text-xs uppercase tracking-wide text-muted-foreground">
                    Technical Skills
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      ...(snap.programmingLanguages || []),
                      ...(snap.frontendSkills || []),
                      ...(snap.backendSkills || []),
                      ...(snap.databaseSkills || []),
                      ...(snap.cloudSkills || []),
                      ...(snap.devopsSkills || []),
                      ...(snap.aiMlSkills || []),
                      ...(snap.customSkills || []),
                    ].map((sk) => (
                      <Badge key={sk} variant="secondary">
                        {sk}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-1.5 text-xs uppercase tracking-wide text-muted-foreground">
                    Projects ({snap.projects?.length || 0})
                  </h4>
                  <div className="space-y-2">
                    {(snap.projects || []).map((p, idx) => (
                      <div key={idx} className="rounded-xl border border-border/70 p-3 text-xs">
                        <p className="font-semibold text-sm">{p.title}</p>
                        <p className="text-[#2563EB] font-medium">{p.techStack}</p>
                        <p className="text-muted-foreground mt-1">{p.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <p className="text-xs text-muted-foreground">
                Application ID {displayData.applicationId} confirmed for {displayData.candidateName} (
                {displayData.email}).
              </p>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-border/70">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => window.print()}
              >
                <Printer className="h-4 w-4" />
                Print
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => void downloadAcknowledgementPdf(displayData, logoSrc)}
              >
                <Download className="h-4 w-4" />
                Download PDF
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
