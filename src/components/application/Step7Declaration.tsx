import { useState } from 'react'
import { UseFormReturn } from 'react-hook-form'
import { AlertCircle, FileCheck2, ShieldCheck } from 'lucide-react'
import { ApplicationFormValues } from '@/types/application'
import { FieldWrapper } from '@/components/application/FieldWrapper'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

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
  const [consentChoice, setConsentChoice] = useState<'accept' | 'decline' | null>(() =>
    declarationAccepted ? 'accept' : null
  )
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

      {/* Official Undertaking, Consent, Release & Indemnity Agreement */}
      <div className="rounded-2xl border border-blue-500/25 bg-blue-500/5 p-5 sm:p-6 space-y-5">
        <div className="flex items-start gap-3 border-b border-border/70 pb-4">
          <ShieldCheck className="h-5 w-5 text-[#2563EB] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="font-display text-sm sm:text-base font-bold text-foreground">
              UNDERTAKING, CONSENT, RELEASE AND INDEMNITY AGREEMENT
            </h3>
            <p className="text-xs sm:text-sm font-medium text-muted-foreground">
              <a
                href="http://trustgrid.ai/"
                target="_blank"
                rel="noreferrer"
                className="text-[#2563EB] hover:underline"
              >
                TRUSTGRID.AI
              </a>{' '}
              Innovation Private Limited – Internship, Placement, Assessment and Talent Development
              Program
            </p>
            <p className="text-xs text-muted-foreground pt-1">
              By selecting &ldquo;I ACCEPT&rdquo;, I hereby confirm that I have read, understood,
              and voluntarily agree to the following terms and conditions:
            </p>
          </div>
        </div>

        {/* Scrollable 10-Clause Agreement Text */}
        <div className="max-h-96 overflow-y-auto rounded-xl border border-border/80 bg-background/90 p-4 sm:p-5 space-y-4 text-xs sm:text-sm text-muted-foreground leading-relaxed">
          <div className="space-y-1">
            <h4 className="font-semibold text-foreground">1. Voluntary Participation</h4>
            <p>
              I understand that my participation in the Internship, Placement, Assessment, Training,
              Research, Project Assignment, Talent Development, Innovation, Robotics, AI,
              Engineering, Management, or Industry Programs conducted by TRUSTGRID.AI Innovation
              Private Limited, its affiliates, clients, academic partners, and industry partners is
              entirely voluntary.
            </p>
          </div>

          <div className="space-y-1.5">
            <h4 className="font-semibold text-foreground">
              2. Assessment and Evaluation Process
            </h4>
            <p>
              I understand and agree that I may be required to undergo one or more evaluation
              processes, including but not limited to:
            </p>
            <ul className="grid sm:grid-cols-2 gap-x-4 gap-y-1 list-disc pl-5">
              <li>Video Interviews</li>
              <li>Technical Interviews</li>
              <li>Aptitude Assessments</li>
              <li>Psychometric Assessments</li>
              <li>Personality Assessments</li>
              <li>Situational Judgment Tests</li>
              <li>Stress and Behavioral Assessments</li>
              <li>Group Discussions</li>
              <li>Case Study Evaluations</li>
              <li>Technical Challenges and Assignments</li>
              <li>Project-Based Evaluations</li>
              <li>Communication and Leadership Assessments</li>
              <li>Background Verification and Reference Checks</li>
            </ul>
            <p>
              I acknowledge that successful completion of any assessment stage does not guarantee
              selection, internship, project assignment, employment, scholarship, certification, or
              placement.
            </p>
          </div>

          <div className="space-y-1.5">
            <h4 className="font-semibold text-foreground">
              3. Data Collection and Processing Consent
            </h4>
            <p>
              I hereby provide my explicit, informed, and unconditional consent to collect, store,
              process, analyze, evaluate, profile, and use the information provided by me, including
              but not limited to:
            </p>
            <ul className="grid sm:grid-cols-2 gap-x-4 gap-y-1 list-disc pl-5">
              <li>Personal Information</li>
              <li>Academic Records and Credentials</li>
              <li>Resume/CV and Portfolio</li>
              <li>Assessment Scores</li>
              <li>Video and Audio Recordings</li>
              <li>Interview Feedback</li>
              <li>Psychometric and Personality Reports</li>
              <li>Project Submissions</li>
              <li>Technical Evaluation Results</li>
              <li>Employment and Internship Preferences</li>
              <li>Any information voluntarily submitted by me</li>
            </ul>
            <p>
              I understand that such information may be processed manually or through automated
              systems, including Artificial Intelligence (AI), Machine Learning (ML), analytics, and
              talent management platforms.
            </p>
          </div>

          <div className="space-y-1.5">
            <h4 className="font-semibold text-foreground">
              4. Authorization to Share Information
            </h4>
            <p>
              I expressly authorize TRUSTGRID.AI Innovation Private Limited to share my profile,
              assessment data, resume, evaluation reports, project work, and related information
              with:
            </p>
            <ul className="grid sm:grid-cols-2 gap-x-4 gap-y-1 list-disc pl-5">
              <li>TRUSTGRID.AI Group Companies</li>
              <li>Client Organizations</li>
              <li>Industry Partners</li>
              <li>Academic Institutions</li>
              <li>Research Organizations</li>
              <li>Placement Partners</li>
              <li>Hiring Organizations</li>
              <li>Project Teams</li>
              <li>Investors and Strategic Partners</li>
            </ul>
            <p className="font-medium text-foreground/90 pt-1">solely for the purposes of:</p>
            <ul className="grid sm:grid-cols-2 gap-x-4 gap-y-1 list-disc pl-5">
              <li>Internship Opportunities</li>
              <li>Placement Opportunities</li>
              <li>Employment Opportunities</li>
              <li>Project Assignments</li>
              <li>Training Programs</li>
              <li>Research Programs</li>
              <li>Talent Identification and Development</li>
              <li>Industry Collaborations</li>
              <li>Customer and Client Engagements</li>
            </ul>
          </div>

          <div className="space-y-1">
            <h4 className="font-semibold text-foreground">5. No Guarantee of Opportunity</h4>
            <p>
              I understand and acknowledge that participation in the program does not create any
              obligation on the part of TRUSTGRID.AI, its partners, clients, academic institutions,
              or affiliated organizations to provide an internship, employment, project assignment,
              stipend, scholarship, placement, or any other opportunity.
            </p>
          </div>

          <div className="space-y-1">
            <h4 className="font-semibold text-foreground">
              6. Confidentiality and Professional Conduct
            </h4>
            <p>
              I agree to maintain strict confidentiality regarding any client information,
              intellectual property, business processes, research materials, source code, project
              documents, trade secrets, or proprietary information that may be disclosed during my
              participation.
            </p>
          </div>

          <div className="space-y-1.5">
            <h4 className="font-semibold text-foreground">7. Release of Liability</h4>
            <p>
              To the fullest extent permitted by applicable law, I hereby release, discharge, and
              hold harmless:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>TRUSTGRID.AI Innovation Private Limited</li>
              <li>Its Directors, Employees, Consultants, Advisors, and Representatives</li>
              <li>RAMCO Group and Associated Institutions (where applicable)</li>
              <li>Client Organizations</li>
              <li>Industry and Academic Partners</li>
              <li>Project Sponsors and Collaborators</li>
            </ul>
            <p>
              from any and all claims, demands, liabilities, losses, damages, costs, expenses,
              actions, or causes of action arising directly or indirectly from my participation in
              any assessment, training, internship, project, placement, research, or related
              activity.
            </p>
          </div>

          <div className="space-y-1.5">
            <h4 className="font-semibold text-foreground">8. Indemnity</h4>
            <p>
              I agree to indemnify, defend, and hold harmless TRUSTGRID.AI Innovation Private
              Limited, its affiliates, partners, clients, directors, officers, employees,
              consultants, academic institutions, and associated organizations from and against any
              claims, losses, damages, liabilities, costs, legal expenses, or proceedings arising
              from:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Any false, inaccurate, misleading, or incomplete information provided by me;</li>
              <li>Violation of any applicable law, policy, agreement, or regulation by me;</li>
              <li>Unauthorized use, disclosure, or misuse of confidential information;</li>
              <li>
                Any act, omission, misconduct, negligence, or breach committed by me during the
                course of participation in the program.
              </li>
            </ul>
          </div>

          <div className="space-y-1">
            <h4 className="font-semibold text-foreground">9. Electronic Consent</h4>
            <p>
              I acknowledge that selecting &ldquo;I ACCEPT&rdquo; shall constitute my legally valid
              electronic signature and shall have the same force and effect as a handwritten
              signature.
            </p>
          </div>

          <div className="space-y-1.5">
            <h4 className="font-semibold text-foreground">10. Declaration</h4>
            <p>I hereby declare that:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                I have read and understood this Undertaking, Consent, Release, and Indemnity
                Agreement.
              </li>
              <li>
                All information provided by me is true, complete, and accurate to the best of my
                knowledge.
              </li>
              <li>
                I voluntarily consent to the collection, processing, evaluation, storage, and
                sharing of my information for the purposes stated above.
              </li>
              <li>I voluntarily agree to participate in the assessments and evaluation processes.</li>
              <li>I agree to be bound by the terms and conditions contained herein.</li>
            </ul>
          </div>
        </div>

        {/* Candidate Declaration Auto-Filled Summary */}
        <div className="rounded-xl border border-border/80 bg-background/80 p-4 space-y-2.5">
          <h4 className="font-display text-xs sm:text-sm font-bold uppercase tracking-wide text-foreground">
            Candidate Declaration
          </h4>
          <div className="grid gap-3 sm:grid-cols-2 text-xs sm:text-sm">
            <div>
              <span className="text-muted-foreground">Full Name: </span>
              <span className="font-semibold text-foreground">{values.fullName || '—'}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Mobile Number: </span>
              <span className="font-semibold text-foreground">{values.mobileNumber || '—'}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Email Address: </span>
              <span className="font-semibold text-foreground">{values.email || '—'}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Date: </span>
              <span className="font-semibold text-foreground">
                {values.submissionDate || '—'}
              </span>
            </div>
          </div>
        </div>

        {/* Consent Selection */}
        <div className="space-y-2.5">
          <p className="text-xs sm:text-sm font-semibold text-foreground">
            Consent <span className="text-destructive">*</span>
          </p>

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
              I ACCEPT and AGREE to the above terms and conditions.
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

          <p className="text-[11px] sm:text-xs text-muted-foreground">
            <strong>Note:</strong> Candidates who select &ldquo;I DO NOT ACCEPT&rdquo; will not be
            eligible to proceed with the application, assessment, internship, placement, or project
            evaluation process.
          </p>

          {consentChoice === 'decline' && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-xs font-medium text-destructive"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                You selected &ldquo;I DO NOT ACCEPT&rdquo;. You must select &ldquo;I ACCEPT&rdquo;
                to submit your application.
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
