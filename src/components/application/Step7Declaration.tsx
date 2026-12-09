import { useState } from 'react'
import { UseFormReturn } from 'react-hook-form'
import { AlertCircle, FileCheck2, ShieldCheck } from 'lucide-react'
import { ApplicationFormValues } from '@/types/application'
import { FieldWrapper } from '@/components/application/FieldWrapper'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface SubmissionIssue {
  path: string
  label: string
  message: string
  section: number
}

interface StepProps {
  form: UseFormReturn<ApplicationFormValues>
  onEditSection: (section: number) => void
  submissionIssues: SubmissionIssue[]
  onGoFixIssues: (issue?: SubmissionIssue) => void
  onContinueEditing: () => void
}

export function Step7Declaration({
  form,
  onEditSection,
  submissionIssues,
  onGoFixIssues,
  onContinueEditing,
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
  const [consentChoice, setConsentChoice] = useState<'accept' | 'decline' | null>(() =>
    declarationAccepted ? 'accept' : null
  )

  const extra = values.extraCurricular || {}
  const extraEntries = [
    extra.leadershipPositions && `Leadership: ${extra.leadershipPositions}`,
    extra.clubsChapters && `Clubs & Chapters: ${extra.clubsChapters}`,
    extra.hackathonsParticipated && `Hackathons: ${extra.hackathonsParticipated}`,
    extra.technicalEvents && `Technical Events: ${extra.technicalEvents}`,
    extra.workshopsAttended && `Workshops: ${extra.workshopsAttended}`,
    extra.competitionsWon && `Competitions Won: ${extra.competitionsWon}`,
    extra.sportsParticipation && `Sports: ${extra.sportsParticipation}`,
    extra.volunteerActivities && `Volunteering: ${extra.volunteerActivities}`,
    extra.nssNccParticipation && `NSS / NCC: ${extra.nssNccParticipation}`,
    extra.awardsAchievements && `Awards: ${extra.awardsAchievements}`,
    extra.researchPublications && `Research: ${extra.researchPublications}`,
    extra.patents && `Patents: ${extra.patents}`,
    extra.additionalActivities && `Additional: ${extra.additionalActivities}`,
  ].filter(Boolean) as string[]

  const reviewSections = [
    {
      title: 'Personal Profile',
      section: 1,
      details: [
        values.fullName || 'Name not provided',
        values.email || 'Email not provided',
        values.mobileNumber || 'Mobile number not provided',
        values.gender || 'Gender not provided',
        values.dateOfBirth || 'Date of birth not provided',
        values.currentAddress || 'Current address not provided',
        [values.city, values.state, values.country, values.pincode].filter(Boolean).join(', ') ||
          'Location not provided',
        values.linkedinUrl || 'LinkedIn profile not provided',
        values.githubUrl || 'GitHub profile not provided',
        values.photoFile ? `Photo: ${values.photoFile.fileName}` : 'Photo not attached',
      ],
    },
    {
      title: '10th Academic Details',
      section: 2,
      details: [
        `School: ${values.tenthSchoolName || 'Not provided'}`,
        `Board: ${values.tenthBoard || 'Not provided'}`,
        `Year of Passing: ${values.tenthPassingYear || 'Not provided'}`,
        `10th Percentage: ${values.tenthPercentage !== undefined ? `${values.tenthPercentage}%` : 'Not provided'}`,
      ],
    },
    {
      title: '12th Academic Details',
      section: 2,
      details: [
        `Institution: ${values.twelfthInstitutionName || 'Not provided'}`,
        `Board: ${values.twelfthBoard || 'Not provided'}`,
        `Year of Passing: ${values.twelfthPassingYear || 'Not provided'}`,
        `12th Percentage: ${values.twelfthPercentage !== undefined ? `${values.twelfthPercentage}%` : 'Not provided'}`,
      ],
    },
    {
      title: 'MPE Cut-Off',
      section: 2,
      details: [
        `MPE Cut-Off (Math + Physics + Entrance): ${values.mpeCutOff !== undefined ? `${values.mpeCutOff} / 200` : 'Not provided'}`,
      ],
    },
    {
      title: 'Undergraduate Academic Details',
      section: 2,
      details: [
        values.ugCollegeName || 'College not provided',
        values.ugUniversity || 'University not provided',
        values.ugDegree && values.ugBranch
          ? `${values.ugDegree} — ${values.ugBranch}`
          : 'Degree & branch not provided',
        values.ugCgpa !== undefined ? `CGPA: ${values.ugCgpa}` : 'CGPA not provided',
        values.ugPassingYear ? `Passing Year: ${values.ugPassingYear}` : 'Passing year not provided',
        `Current Backlogs: ${values.currentBacklogs ?? 0} • History: ${values.historyOfBacklogs} • Gap: ${values.academicGap}`,
        values.resumeFile ? `Resume: ${values.resumeFile.fileName}` : 'Resume not attached',
      ],
    },
    {
      title: 'Technical Skills',
      section: 3,
      details: [
        `Languages: ${values.programmingLanguages?.join(', ') || 'None selected'}`,
        `Frontend: ${values.frontendSkills?.join(', ') || 'None'}`,
        `Backend: ${values.backendSkills?.join(', ') || 'None'}`,
        `Databases: ${values.databaseSkills?.join(', ') || 'None'}`,
        `Cloud & DevOps: ${[...(values.cloudSkills || []), ...(values.devopsSkills || [])].join(', ') || 'None'}`,
        `AI/ML: ${values.aiMlSkills?.join(', ') || 'None'}`,
        `Custom Skills: ${values.customSkills?.join(', ') || 'None'}`,
      ],
    },
    {
      title: 'Extra Curricular Activities',
      section: 4,
      details: extraEntries.length ? extraEntries : ['No extra curricular activities added (Optional)'],
    },
    {
      title: 'Projects',
      section: 5,
      details: values.projects?.length
        ? values.projects.map((project, index) =>
            [
              `Project ${index + 1}: ${project.title || 'Untitled'}`,
              project.techStack || 'Tech stack not provided',
              project.duration || 'Duration not provided',
              project.role || 'Role not provided',
              project.description || 'Description not provided',
            ]
              .filter(Boolean)
              .join(' • ')
          )
        : ['No projects added'],
    },
    {
      title: 'Experience',
      section: 6,
      details: [
        ...(values.internships?.length
          ? values.internships.map(
              (internship) =>
                `Internship: ${internship.companyName} • ${internship.role} • ${internship.duration}`
            )
          : ['No prior internship experience']),
        ...(values.workExperiences?.length
          ? values.workExperiences.map(
              (experience) =>
                `Work: ${experience.companyName} • ${experience.designation} • ${experience.duration}`
            )
          : ['No prior work experience']),
      ],
    },
    {
      title: 'Assessment',
      section: 7,
      details: [
        values.problemSolvingRating || 'Problem-solving rating not selected',
        values.preferredDomain || 'Preferred domain not selected',
        values.preferredWorkMode || 'Work mode not selected',
        values.availableJoiningDate || 'Joining date not provided',
      ],
    },
  ]

  const SECTION_TITLE_MAP: Record<number, string> = {
    1: 'Personal Profile',
    2: 'Academic Details',
    3: 'Technical Skills',
    4: 'Extra Curricular Activities',
    5: 'Projects',
    6: 'Experience',
    7: 'Assessment',
    8: 'Review & Submit',
  }

  const groupedIssues = submissionIssues.reduce<Record<string, typeof submissionIssues>>(
    (groups, issue) => {
      const title = SECTION_TITLE_MAP[issue.section] || 'Review'
      groups[title] = [...(groups[title] || []), issue]
      return groups
    },
    {}
  )

  return (
    <div className="space-y-6">
      {submissionIssues.length > 0 && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50/90 p-5 sm:p-6 text-amber-950 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center rounded-full bg-amber-200/80 px-2.5 py-0.5 text-xs font-bold text-amber-950">
                Missing Fields: {submissionIssues.length}
              </span>
              <h3 className="mt-2 font-display text-base sm:text-lg font-bold">
                Before submitting, please complete:
              </h3>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" onClick={() => onGoFixIssues()}>
                Review Missing Fields
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={onContinueEditing}>
                Continue Editing
              </Button>
            </div>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {Object.entries(groupedIssues).map(([title, issues]) => (
              <div
                key={title}
                className="rounded-xl border border-amber-200/80 bg-white/80 p-3.5"
              >
                <h4 className="font-display text-sm font-bold text-slate-900">{title}</h4>
                <ul className="mt-2 space-y-1.5 text-xs">
                  {issues.map((issue) => (
                    <li key={issue.path}>
                      <button
                        type="button"
                        onClick={() => onGoFixIssues(issue)}
                        className="text-left text-amber-900 hover:text-[#2563EB] hover:underline font-medium"
                      >
                        • {issue.label}: {issue.message}
                      </button>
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
                <li key={`${section.title}-${index}`} className="break-words">
                  {detail}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      {/* Candidate Declaration Consent */}
      <div className="rounded-2xl border border-blue-500/25 bg-blue-500/5 p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-[#2563EB] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="font-display text-sm sm:text-base font-bold text-foreground">
              Final Candidate Declaration &amp; Consent Confirmation
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground">
              I confirm that all information provided in this application, including academic scores
              (10th %, 12th %, MPE Cut-Off, UG CGPA), technical skills, extra curricular activities,
              and projects, is accurate and complete.
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          <label
            className={cn(
              'flex items-start gap-3 rounded-xl border p-4 cursor-pointer transition-colors',
              consentChoice === 'accept' || declarationAccepted
                ? 'border-emerald-500/60 bg-emerald-500/10'
                : 'border-border/80 bg-background/80 hover:bg-muted/30'
            )}
          >
            <input
              type="radio"
              name="consentAgreementChoice"
              checked={consentChoice === 'accept' || Boolean(declarationAccepted)}
              onChange={() => {
                setConsentChoice('accept')
                clearErrors('declarationAccepted')
                setValue('declarationAccepted', true, {
                  shouldValidate: true,
                  shouldDirty: true,
                })
              }}
              className="mt-0.5 h-4 w-4 accent-[#10B981]"
            />
            <span className="text-xs sm:text-sm font-medium text-foreground">
              I ACCEPT and AGREE to participate in the internship evaluation process and to the
              above declaration and Undertaking terms.
            </span>
          </label>

          <label
            className={cn(
              'flex items-start gap-3 rounded-xl border p-4 cursor-pointer transition-colors',
              consentChoice === 'decline'
                ? 'border-destructive/60 bg-destructive/10'
                : 'border-border/80 bg-background/80 hover:bg-muted/30'
            )}
          >
            <input
              type="radio"
              name="consentAgreementChoice"
              checked={consentChoice === 'decline'}
              onChange={() => {
                setConsentChoice('decline')
                setValue('declarationAccepted', false, {
                  shouldValidate: true,
                  shouldDirty: true,
                })
              }}
              className="mt-0.5 h-4 w-4 accent-red-600"
            />
            <span className="text-xs sm:text-sm font-medium text-foreground">
              I DO NOT ACCEPT the above terms and conditions.
            </span>
          </label>

          {consentChoice === 'decline' && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-xs font-medium text-destructive"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                Candidates who select &ldquo;I DO NOT ACCEPT&rdquo; are not eligible to submit the
                application.
              </span>
            </div>
          )}

          {errors.declarationAccepted?.message && consentChoice !== 'decline' && (
            <p className="text-xs font-medium text-destructive">
              {errors.declarationAccepted.message}
            </p>
          )}
        </div>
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
