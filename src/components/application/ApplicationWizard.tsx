import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FieldPath, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  Briefcase,
  Check,
  Circle,
  CircleDot,
  ClipboardCheck,
  Clock,
  Code2,
  FolderGit2,
  GraduationCap,
  Loader2,
  RotateCcw,
  Save,
  Send,
  SlidersHorizontal,
  User,
} from 'lucide-react'
import { ApplicationFormValues } from '@/types/application'
import { PROGRAM_INFO, WIZARD_STEPS } from '@/lib/constants'
import {
  computeCompletionPercentage,
  extraCurricularSchema,
  fullApplicationSchema,
  formZeroSchema,
  step1Schema,
  step2Schema,
  step3Schema,
  step4Schema,
  step5Schema,
  step6Schema,
} from '@/lib/validation'
import { cn } from '@/lib/utils'
import { useBranding } from '@/lib/branding'
import {
  createApplicationDraft,
  submitApplication,
} from '@/services/api'
import { useToast } from '@/components/common/ToastProvider'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Step1PersonalInfo } from '@/components/application/Step1PersonalInfo'
import { FormZero } from '@/components/application/FormZero'
import { UndertakingConsentPage } from '@/components/application/UndertakingConsentPage'
import { Step2AcademicDetails } from '@/components/application/Step2AcademicDetails'
import { Step3TechnicalSkills } from '@/components/application/Step3TechnicalSkills'
import { Step4ExtraCurricular } from '@/components/application/Step4ExtraCurricular'
import { Step4Projects } from '@/components/application/Step4Projects'
import { Step5Experience } from '@/components/application/Step5Experience'
import { Step6Assessment } from '@/components/application/Step6Assessment'
import { Step7Declaration } from '@/components/application/Step7Declaration'

const DRAFT_STORAGE_KEY = 'trustgrid_getg3_draft_v1'
const LAST_SUBMISSION_KEY = 'trustgrid_last_submission_v1'

const todayIsoDate = () => new Date().toISOString().split('T')[0]

const DEFAULT_VALUES: ApplicationFormValues = {
  websiteTrap: '',
  fullName: '',
  gender: 'Male',
  dateOfBirth: '',
  email: '',
  mobileNumber: '',
  alternateMobileNumber: '',
  currentAddress: '',
  permanentAddress: '',
  sameAsCurrentAddress: false,
  city: '',
  state: '',
  country: 'India',
  pincode: '',
  linkedinUrl: '',
  githubUrl: '',
  portfolioUrl: '',
  photoFile: null,

  tenthSchoolName: '',
  tenthBoard: '',
  tenthPassingYear: 2020,
  tenthPercentage: 0,
  tenthMedium: '',
  tenthMarksObtained: 0,
  tenthTotalMarks: 0,
  tenthMarksheetFile: null,
  tenthTransferCertificateFile: null,
  tenthScoreType: 'Percentage',
  tenthScore: 0,

  twelfthInstitutionName: '',
  twelfthBoard: '',
  twelfthStream: '',
  twelfthPassingYear: 2022,
  twelfthPercentage: 0,
  twelfthMarksObtained: 0,
  twelfthTotalMarks: 0,
  twelfthMarksheetFile: null,
  twelfthTransferCertificateFile: null,
  mpeCutOff: 0,
  twelfthScoreType: 'Percentage',
  twelfthScore: 0,

  ugCollegeName: '',
  ugUniversity: '',
  ugDegree: '',
  ugBranch: '',
  ugCgpa: 0,
  ugPassingYear: new Date().getFullYear(),

  pgCollegeName: '',
  pgUniversity: '',
  pgDegree: '',
  pgBranch: '',
  pgCgpa: '',
  pgPassingYear: '',

  currentBacklogs: 0,
  historyOfBacklogs: 'No',
  academicGap: 'No',
  semesterCgpas: Array(8).fill(''),
  entranceExams: {
    examTypes: [],
    jeeMainYear: '',
    jeeMainAttempt: '',
    jeeMainPercentile: '',
    jeeMainScore: '',
    jeeMainRank: '',
    jeeAdvancedYear: '',
    jeeAdvancedScore: '',
    jeeAdvancedRank: '',
    bitsatYear: '',
    bitsatScore: '',
    otherExamName: '',
    otherExamScore: '',
    otherExamRank: '',
  },
  mpcMarks: {
    mathematicsObtained: '',
    mathematicsTotal: '',
    physicsObtained: '',
    physicsTotal: '',
    chemistryObtained: '',
    chemistryTotal: '',
    englishObtained: '',
    englishTotal: '',
    computerScienceObtained: '',
    computerScienceTotal: '',
  },
  resumeFile: null,

  programmingLanguages: [],
  frontendSkills: [],
  backendSkills: [],
  databaseSkills: [],
  cloudSkills: [],
  devopsSkills: [],
  aiMlSkills: [],
  customSkills: [],
  frameworksKnown: '',
  openSourceContributions: '',
  certifications: '',
  leetcodeUrl: '',
  hackerrankUrl: '',
  codechefUrl: '',
  codeforcesUrl: '',

  extraCurricular: {
    leadershipPositions: '',
    clubsChapters: '',
    hackathonsParticipated: '',
    technicalEvents: '',
    workshopsAttended: '',
    competitionsWon: '',
    sportsParticipation: '',
    volunteerActivities: '',
    nssNccParticipation: '',
    awardsAchievements: '',
    researchPublications: '',
    patents: '',
    additionalActivities: '',
  },
  extraCurricularFiles: [],

  projects: [
    {
      title: '',
      techStack: '',
      duration: '',
      role: '',
      githubUrl: '',
      liveUrl: '',
      description: '',
    },
  ],

  internships: [],
  workExperiences: [],

  problemSolvingRating: undefined,
  preferredDomain: undefined,
  preferredWorkMode: undefined,
  availableJoiningDate: '',
  undertakingAccepted: false,
  declarationAccepted: false,
  digitalSignature: '',
  submissionDate: todayIsoDate(),
}

