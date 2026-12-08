import { UseFormReturn } from 'react-hook-form'
import { FileCheck2, ShieldCheck } from 'lucide-react'
import { ApplicationFormValues } from '@/types/application'
import { PROGRAM_INFO } from '@/lib/constants'
import { FieldWrapper } from '@/components/application/FieldWrapper'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'

interface StepProps {
  form: UseFormReturn<ApplicationFormValues>
  onEditSection: (section: number) => void
  submissionIssues: {
    path: string
    label: string
    message: string
    section: number
  }[]
  onGoFixIssues: () => void
}

export function Step7Declaration({
  form,
  onEditSection,
  submissionIssues,
  onGoFixIssues,
}: StepProps) {
  const {
    register,
    watch,
    setValue,
    clearErrors,
    formState: { errors },
  } = form

  const values = watch()
  const declarationAccepted = watch('declarationAccepted')
  const digitalSignature = watch('digitalSignature')
  const reviewSections = [
    {
      title: 'Personal Details',
      section: 1,
      details: [
        values.fullName || 'Name not provided',
        values.email || 'Email not provided',
        values.mobileNumber || 'Mobile number not provided',
        values.gender || 'Gender not provided',
        values.dateOfBirth || 'Date of birth not provided',
        values.alternateMobileNumber
          ? `Alternate mobile: ${values.alternateMobileNumber}`
          : 'No alternate mobile number',
        values.currentAddress || 'Current address not provided',
        values.permanentAddress
          ? `Permanent address: ${values.permanentAddress}`
          : 'Permanent address same as current',
        [values.city, values.state, values.country, values.pincode].filter(Boolean).join(', ') ||
          'Location not provided',
        values.linkedinUrl || 'LinkedIn profile not provided',
        values.githubUrl || 'GitHub profile not provided',
        values.portfolioUrl || 'No portfolio URL',
        values.photoFile ? `Photo: ${values.photoFile.fileName}` : 'Photo not attached',
      ],
    },
    {
      title: 'Academic Details',
      section: 2,
      details: [
        `${        values.tenthSchoolName || '10th school not provided'} • ${values.tenthBoard || 'Board not provided'} • ${values.tenthPassingYear || 'Year not provided'}`,
        `${values.twelfthInstitutionName || '12th / Diploma institution not provided'} • ${values.twelfthBoard || 'Board not provided'} • ${values.twelfthPassingYear || 'Year not provided'}`,
        values.ugDegree && values.ugBranch
          ? `${values.ugDegree}, ${values.ugBranch}`
          : 'Undergraduate degree not provided',
        values.ugCollegeName || 'College not provided',
        values.ugUniversity || 'University not provided',
        values.ugCgpa !== undefined ? `CGPA: ${values.ugCgpa}` : 'CGPA not provided',
        values.ugPassingYear ? `UG passing year: ${values.ugPassingYear}` : 'UG passing year not provided',
        values.pgDegree ? `Postgraduate: ${values.pgDegree} • ${values.pgCollegeName || ''}` : 'No postgraduate degree',
        `Current backlogs: ${values.currentBacklogs}`,
        `History of backlogs: ${values.historyOfBacklogs}`,
        `Academic gap: ${values.academicGap}`,
        values.resumeFile ? `Resume: ${values.resumeFile.fileName}` : 'Resume not attached',
      ],
    },
    {
      title: 'Skills',
      section: 3,
      details: [
        `Programming languages: ${values.programmingLanguages?.join(', ') || 'None selected'}`,
        `Frontend: ${values.frontendSkills?.join(', ') || 'None selected'}`,
        `Backend: ${values.backendSkills?.join(', ') || 'None selected'}`,
        `Databases: ${values.databaseSkills?.join(', ') || 'None selected'}`,
        `Cloud: ${values.cloudSkills?.join(', ') || 'None selected'}`,
        `DevOps: ${values.devopsSkills?.join(', ') || 'None selected'}`,
        `AI/ML: ${values.aiMlSkills?.join(', ') || 'None selected'}`,
        `Custom skills: ${values.customSkills?.join(', ') || 'None'}`,
        `Frameworks: ${values.frameworksKnown || 'None provided'}`,
        `Certifications: ${values.certifications || 'None provided'}`,
      ],
    },
    {
      title: 'Projects',
      section: 4,
      details: values.projects?.length
        ? values.projects.map((project, index) =>
            [
              `Project ${index + 1}: ${project.title || 'Untitled'}`,
              project.techStack || 'Tech stack not provided',
              project.duration || 'Duration not provided',
              project.role || 'Role not provided',
              project.githubUrl || '',
              project.liveUrl || '',
              project.description || 'Description not provided',
            ]
              .filter(Boolean)
              .join(' • ')
          )
        : ['No projects added'],
    },
    {
      title: 'Experience',
      section: 5,
      details: [
        ...(values.internships?.length
          ? values.internships.map((internship) =>
              `Internship: ${internship.companyName} • ${internship.role} • ${internship.duration}`
            )
          : ['No prior internship experience']),
        ...(values.workExperiences?.length
          ? values.workExperiences.map((experience) =>
              `Work: ${experience.companyName} • ${experience.designation} • ${experience.duration}`
            )
          : ['No prior work experience']),
      ],
    },
    {
      title: 'Assessment',
      section: 6,
      details: [
        values.problemSolvingRating || 'Problem-solving rating not selected',
        values.preferredDomain || 'Preferred domain not selected',
        values.preferredWorkMode || 'Work mode not selected',
        values.availableJoiningDate || 'Joining date not provided',
      ],
    },
  ]
  const groupedIssues = submissionIssues.reduce<Record<string, typeof submissionIssues>>(
    (groups, issue) => {
      const title = reviewSections.find((section) => section.section === issue.section)?.title || 'Review'
      groups[title] = [...(groups[title] || []), issue]
      return groups
    },
    {}
  )

  return (
    <div className="space-y-6">
      {submissionIssues.length > 0 && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-950">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-bold">Please complete the following before submitting</h3>
              <p className="mt-1 text-xs text-amber-800">
                Total items to fix: {submissionIssues.length}
              </p>
            </div>
            <Button type="button" size="sm" onClick={onGoFixIssues}>
              Go Fix Issues
            </Button>
          </div>
          <div className="mt-4 space-y-4">
            {Object.entries(groupedIssues).map(([title, issues]) => (
              <div key={title}>
                <h4 className="text-sm font-semibold">{title}</h4>
                <ul className="mt-1 list-disc space-y-1 pl-5 text-xs">
                  {issues.map((issue) => (
                    <li key={issue.path}>
                      {issue.label}: {issue.message}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <FileCheck2 className="h-5 w-5 text-[#3B82F6]" />
          <h3 className="font-display text-base font-semibold">Application Review Summary</h3>
        </div>
        {reviewSections.map((section) => (
          <section
            key={section.title}
            className="rounded-2xl border border-border/80 bg-muted/20 p-4 sm:p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <h4 className="font-display text-sm font-semibold">{section.title}</h4>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onEditSection(section.section)}
              >
                Edit
              </Button>
            </div>
            <ul className="mt-3 grid gap-2 text-xs text-muted-foreground sm:grid-cols-2">
              {section.details.map((detail, index) => (
                <li key={`${section.title}-${index}`} className="break-words">{detail}</li>
              ))}
            </ul>
          </section>
        ))}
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
            onCheckedChange={(checked) => {
              clearErrors('declarationAccepted')
              setValue('declarationAccepted', Boolean(checked), {
                shouldValidate: false,
                shouldDirty: true,
              })
            }}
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
