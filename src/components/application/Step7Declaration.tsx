import { UseFormReturn } from 'react-hook-form'
import { CheckCircle2, FileCheck2, ShieldCheck } from 'lucide-react'
import { ApplicationFormValues } from '@/types/application'
import { PROGRAM_INFO } from '@/lib/constants'
import { FieldWrapper } from '@/components/application/FieldWrapper'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'

interface StepProps {
  form: UseFormReturn<ApplicationFormValues>
}

export function Step7Declaration({ form }: StepProps) {
  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = form

  const values = watch()
  const declarationAccepted = watch('declarationAccepted')
  const digitalSignature = watch('digitalSignature')

  return (
    <div className="space-y-6">
      {/* Compact Application Summary */}
      <div className="rounded-2xl border border-border/80 bg-muted/20 p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-border/60 pb-3">
          <div className="flex items-center gap-2">
            <FileCheck2 className="h-5 w-5 text-[#3B82F6]" />
            <h3 className="font-display text-base font-semibold">
              Pre-Submission Review Summary
            </h3>
          </div>
          <Badge variant="emerald">Ready for Verification</Badge>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-xs sm:text-sm">
          <div>
            <span className="text-muted-foreground block text-xs">Candidate Name</span>
            <span className="font-semibold">{values.fullName || '—'}</span>
          </div>
          <div>
            <span className="text-muted-foreground block text-xs">Email &amp; Mobile</span>
            <span className="font-semibold">
              {values.email || '—'} • {values.mobileNumber || '—'}
            </span>
          </div>
          <div>
            <span className="text-muted-foreground block text-xs">Undergraduate</span>
            <span className="font-semibold">
              {values.ugCollegeName || '—'} ({values.ugCgpa || '—'} CGPA)
            </span>
          </div>
          <div>
            <span className="text-muted-foreground block text-xs">Experience Entries</span>
            <span className="font-semibold">
              {(values.internships?.length || 0) + (values.workExperiences?.length || 0)} Entry(s)
            </span>
          </div>
          <div>
            <span className="text-muted-foreground block text-xs">Skills &amp; Projects</span>
            <span className="font-semibold">
              {values.programmingLanguages?.length || 0} Languages •{' '}
              {values.projects?.length || 0} Project(s)
            </span>
          </div>
          <div>
            <span className="text-muted-foreground block text-xs">Attachments</span>
            <span className="font-semibold flex items-center gap-1.5 text-[#10B981]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Photo &amp; PDF Resume Attached
            </span>
          </div>
        </div>
      </div>

      {/* Candidate Declaration Box */}
      <div className="rounded-2xl border border-blue-500/25 bg-blue-500/5 p-5 space-y-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-[#3B82F6] shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs sm:text-sm text-muted-foreground leading-relaxed">
            <p className="font-semibold text-foreground">
              Candidate Integrity &amp; Data Consent Declaration
            </p>
            <p>
              I hereby declare that all personal, academic, technical, and project details
              submitted for the <strong>{PROGRAM_INFO.programName}</strong> ({PROGRAM_INFO.position})
              are accurate and verifiable. I understand that any misrepresentation may lead to
              disqualification at any stage of the TRUSTGRID.AI hiring process. I consent to
              TRUSTGRID.AI processing my application, resume, and photograph for recruitment
              evaluation.
            </p>
          </div>
        </div>

        <label className="flex items-start gap-3 rounded-xl border border-border/80 bg-background/70 p-4 cursor-pointer">
          <Checkbox
            checked={Boolean(declarationAccepted)}
            onCheckedChange={(checked) =>
              setValue('declarationAccepted', Boolean(checked), {
                shouldValidate: true,
                shouldDirty: true,
              })
            }
            className="mt-0.5"
          />
          <span className="text-xs sm:text-sm font-medium text-foreground">
            I confirm that I have read, understood, and agree to the declaration above.{' '}
            <span className="text-destructive">*</span>
          </span>
        </label>
        {errors.declarationAccepted?.message && (
          <p className="text-xs font-medium text-destructive">
            {errors.declarationAccepted.message}
          </p>
        )}
      </div>

      {/* Digital Signature & Submission Date */}
      <div className="grid gap-5 sm:grid-cols-2">
        <FieldWrapper
          label="Digital Signature (Type your full legal name)"
          htmlFor="digitalSignature"
          required
          error={errors.digitalSignature?.message}
        >
          <Input
            id="digitalSignature"
            placeholder="Type your full name as digital signature"
            {...register('digitalSignature')}
          />
          {digitalSignature && (
            <div className="mt-2 rounded-lg border border-border/70 bg-muted/30 px-3.5 py-2 text-sm italic font-medium text-foreground/90">
              Signed electronically as: <span className="font-semibold">{digitalSignature}</span>
            </div>
          )}
        </FieldWrapper>

        <FieldWrapper
          label="Submission Date"
          htmlFor="submissionDate"
          required
          error={errors.submissionDate?.message}
        >
          <Input
            id="submissionDate"
            type="date"
            readOnly
            className="bg-muted/40 cursor-not-allowed"
            {...register('submissionDate')}
          />
        </FieldWrapper>
      </div>
    </div>
  )
}