const SECTION_SCHEMAS = [
  step1Schema,
  step2Schema,
  step3Schema,
  extraCurricularSchema,
  step4Schema,
  step5Schema,
  step6Schema,
  fullApplicationSchema,
]

const SECTION_FIELDS: (keyof ApplicationFormValues)[][] = [
  [
    'fullName', 'gender', 'dateOfBirth', 'email', 'mobileNumber',
    'alternateMobileNumber', 'currentAddress', 'permanentAddress',
    'city', 'state', 'country', 'pincode', 'linkedinUrl', 'githubUrl',
    'portfolioUrl', 'photoFile',
  ],
  [
    'tenthSchoolName', 'tenthBoard', 'tenthPassingYear', 'tenthPercentage',
    'tenthMedium', 'tenthMarksObtained', 'tenthTotalMarks',
    'tenthMarksheetFile', 'tenthTransferCertificateFile',
    'twelfthInstitutionName', 'twelfthBoard', 'twelfthPassingYear',
    'twelfthStream', 'twelfthPercentage', 'twelfthMarksObtained',
    'twelfthTotalMarks', 'twelfthMarksheetFile', 'twelfthTransferCertificateFile',
    'mpeCutOff', 'ugCollegeName', 'ugUniversity',
    'ugDegree', 'ugBranch', 'ugCgpa', 'ugPassingYear', 'pgCollegeName',
    'pgUniversity', 'pgDegree', 'pgBranch', 'pgCgpa', 'pgPassingYear',
    'currentBacklogs', 'historyOfBacklogs', 'academicGap', 'semesterCgpas',
    'entranceExams', 'mpcMarks', 'resumeFile',
  ],
  [
    'programmingLanguages', 'frontendSkills', 'backendSkills', 'databaseSkills',
    'cloudSkills', 'devopsSkills', 'aiMlSkills', 'customSkills', 'frameworksKnown',
    'openSourceContributions', 'certifications', 'leetcodeUrl', 'hackerrankUrl',
    'codechefUrl', 'codeforcesUrl',
  ],
  ['extraCurricular', 'extraCurricularFiles'],
  ['projects'],
  ['internships', 'workExperiences'],
  ['problemSolvingRating', 'preferredDomain', 'preferredWorkMode', 'availableJoiningDate'],
  ['declarationAccepted', 'digitalSignature', 'submissionDate'],
]

