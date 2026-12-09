import { useState } from 'react'
import { UseFormReturn } from 'react-hook-form'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  ShieldCheck,
  XCircle,
} from 'lucide-react'
import { ApplicationFormValues } from '@/types/application'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/utils'

interface UndertakingConsentPageProps {
  form: UseFormReturn<ApplicationFormValues>
  draftApplicationId: string | null
  onAccept: () => void
  onBack: () => void
}

const EVALUATION_STAGES = [
  'Video Interviews',
  'Technical Assessments',
  'Aptitude Tests',
  'Psychometric Assessments',
  'Personality Assessments',
  'Situational Judgment Tests',
  'Stress and Behavioral Tests',
]

const DATA_USAGE_PURPOSES = [
  'Internship opportunities',
  'Project assignments',
  'Client engagements',
  'Placement opportunities',
  'Talent identification and development programs',
]

export function UndertakingConsentPage({
  form,
  draftApplicationId,
  onAccept,
  onBack,
}: UndertakingConsentPageProps) {
  const values = form.watch()
  const [decision, setDecision] = useState<'accept' | 'reject' | null>(null)
  const [explicitConsentChecked, setExplicitConsentChecked] = useState(false)

  const canProceed = decision === 'accept' && explicitConsentChecked

  return (
    <div className="mx-auto max-w-3xl space-y-6 rounded-3xl border border-border/80 bg-white p-6 shadow-sm sm:p-10">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border/70 pb-5">
        <div className="space-y-1.5">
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
            <a
              href="http://trustgrid.ai/"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[#2563EB] hover:underline"
            >
              TRUSTGRID.AI
            </a>{' '}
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
          <div>
            <h4 className="font-semibold text-foreground">1. Voluntary Participation</h4>
            <p>
              Participation in the Internship, Placement, Assessment, Training, Research, Project
              Assignment, Talent Development, Innovation, Robotics, AI, Engineering, Management, or
              Industry Programs conducted by TRUSTGRID.AI Innovation Private Limited, its
              affiliates, clients, academic partners, and industry partners is entirely voluntary.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-foreground">2. Assessment and Evaluation Process</h4>
            <p>
              I agree to participate in the evaluation process for the internship, which may include
              Video Interviews, Technical Assessments, Aptitude Tests, Psychometric Assessments,
              Personality Assessments, Situational Judgment Tests, Stress and Behavioral Tests,
              Group Discussions, Case Studies, Project-Based Evaluations, and Background
              Verification. Successful completion of any stage does not guarantee selection,
              internship, project assignment, employment, scholarship, or placement.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-foreground">
              3. Data Collection and Processing Consent
            </h4>
            <p>
              I provide explicit, informed, and unconditional consent to collect, store, process,
              analyze, evaluate, and profile my Personal Information, Academic Records, Resume/CV,
              Portfolio, Assessment Scores, Video/Audio Recordings, Interview Feedback, Psychometric
              Reports, Project Submissions, and Preferences manually or through automated AI/ML and
              talent management systems.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-foreground">
              4. Authorization to Share Information
            </h4>
            <p>
              I expressly authorize TRUSTGRID.AI Innovation Private Limited to share my profile,
              assessment data, resume, evaluation reports, and project work with TRUSTGRID.AI Group
              Companies, Client Organizations, Industry Partners, Academic Institutions, Research
              Organizations, Placement Partners, Hiring Organizations, Project Teams, and Strategic
              Partners solely for Internship, Placement, Employment, Project Assignments, Training,
              Research, Talent Development, and Client Engagements.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-foreground">5. No Guarantee of Opportunity</h4>
            <p>
              Participation creates no obligation on TRUSTGRID.AI or its partners, clients, or
              academic institutions to provide an internship, employment, stipend, or placement.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-foreground">
              6. Confidentiality and Professional Conduct
            </h4>
            <p>
              I agree to maintain strict confidentiality regarding any client information, IP,
              research materials, source code, project documents, or trade secrets disclosed during
              participation.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-foreground">7. Release of Liability</h4>
            <p>
              To the fullest extent permitted by law, I release and hold harmless TRUSTGRID.AI
              Innovation Private Limited, its Directors, Employees, Advisors, RAMCO Group and
              Associated Institutions (where applicable), Client Organizations, and Industry/Academic
              Partners from claims or liabilities arising out of program participation.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-foreground">8. Indemnity</h4>
            <p>
              I agree to indemnify TRUSTGRID.AI Innovation Private Limited and its partners against
              losses or proceedings arising from inaccurate information, legal/policy violations,
              unauthorized disclosure of confidential information, or misconduct during
              participation.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-foreground">9. Electronic Consent</h4>
            <p>
              Selecting &ldquo;I ACCEPT&rdquo; constitutes my legally valid electronic signature
              with the same force and effect as a handwritten signature.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-foreground">10. Declaration</h4>
            <p>
              I declare that I have read and understood this agreement, all provided information is
              accurate, and I voluntarily consent to data collection, processing, evaluation, and
              sharing for the purposes stated above. I accept to participate in the evaluation
              process for the internship.
            </p>
          </div>
        </div>
      </div>

      {/* Explicit Data Consent Checkbox */}
      <label className="flex items-start gap-3 rounded-2xl border border-border/80 bg-slate-50/80 p-4 cursor-pointer">
        <Checkbox
          checked={explicitConsentChecked}
          onCheckedChange={(checked) => setExplicitConsentChecked(Boolean(checked))}
          className="mt-0.5"
        />
        <span className="text-xs sm:text-sm font-medium text-foreground leading-relaxed">
          I explicitly consent to the collection, processing, evaluation, and authorized sharing of
          my personal data, profile, project submissions, and assessment results by TRUSTGRID.AI and
          its partner organizations for the purposes stated above.{' '}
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

        <Button
          type="button"
          size="lg"
          variant="emerald"
          disabled={!canProceed}
          onClick={onAccept}
          className="gap-2"
        >
          Accept to Participate in Evaluation Process for Internship
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
