import { useState } from 'react'
import { UseFormReturn } from 'react-hook-form'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Loader2,
  ShieldCheck,
  XCircle,
} from 'lucide-react'
import { ApplicationFormValues } from '@/types/application'
import { sendUndertakingAcceptanceEmail } from '@/services/api'
import { BrandLogo } from '@/components/common/BrandLogo'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/utils'
import { useBranding } from '@/lib/branding'
import {
  DATA_USAGE_PURPOSES,
  EVALUATION_STAGES,
  UNDERTAKING_CLAUSES,
} from '@/lib/undertaking'

interface UndertakingConsentPageProps {
  form: UseFormReturn<ApplicationFormValues>
  draftApplicationId: string | null
  onAccept: (emailSent: boolean, emailQueued: boolean, message?: string) => void
  onBack: () => void
}

export function UndertakingConsentPage({
  form,
  draftApplicationId,
  onAccept,
  onBack,
}: UndertakingConsentPageProps) {
  const values = form.watch()
  const { logoSrc } = useBranding()
  const [decision, setDecision] = useState<'accept' | 'reject' | null>(null)
  const [explicitConsentChecked, setExplicitConsentChecked] = useState(false)
  const [isSendingEmail, setIsSendingEmail] = useState(false)
  const [emailError, setEmailError] = useState<string | null>(null)

  const canProceed = decision === 'accept' && explicitConsentChecked

  const handleAccept = async () => {
    setEmailError(null)
    if (!canProceed || isSendingEmail) return
    setIsSendingEmail(true)
    try {
      const emailResult = await sendUndertakingAcceptanceEmail(
        {
          ...form.getValues(),
          undertakingAccepted: true,
          declarationAccepted: true,
        },
        draftApplicationId || undefined,
        logoSrc
      )
      onAccept(emailResult.emailSent, emailResult.emailQueued, emailResult.message)
    } catch (error) {
      setEmailError(
        error instanceof Error ? error.message : 'Unable to send the undertaking email. Please retry.'
      )
    } finally {
      setIsSendingEmail(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 rounded-3xl border border-border/80 bg-white p-6 shadow-sm sm:p-10">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border/70 pb-5">
        <div className="space-y-1.5">
          <BrandLogo size="md" />
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="cyan" className="gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5" />
              Mandatory Undertaking &amp; Consent
            </Badge>
            {draftApplicationId && (
              <Badge variant="secondary" className="font-mono text-[11px]">
                Draft ID: {draftApplicationId}
              </Badge>
            )}
          </div>
          <h2 className="font-display text-2xl font-extrabold text-foreground">
            Candidate Undertaking &amp; Consent Agreement
          </h2>
          <p className="text-sm text-muted-foreground">
            Innovation Private Limited – Internship, Placement, Assessment and Talent Development
            Program
          </p>
        </div>
      </div>

      {/* Registered Candidate Identity Banner */}
      <div className="grid gap-3 rounded-2xl border border-border/70 bg-slate-50/90 p-4 text-xs sm:grid-cols-3 sm:text-sm">
        <div>
          <span className="block text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
            Candidate Name
          </span>
          <span className="font-semibold text-foreground">{values.fullName || '—'}</span>
        </div>
        <div>
          <span className="block text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
            Email Address
          </span>
          <span className="font-semibold text-foreground break-all">{values.email || '—'}</span>
        </div>
        <div>
          <span className="block text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
            Mobile Number
          </span>
          <span className="font-semibold text-foreground">{values.mobileNumber || '—'}</span>
        </div>
      </div>

      {/* Key Highlights Required Before Proceeding */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-blue-200/80 bg-blue-50/50 p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <ClipboardCheck className="h-4 w-4 text-[#2563EB]" />
            Evaluation &amp; Assessment Stages
          </div>
          <p className="text-xs text-muted-foreground">
            Candidates may be required to undergo multiple evaluation stages, including:
          </p>
          <ul className="space-y-1 text-xs text-foreground/90 list-disc pl-4">
            {EVALUATION_STAGES.map((stage) => (
              <li key={stage}>{stage}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/50 p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <FileText className="h-4 w-4 text-[#10B981]" />
            Information Usage &amp; Authorized Sharing
          </div>
          <p className="text-xs text-muted-foreground">
            Information provided by candidates, along with assessment results, may be used by{' '}
            <a
              href="http://trustgrid.ai/"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-[#2563EB] hover:underline"
            >
              TRUSTGRID.AI
            </a>{' '}
            and its partner organizations for:
          </p>
          <ul className="space-y-1 text-xs text-foreground/90 list-disc pl-4">
            {DATA_USAGE_PURPOSES.map((purpose) => (
              <li key={purpose}>{purpose}</li>
            ))}
          </ul>
          <p className="pt-1 text-xs text-muted-foreground leading-relaxed">
            Candidate profiles may be shared with authorized clients, project teams, academic
            partners, and hiring organizations solely for evaluation, internship, project, and
            employment purposes.
          </p>
        </div>
      </div>

      {/* Complete 10-Clause Agreement */}
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Full Undertaking, Consent, Release and Indemnity Terms
        </p>
        <div className="max-h-72 overflow-y-auto rounded-2xl border border-border/80 bg-slate-50/60 p-4 sm:p-5 space-y-3.5 text-xs sm:text-sm text-muted-foreground leading-relaxed">
          {UNDERTAKING_CLAUSES.map((clause) => (
            <div key={clause.title}>
              <h4 className="font-semibold text-foreground">{clause.title}</h4>
              <p>{clause.body}</p>
            </div>
          ))}
        </div>
      </div>

      <p className="rounded-xl border border-blue-100 bg-blue-50/60 p-3 text-xs leading-relaxed text-blue-900">
        After accepting, we’ll attempt to email you a PDF copy of the undertaking. Daily email
        limits may delay delivery; the email is queued for retry when the limit is reached. A
        separate final application confirmation email is also attempted after submission.
      </p>

      <p className="rounded-xl border border-cyan-200 bg-cyan-50/70 p-3 text-xs leading-relaxed text-cyan-950">
        Your acceptance time will be recorded with your agreement. Your public IP address may also
        be recorded when available, but providing it is optional and its absence will not affect
        your registration.
      </p>

      {/* Explicit Data Consent Checkbox */}
      <label className="flex items-start gap-3 rounded-2xl border border-border/80 bg-slate-50/80 p-4 cursor-pointer">
        <Checkbox
          checked={explicitConsentChecked}
          onCheckedChange={(checked) => setExplicitConsentChecked(Boolean(checked))}
          className="mt-0.5"
        />
        <span className="text-xs sm:text-sm font-medium text-foreground leading-relaxed">
          I explicitly consent to the collection, processing, evaluation, and authorized sharing of
          my personal data, profile, project submissions, and assessment results by TRUSTGRID.AI
          and its partner organizations for the purposes stated above.{' '}
          <span className="text-destructive">*</span>
        </span>
      </label>

      {/* Accept or Reject Decision */}
      <div className="space-y-3">
        <p className="text-xs sm:text-sm font-semibold text-foreground">
          Select Your Decision to Continue <span className="text-destructive">*</span>
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setDecision('accept')}
            className={cn(
              'flex items-start gap-3 rounded-2xl border p-4 text-left transition-all',
              decision === 'accept'
                ? 'border-[#10B981] bg-emerald-50 ring-2 ring-emerald-500/20'
                : 'border-border bg-white hover:bg-slate-50'
            )}
          >
            <CheckCircle2
              className={cn(
                'h-5 w-5 shrink-0 mt-0.5',
                decision === 'accept' ? 'text-[#10B981]' : 'text-muted-foreground'
              )}
            />
            <div>
              <p className="text-sm font-bold text-foreground">I ACCEPT</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                I accept and agree to participate in the evaluation process for the internship, and
                to the undertaking and consent terms.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setDecision('reject')}
            className={cn(
              'flex items-start gap-3 rounded-2xl border p-4 text-left transition-all',
              decision === 'reject'
                ? 'border-destructive bg-red-50 ring-2 ring-destructive/20'
                : 'border-border bg-white hover:bg-slate-50'
            )}
          >
            <XCircle
              className={cn(
                'h-5 w-5 shrink-0 mt-0.5',
                decision === 'reject' ? 'text-destructive' : 'text-muted-foreground'
              )}
            />
            <div>
              <p className="text-sm font-bold text-foreground">I REJECT</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                I do not accept the undertaking and consent terms.
              </p>
            </div>
          </button>
        </div>

        {decision === 'reject' && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-xs sm:text-sm text-destructive"
          >
            <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Unable to Proceed</p>
              <p className="mt-0.5">
                Candidates who reject or do not accept the undertaking are not eligible to proceed
                to the subsequent application, assessment, internship, placement, or project
                evaluation stages.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border/70 pt-6">
        <Button type="button" variant="outline" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
          Back to Initial Registration
        </Button>

        {emailError && (
          <p role="alert" className="w-full rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
            {emailError}
          </p>
        )}

        <Button
          type="button"
          size="lg"
          variant="emerald"
          disabled={!canProceed || isSendingEmail}
          onClick={() => void handleAccept()}
          className="gap-2"
        >
          {isSendingEmail ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Sending undertaking email...
            </>
          ) : (
            <>
              Accept to Participate in Evaluation Process for Internship
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </div>
    </div>
  )
}