const FIELD_LABELS: Record<string, string> = {
  fullName: 'Full Name',
  gender: 'Gender',
  dateOfBirth: 'Date of Birth',
  email: 'Email Address',
  mobileNumber: 'Mobile Number',
  currentAddress: 'Current Address',
  permanentAddress: 'Permanent Address',
  alternateMobileNumber: 'Alternate Mobile Number',
  city: 'City',
  state: 'State',
  country: 'Country',
  pincode: 'Pincode',
  linkedinUrl: 'LinkedIn URL',
  githubUrl: 'GitHub URL',
  portfolioUrl: 'Portfolio URL',
  photoFile: 'Candidate Photo',
  tenthSchoolName: '10th School Name',
  tenthBoard: '10th Board',
  tenthPassingYear: '10th Passing Year',
  tenthPercentage: '10th Percentage',
  tenthMedium: '10th Medium of Education',
  tenthMarksObtained: '10th Marks Obtained',
  tenthTotalMarks: '10th Total Marks',
  tenthMarksheetFile: '10th Marksheet',
  tenthTransferCertificateFile: '10th Transfer Certificate',
  twelfthInstitutionName: '12th / Diploma Institution',
  twelfthBoard: '12th / Diploma Board',
  twelfthStream: '12th Stream',
  twelfthPassingYear: '12th / Diploma Passing Year',
  twelfthPercentage: '12th Percentage',
  twelfthMarksObtained: '12th Marks Obtained',
  twelfthTotalMarks: '12th Total Marks',
  twelfthMarksheetFile: '12th Marksheet',
  twelfthTransferCertificateFile: '12th Transfer Certificate',
  mpeCutOff: 'MPE Cut-Off',
  ugCollegeName: 'UG College Name',
  ugUniversity: 'UG University',
  ugDegree: 'UG Degree',
  ugBranch: 'UG Branch',
  ugCgpa: 'UG CGPA',
  ugPassingYear: 'UG Passing Year',
  pgCollegeName: 'PG College Name',
  pgUniversity: 'PG University',
  pgDegree: 'PG Degree',
  pgBranch: 'PG Branch',
  pgCgpa: 'PG CGPA',
  pgPassingYear: 'PG Passing Year',
  currentBacklogs: 'Current Backlogs',
  historyOfBacklogs: 'History of Backlogs',
  academicGap: 'Academic Gap',
  resumeFile: 'Resume',
  semesterCgpas: 'Semester CGPA Details',
  mpcMarks: 'MPC Subject-wise Marks',
  entranceExams: 'Entrance Examination Details',
  extraCurricularFiles: 'Activity Certificates',
  programmingLanguages: 'Programming Languages',
  frontendSkills: 'Frontend Skills',
  backendSkills: 'Backend Skills',
  databaseSkills: 'Database Skills',
  cloudSkills: 'Cloud Skills',
  devopsSkills: 'DevOps Skills',
  aiMlSkills: 'AI/ML Skills',
  customSkills: 'Custom Skills',
  frameworksKnown: 'Frameworks Known',
  openSourceContributions: 'Open Source Contributions',
  certifications: 'Certifications',
  leetcodeUrl: 'LeetCode URL',
  hackerrankUrl: 'HackerRank URL',
  codechefUrl: 'CodeChef URL',
  codeforcesUrl: 'Codeforces URL',
  title: 'Project Title',
  techStack: 'Technology Stack',
  duration: 'Duration',
  role: 'Role',
  liveUrl: 'Live Demo URL',
  description: 'Description',
  companyName: 'Company Name',
  designation: 'Designation',
  projects: 'Project',
  internships: 'Internship Experience',
  workExperiences: 'Work Experience',
  problemSolvingRating: 'Problem Solving Rating',
  preferredDomain: 'Preferred Domain',
  preferredWorkMode: 'Preferred Work Mode',
  availableJoiningDate: 'Available Joining Date',
  declarationAccepted: 'Candidate Declaration',
  digitalSignature: 'Digital Signature',
}

function sectionForFieldPath(path: string): number {
  const field = path.split('.')[0]
  const section = SECTION_FIELDS.findIndex((fields) => fields.includes(field as keyof ApplicationFormValues))
  return section < 0 ? 8 : section + 1
}

function labelForFieldPath(path: string): string {
  const parts = path.split('.')
  const label = FIELD_LABELS[parts[0]] || parts[0]
  if (parts[0] === 'projects' && parts.length > 2) {
    return `Project ${Number(parts[1]) + 1} · ${FIELD_LABELS[parts[2]] || parts[2]}`
  }
  if ((parts[0] === 'internships' || parts[0] === 'workExperiences') && parts.length > 2) {
    return `${parts[0] === 'internships' ? 'Internship' : 'Work Experience'} ${Number(parts[1]) + 1} · ${FIELD_LABELS[parts[2]] || parts[2]}`
  }
  return label
}

interface ApplicationWizardProps {
  onDirtyChange?: (dirty: boolean) => void
}

export function ApplicationWizard({ onDirtyChange }: ApplicationWizardProps) {
  const navigate = useNavigate()
  const { toast } = useToast()
  const { logoSrc } = useBranding()
  const [currentStep, setCurrentStep] = useState(1)
  const [isApplicationStarted, setIsApplicationStarted] = useState(false)
  const [undertakingAccepted, setUndertakingAccepted] = useState(false)
  const [draftApplicationId, setDraftApplicationId] = useState<string | null>(null)
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null)
  const [hasRestoredDraft, setHasRestoredDraft] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isCreatingDraft, setIsCreatingDraft] = useState(false)
  const [formZeroError, setFormZeroError] = useState<string | null>(null)
  const [submissionIssues, setSubmissionIssues] = useState<
    { path: string; label: string; message: string; section: number }[]
  >([])
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [showResetConfirm, setShowResetConfirm] = useState(false)

  const form = useForm<ApplicationFormValues>({
    resolver: zodResolver(fullApplicationSchema),
    defaultValues: DEFAULT_VALUES,
    mode: 'onTouched',
    reValidateMode: 'onChange',
  })

  const watchedValues = form.watch()
  const isDirty = form.formState.isDirty

  useEffect(() => {
    onDirtyChange?.(isDirty)
  }, [isDirty, onDirtyChange])

  // Restore saved draft on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_STORAGE_KEY)
      if (!raw) return
      const parsed = JSON.parse(raw)
      if (parsed && parsed.values) {
        form.reset({
          ...DEFAULT_VALUES,
          ...parsed.values,
          submissionDate: todayIsoDate(),
        })
        if (parsed.undertakingAccepted || parsed.values?.undertakingAccepted) {
          setUndertakingAccepted(true)
        }
        if (parsed.draftApplicationId) {
          setDraftApplicationId(String(parsed.draftApplicationId))
          setIsApplicationStarted(true)
          if (typeof parsed.currentStep === 'number') {
            setCurrentStep(Math.min(Math.max(parsed.currentStep, 1), 8))
          }
        } else if (typeof parsed.currentStep === 'number' && parsed.currentStep >= 2) {
          setIsApplicationStarted(true)
          setUndertakingAccepted(true)
          setCurrentStep(Math.min(parsed.currentStep, 8))
        }
        if (parsed.savedAt) setLastSavedAt(parsed.savedAt)
        setHasRestoredDraft(true)
      }
    } catch {
      // Ignore corrupt draft
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Unsaved changes browser warning
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (!form.formState.isDirty) return
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [form.formState.isDirty])

  const persistDraft = useCallback(
    (showToast = false) => {
      const values = form.getValues()
      const savedAt = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })
      try {
        localStorage.setItem(
          DRAFT_STORAGE_KEY,
          JSON.stringify({
            values,
            currentStep,
            draftApplicationId,
            isApplicationStarted,
            undertakingAccepted,
            savedAt,
          })
        )
        setLastSavedAt(savedAt)
        if (showToast) {
          toast({
            type: 'success',
            title: 'Draft Saved',
            description: `Progress saved locally at ${savedAt}.`,
          })
        }
      } catch {
        // Fallback if large base64 files exceed localStorage quota: save text fields without binary base64
        try {
          const lightweight = {
            ...values,
            photoFile: null,
            resumeFile: null,
            tenthMarksheetFile: null,
            tenthTransferCertificateFile: null,
            twelfthMarksheetFile: null,
            twelfthTransferCertificateFile: null,
            extraCurricularFiles: [],
          }
          localStorage.setItem(
            DRAFT_STORAGE_KEY,
            JSON.stringify({
              values: lightweight,
              currentStep,
              draftApplicationId,
              isApplicationStarted,
              undertakingAccepted,
              savedAt,
            })
          )
          setLastSavedAt(savedAt)
          if (showToast) {
            toast({
              type: 'info',
              title: 'Draft Saved (Fields Only)',
              description:
                'Text fields saved. Large file attachments stay active in memory for this session.',
            })
          }
        } catch {
          // Ignore storage error
        }
      }
    },
    [currentStep, draftApplicationId, form, isApplicationStarted, toast, undertakingAccepted]
  )

  // Debounced auto-save every 1.2s after changes
  useEffect(() => {
    if (!isDirty) return
    const timer = setTimeout(() => {
      persistDraft(false)
    }, 1200)
    return () => clearTimeout(timer)
  }, [watchedValues, isDirty, persistDraft])

  const completionPercentage = useMemo(
    () => computeCompletionPercentage(watchedValues),
    [watchedValues]
  )

  const handleFormZeroContinue = async () => {
    setFormZeroError(null)
    form.clearErrors()
    const parsed = formZeroSchema.safeParse(form.getValues())
    if (!parsed.success) {
      parsed.error.issues.forEach((issue) => {
        const path = issue.path.join('.') as FieldPath<ApplicationFormValues>
        form.setError(path, { type: 'manual', message: issue.message })
      })
      return
    }

    setIsCreatingDraft(true)
    try {
      const applicationId = await createApplicationDraft(parsed.data)
      setDraftApplicationId(applicationId)
      setIsApplicationStarted(true)
      setUndertakingAccepted(false)
      setCurrentStep(1)
      setSubmissionIssues([])
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Could not create your draft application.'
      setFormZeroError(message)
    } finally {
      setIsCreatingDraft(false)
    }
  }

  const handleNext = () => {
    setCurrentStep((prev) => Math.min(prev + 1, WIZARD_STEPS.length))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handlePrev = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleJumpStep = (targetStep: number) => {
    if (targetStep === WIZARD_STEPS.length && submissionIssues.length > 0) {
      const parsed = fullApplicationSchema.safeParse(form.getValues())
      if (parsed.success) {
        setSubmissionIssues([])
      } else {
        const refreshedIssues = new Map<
          string,
          { path: string; label: string; message: string; section: number }
        >()
        parsed.error.issues.forEach((issue) => {
          const path = issue.path.join('.')
          if (!refreshedIssues.has(path)) {
            refreshedIssues.set(path, {
              path,
              label: labelForFieldPath(path),
              message: issue.message,
              section: sectionForFieldPath(path),
            })
          }
        })
        setSubmissionIssues(Array.from(refreshedIssues.values()))
      }
    }
    setCurrentStep(targetStep)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleFinalSubmit = async () => {
    setSubmitError(null)
    form.clearErrors()
    const values = form.getValues()
    const parsed = fullApplicationSchema.safeParse(values)
    if (!parsed.success) {
      const uniqueIssues = new Map<
        string,
        { path: string; label: string; message: string; section: number }
      >()
      parsed.error.issues.forEach((issue) => {
        const path = issue.path.join('.')
        if (!uniqueIssues.has(path)) {
          uniqueIssues.set(path, {
            path,
            label: labelForFieldPath(path),
            message: issue.message,
            section: sectionForFieldPath(path),
          })
        }
        form.setError(path as FieldPath<ApplicationFormValues>, {
          type: 'manual',
          message: issue.message,
        })
      })
      setSubmissionIssues(Array.from(uniqueIssues.values()))
      setCurrentStep(WIZARD_STEPS.length)
      return
    }

    setIsSubmitting(true)
    try {
      const result = await submitApplication(values, draftApplicationId || undefined, logoSrc)
      localStorage.removeItem(DRAFT_STORAGE_KEY)
      sessionStorage.setItem(LAST_SUBMISSION_KEY, JSON.stringify(result))
      onDirtyChange?.(false)
      toast({
        type: 'success',
        title: 'Application Submitted!',
        description: `Reference ID: ${result.applicationId}`,
      })
      navigate('/success', { state: { submission: result } })
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to submit application. Please retry.'
      setSubmitError(msg)
      toast({
        type: 'error',
        title: 'Submission Failed',
        description: msg,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleResetDraft = () => {
    localStorage.removeItem(DRAFT_STORAGE_KEY)
    form.reset({ ...DEFAULT_VALUES, submissionDate: todayIsoDate() })
    setCurrentStep(1)
    setIsApplicationStarted(false)
    setUndertakingAccepted(false)
    setDraftApplicationId(null)
    setSubmissionIssues([])
    setFormZeroError(null)
    setLastSavedAt(null)
    setHasRestoredDraft(false)
    setShowResetConfirm(false)
    toast({ type: 'info', title: 'Form Reset', description: 'Started a fresh application.' })
  }

  const SECTION_ICONS = [
    User,
    GraduationCap,
    Code2,
    Award,
    FolderGit2,
    Briefcase,
    SlidersHorizontal,
    ClipboardCheck,
  ]

  const activeMeta = WIZARD_STEPS[currentStep - 1]
  const sectionStatuses = SECTION_SCHEMAS.map((schema, index) => {
    if (schema.safeParse(watchedValues).success) return 'Complete'
    const fields = SECTION_FIELDS[index]
    const touched = fields.some(
      (field) =>
        JSON.stringify(watchedValues[field]) !== JSON.stringify(DEFAULT_VALUES[field])
    )
    return touched ? 'In Progress' : 'Not Started'
  })

  const handleGoFixIssues = (specificIssue?: {
    path: string
    label: string
    message: string
    section: number
  }) => {
    const targetIssue = specificIssue || submissionIssues[0]
    if (!targetIssue) return
    handleJumpStep(targetIssue.section)
    window.setTimeout(() => {
      const target = Array.from(document.querySelectorAll<HTMLElement>('[name]')).find(
        (element) => element.getAttribute('name') === targetIssue.path
      )
      let parent: HTMLElement | null | undefined = target
      while (parent) {
        if (parent instanceof HTMLDetailsElement) parent.open = true
        parent = parent.parentElement
      }
      const fallback = document.getElementById(`application-step-${targetIssue.section}`)
      const element = target || fallback
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' })
        element.classList.add('ring-4', 'ring-blue-500/40', 'rounded-xl')
        window.setTimeout(() => {
          element.classList.remove('ring-4', 'ring-blue-500/40', 'rounded-xl')
        }, 1800)
      }
      target?.focus({ preventScroll: true })
    }, 260)
  }

  return (
    <div className="space-y-6">
      {hasRestoredDraft && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-3 text-xs sm:text-sm">
          <span>
            Your saved application has been restored. Re-attach any photo, resume, marksheets, or certificates that were not saved locally.
          </span>
          <button
            type="button"
            onClick={() => setHasRestoredDraft(false)}
            className="shrink-0 text-xs font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {!isApplicationStarted ? (
        <form
          onSubmit={(event) => {
            event.preventDefault()
            void handleFormZeroContinue()
          }}
          onChange={(event) => {
            const fieldName = (event.target as HTMLInputElement).name
            if (
              fieldName === 'fullName' ||
              fieldName === 'email' ||
              fieldName === 'mobileNumber'
            ) {
              form.clearErrors(fieldName)
            }
            setFormZeroError(null)
          }}
          className="glass-card mx-auto max-w-2xl rounded-3xl p-6 sm:p-10"
          noValidate
        >
          <FormZero form={form} />
          {formZeroError && (
            <p role="alert" className="mt-5 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
              {formZeroError}
            </p>
          )}
          <div className="mt-8 flex justify-end border-t border-border/70 pt-6">
            <Button type="submit" size="lg" disabled={isCreatingDraft}>
              {isCreatingDraft ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating your draft...
                </>
              ) : (
                <>
                  Start My Application
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </div>
        </form>
      ) : !undertakingAccepted ? (
        <UndertakingConsentPage
          form={form}
          draftApplicationId={draftApplicationId}
          onBack={() => {
            setIsApplicationStarted(false)
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
          onAccept={(emailSent, emailQueued, emailMessage) => {
            form.setValue('undertakingAccepted', true, { shouldDirty: true })
            form.setValue('declarationAccepted', true, { shouldDirty: true })
            setUndertakingAccepted(true)
            setCurrentStep(1)
            toast({
              type: emailSent ? 'success' : 'info',
              title: emailSent
                ? 'Consent Recorded'
                : emailQueued
                  ? 'Consent Recorded; PDF Email Queued'
                  : 'Consent Recorded; PDF Email Not Sent',
              description: emailSent
                ? 'A PDF copy was emailed. You may now complete your application.'
                : emailMessage ||
                  (emailQueued
                    ? 'Your consent was recorded. The PDF email will be retried when quota is available.'
                    : 'Your consent was recorded. The PDF email could not be sent, but you may continue your application.'),
            })
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start">
          <aside className="rounded-3xl border border-blue-100 bg-gradient-to-br from-sky-50 via-[#E0F2FE] to-white p-4 shadow-sm sm:p-5 lg:sticky lg:top-24">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="inline-flex items-center rounded-full bg-gradient-to-r from-blue-600 via-cyan-500 to-emerald-500 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white shadow-sm">
                Application Journey
              </span>
              <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wide text-blue-700">
                Step {currentStep}/{WIZARD_STEPS.length}
              </span>
            </div>
            <div className="mb-4 flex gap-1" aria-hidden="true">
              {sectionStatuses.map((status, index) => (
                <span
                  key={index}
                  className={cn(
                    'h-1.5 flex-1 rounded-full transition-colors',
                    status === 'Complete'
                      ? 'bg-emerald-400'
                      : index + 1 === currentStep
                        ? 'bg-gradient-to-r from-blue-500 to-cyan-400 shadow-sm'
                        : 'bg-white/90'
                  )}
                />
              ))}
            </div>
            <div className="space-y-4 border-b border-blue-200 pb-5">
              <div className="flex items-center gap-3">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-blue-200 bg-white">
                  {watchedValues.photoFile?.previewUrl ? (
                    <img
                      src={watchedValues.photoFile.previewUrl}
                      alt={
                        watchedValues.fullName
                          ? `${watchedValues.fullName}'s profile photo`
                          : 'Profile photo preview'
                      }
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User className="h-6 w-6 text-blue-400" aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-blue-800">
                    Profile photo
                  </p>
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {watchedValues.fullName || 'Your profile'}
                  </p>
                  <p className="text-[11px] text-slate-600">
                    {watchedValues.photoFile ? 'Photo selected' : 'Add a photo in Personal Information'}
                  </p>
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-800">
                  Profile Completion
                </p>
                <div className="mt-1 flex items-baseline justify-between">
                  <span className="font-display text-3xl font-extrabold text-slate-900">
                    {completionPercentage}%
                  </span>
                  {draftApplicationId && (
                    <span className="text-right text-[10px] font-medium text-slate-600">
                      Draft ID
                      <span className="block font-mono text-slate-800">{draftApplicationId}</span>
                    </span>
                  )}
                </div>
                <Progress value={completionPercentage} className="mt-2 bg-white/70" />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
                <span>Application sections</span>
                {lastSavedAt && (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    Saved {lastSavedAt}
                  </span>
                )}
              </div>
            </div>

            <nav
              aria-label="Application sections"
              role="tablist"
              aria-orientation="vertical"
              className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1"
            >
              {WIZARD_STEPS.map((step) => {
                const isActive = step.id === currentStep
                const status = sectionStatuses[step.id - 1]
                const Icon = SECTION_ICONS[step.id - 1] || User
                return (
                  <button
                    key={step.id}
                    id={`application-tab-${step.id}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls={`application-step-${step.id}`}
                    onClick={() => handleJumpStep(step.id)}
                    className={cn(
                      'flex min-h-[56px] items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-left transition-all duration-200',
                      isActive
                        ? 'bg-[#3B82F6] text-white shadow-sm'
                        : 'bg-[#E0F2FE] text-slate-800 hover:bg-[#BFDBFE]'
                    )}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={cn(
                          'h-4 w-4 shrink-0',
                          isActive ? 'text-white' : 'text-[#2563EB]'
                        )}
                      />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold">{step.title}</span>
                        <span
                          className={cn(
                            'mt-0.5 block truncate text-[11px]',
                            isActive ? 'text-blue-50' : 'text-slate-600'
                          )}
                        >
                          {step.description}
                        </span>
                      </span>
                    </span>
                    <span
                      title={status}
                      className="inline-flex shrink-0 items-center gap-1 text-[10px] font-semibold"
                    >
                      {status === 'Complete' && (
                        <span
                          className={cn(
                            'inline-flex h-6 w-6 items-center justify-center rounded-full',
                            isActive ? 'bg-white/15' : 'bg-emerald-100'
                          )}
                        >
                          <Check
                            className={cn(
                              'h-4 w-4',
                              isActive ? 'text-emerald-300' : 'text-emerald-700'
                            )}
                          />
                          <span className="sr-only">Complete</span>
                        </span>
                      )}
                      {status === 'In Progress' && (
                        <>
                          <CircleDot
                            className={cn(
                              'h-3.5 w-3.5',
                              isActive ? 'text-blue-100' : 'text-[#2563EB]'
                            )}
                          />
                          <span className="sr-only">In Progress</span>
                        </>
                      )}
                      {status === 'Not Started' && (
                        <>
                          <Circle
                            className={cn(
                              'h-3.5 w-3.5',
                              isActive ? 'text-blue-200' : 'text-slate-400'
                            )}
                          />
                          <span className="sr-only">Not Started</span>
                        </>
                      )}
                    </span>
                  </button>
                )
              })}
            </nav>

            <div className="mt-4 flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="flex-1 border-blue-200 bg-white/70"
                onClick={() => persistDraft(true)}
              >
                <Save className="h-3.5 w-3.5" />
                Save Draft
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-slate-600"
                onClick={() => setShowResetConfirm(true)}
                title="Reset Draft"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </Button>
            </div>
          </aside>

          <form
            onSubmit={(event) => event.preventDefault()}
            onChange={(event) => {
              const fieldName = (event.target as HTMLInputElement).name
              if (fieldName) form.clearErrors(fieldName as FieldPath<ApplicationFormValues>)
            }}
            className="glass-card min-w-0 rounded-3xl p-5 sm:p-8"
            noValidate
          >
            <div className="mb-6 flex flex-wrap items-start justify-between gap-3 border-b border-border/70 pb-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#3B82F6]">
                  Section {currentStep} of {WIZARD_STEPS.length}
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-foreground">
                  {activeMeta.title}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">{activeMeta.description}</p>
              </div>
              {sectionStatuses[currentStep - 1] && (
                <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-800">
                  {sectionStatuses[currentStep - 1]}
                </span>
              )}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                id={`application-step-${currentStep}`}
                role="tabpanel"
                aria-labelledby={`application-tab-${currentStep}`}
                tabIndex={-1}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.2 }}
              >
                {currentStep === 1 && <Step1PersonalInfo form={form} />}
                {currentStep === 2 && <Step2AcademicDetails form={form} />}
                {currentStep === 3 && <Step3TechnicalSkills form={form} />}
                {currentStep === 4 && <Step4ExtraCurricular form={form} />}
                {currentStep === 5 && <Step4Projects form={form} />}
                {currentStep === 6 && <Step5Experience form={form} />}
                {currentStep === 7 && <Step6Assessment form={form} />}
                {currentStep === 8 && (
                  <Step7Declaration
                    form={form}
                    onEditSection={handleJumpStep}
                    submissionIssues={submissionIssues}
                    onGoFixIssues={handleGoFixIssues}
                    onContinueEditing={() => handleJumpStep(1)}
                  />
                )}
              </motion.div>
            </AnimatePresence>

            {submitError && (
              <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border/70 pt-6">
              <Button
                type="button"
                variant="outline"
                onClick={handlePrev}
                disabled={currentStep === 1 || isSubmitting}
              >
                <ArrowLeft className="h-4 w-4" />
                Previous
              </Button>

              <span className="hidden text-xs text-muted-foreground sm:block">
                {PROGRAM_INFO.company} • {PROGRAM_INFO.shortPosition}
              </span>

              {currentStep < WIZARD_STEPS.length ? (
                <Button type="button" onClick={handleNext}>
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="emerald"
                  size="lg"
                  disabled={isSubmitting}
                  onClick={() => void handleFinalSubmit()}
                  className="min-w-[210px]"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Submitting Application...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Submit Application
                    </>
                  )}
                </Button>
              )}
            </div>
          </form>
        </div>
      )}

      <Dialog open={showResetConfirm} onOpenChange={setShowResetConfirm}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Discard current draft?</DialogTitle>
            <DialogDescription>
              This clears saved progress in this browser and starts a fresh application.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setShowResetConfirm(false)}>
              Keep Draft
            </Button>
            <Button variant="destructive" onClick={handleResetDraft}>
              Reset Application
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
