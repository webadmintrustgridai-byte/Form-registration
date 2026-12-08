import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Loader2,
  RotateCcw,
  Save,
  Send,
  ShieldCheck,
} from 'lucide-react'
import { ApplicationFormValues } from '@/types/application'
import { PROGRAM_INFO, WIZARD_STEPS } from '@/lib/constants'
import {
  STEP_FIELD_MAP,
  computeCompletionPercentage,
  fullApplicationSchema,
  step1Schema,
  step2Schema,
  step3Schema,
  step4Schema,
  step5Schema,
  step6Schema,
  step7Schema,
} from '@/lib/validation'
import { cn } from '@/lib/utils'
import { checkLocalDuplicate, isLiveBackendConfigured, submitApplication } from '@/services/api'
import { useToast } from '@/components/common/ToastProvider'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Step1PersonalInfo } from '@/components/application/Step1PersonalInfo'
import { Step2AcademicDetails } from '@/components/application/Step2AcademicDetails'
import { Step3TechnicalSkills } from '@/components/application/Step3TechnicalSkills'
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
  tenthScoreType: 'Percentage',
  tenthScore: 0,

  twelfthInstitutionName: '',
  twelfthBoard: '',
  twelfthPassingYear: 2022,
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
  resumeFile: null,

  programmingLanguages: [],
  frontendSkills: [],
  backendSkills: [],
  databaseSkills: [],
  cloudSkills: [],
  devopsSkills: [],
  aiMlSkills: [],
  frameworksKnown: '',
  openSourceContributions: '',
  certifications: '',
  leetcodeUrl: '',
  hackerrankUrl: '',
  codechefUrl: '',
  codeforcesUrl: '',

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

  problemSolvingRating: 'Intermediate',
  preferredDomain: 'Full Stack Engineering',
  preferredWorkMode: 'Hybrid',
  availableJoiningDate: '',

  declarationAccepted: false,
  digitalSignature: '',
  submissionDate: todayIsoDate(),
}

const STEP_SCHEMAS = [
  step1Schema,
  step2Schema,
  step3Schema,
  step4Schema,
  step5Schema,
  step6Schema,
  step7Schema,
]

interface ApplicationWizardProps {
  onDirtyChange?: (dirty: boolean) => void
}

export function ApplicationWizard({ onDirtyChange }: ApplicationWizardProps) {
  const navigate = useNavigate()
  const { toast } = useToast()
  const [currentStep, setCurrentStep] = useState(1)
  const [completedSteps, setCompletedSteps] = useState<number[]>([])
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null)
  const [hasRestoredDraft, setHasRestoredDraft] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [showResetConfirm, setShowResetConfirm] = useState(false)

  const form = useForm<ApplicationFormValues>({
    resolver: zodResolver(fullApplicationSchema),
    defaultValues: DEFAULT_VALUES,
    mode: 'onBlur',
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
        if (typeof parsed.currentStep === 'number') {
          setCurrentStep(Math.min(Math.max(parsed.currentStep, 1), 7))
        }
        if (Array.isArray(parsed.completedSteps)) {
          setCompletedSteps(parsed.completedSteps)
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
            completedSteps,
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
          }
          localStorage.setItem(
            DRAFT_STORAGE_KEY,
            JSON.stringify({
              values: lightweight,
              currentStep,
              completedSteps,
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
    [completedSteps, currentStep, form, toast]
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

  const validateStep = async (stepNumber: number): Promise<boolean> => {
    const schema = STEP_SCHEMAS[stepNumber - 1]
    const values = form.getValues()
    const fields = STEP_FIELD_MAP[stepNumber] || []

    // Clear prior errors for this step's fields
    fields.forEach((f) => form.clearErrors(f))

    const parsed = schema.safeParse(values)
    if (!parsed.success) {
      parsed.error.issues.forEach((issue) => {
        const path = issue.path.join('.') as keyof ApplicationFormValues
        form.setError(path, { type: 'manual', message: issue.message })
      })
      toast({
        type: 'error',
        title: `Please review Step ${stepNumber}`,
        description:
          parsed.error.issues[0]?.message || 'Some required fields need attention.',
      })
      return false
    }

    // Step 1 unique email & mobile check in local registry
    if (stepNumber === 1) {
      const dupMsg = checkLocalDuplicate(values.email, values.mobileNumber)
      if (dupMsg) {
        if (dupMsg.toLowerCase().includes('email')) {
          form.setError('email', { type: 'manual', message: dupMsg })
        } else {
          form.setError('mobileNumber', { type: 'manual', message: dupMsg })
        }
        toast({ type: 'error', title: 'Duplicate Entry Detected', description: dupMsg })
        return false
      }
    }

    return true
  }

  const handleNext = async () => {
    const valid = await validateStep(currentStep)
    if (!valid) return

    setCompletedSteps((prev) => Array.from(new Set([...prev, currentStep])))
    setCurrentStep((prev) => Math.min(prev + 1, 7))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handlePrev = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleJumpStep = async (targetStep: number) => {
    if (targetStep === currentStep) return
    if (targetStep < currentStep || completedSteps.includes(targetStep)) {
      setCurrentStep(targetStep)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    const valid = await validateStep(currentStep)
    if (valid) {
      setCompletedSteps((prev) => Array.from(new Set([...prev, currentStep])))
      setCurrentStep(targetStep)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handleFinalSubmit = async () => {
    setSubmitError(null)
    for (let s = 1; s <= 7; s++) {
      const ok = await validateStep(s)
      if (!ok) {
        setCurrentStep(s)
        return
      }
    }

    setIsSubmitting(true)
    try {
      const result = await submitApplication(form.getValues())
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
    setCompletedSteps([])
    setLastSavedAt(null)
    setHasRestoredDraft(false)
    setShowResetConfirm(false)
    toast({ type: 'info', title: 'Form Reset', description: 'Started a fresh application.' })
  }

  const activeMeta = WIZARD_STEPS[currentStep - 1]

  return (
    <div className="space-y-6">
      {/* Sticky Progress Tracker */}
      <div className="sticky top-[68px] z-30 glass-panel rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <div className="flex items-center gap-2">
              <Badge variant="default">
                Step {currentStep} of {WIZARD_STEPS.length}
              </Badge>
              <span className="font-display text-sm sm:text-base font-bold text-foreground">
                {activeMeta.title}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">{activeMeta.description}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {lastSavedAt && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                <Clock className="h-3 w-3" />
                Auto-saved {lastSavedAt}
              </span>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => persistDraft(true)}
            >
              <Save className="h-3.5 w-3.5" />
              Save Draft
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowResetConfirm(true)}
              title="Reset Draft"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        {/* Completion Meter */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Overall Completion</span>
            <span className="font-semibold text-[#3B82F6]">{completionPercentage}%</span>
          </div>
          <Progress value={completionPercentage} />
        </div>

        {/* Step Pills */}
        <div className="mt-4 grid grid-cols-7 gap-1.5">
          {WIZARD_STEPS.map((step) => {
            const isActive = step.id === currentStep
            const isDone = completedSteps.includes(step.id)
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => handleJumpStep(step.id)}
                className={cn(
                  'group flex flex-col items-center rounded-xl border px-1.5 py-2 text-center transition-all',
                  isActive
                    ? 'border-[#3B82F6] bg-[#3B82F6]/15 text-foreground shadow-sm'
                    : isDone
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-foreground'
                    : 'border-border/60 bg-background/40 text-muted-foreground hover:text-foreground'
                )}
              >
                <span
                  className={cn(
                    'flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold',
                    isActive
                      ? 'bg-[#3B82F6] text-white'
                      : isDone
                      ? 'bg-[#10B981] text-white'
                      : 'bg-muted text-muted-foreground'
                  )}
                >
                  {isDone && !isActive ? <Check className="h-3 w-3" /> : step.id}
                </span>
                <span className="mt-1 hidden sm:block truncate w-full text-[11px] font-medium">
                  {step.shortTitle}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Draft Restored / Environment Notice */}
      {hasRestoredDraft && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-3 text-xs sm:text-sm">
          <span>
            Saved draft restored from your browser session. Re-attach photo/resume if they were
            cleared by browser storage limits.
          </span>
          <button
            type="button"
            onClick={() => setHasRestoredDraft(false)}
            className="text-xs font-semibold underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {!isLiveBackendConfigured() && (
        <div className="flex items-center gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-700 dark:text-amber-300">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>
            Running in local evaluation mode (all validations, PDF receipt &amp; Recruiter Dashboard
            active). Set <code className="font-mono">VITE_GOOGLE_SCRIPT_URL</code> in{' '}
            <code className="font-mono">.env</code> to connect live Google Sheets &amp; Drive.
          </span>
        </div>
      )}

      {/* Active Step Form Container */}
      <form
        onSubmit={(e) => e.preventDefault()}
        className="glass-card rounded-3xl p-5 sm:p-8"
        noValidate
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.2 }}
          >
            {currentStep === 1 && <Step1PersonalInfo form={form} />}
            {currentStep === 2 && <Step2AcademicDetails form={form} />}
            {currentStep === 3 && <Step3TechnicalSkills form={form} />}
            {currentStep === 4 && <Step4Projects form={form} />}
            {currentStep === 5 && <Step5Experience form={form} />}
            {currentStep === 6 && <Step6Assessment form={form} />}
            {currentStep === 7 && <Step7Declaration form={form} />}
          </motion.div>
        </AnimatePresence>

        {submitError && (
          <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
            <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
            <span>{submitError}</span>
          </div>
        )}

        {/* Navigation Footer */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border/70 pt-6">
          <Button
            type="button"
            variant="outline"
            onClick={handlePrev}
            disabled={currentStep === 1 || isSubmitting}
          >
            <ArrowLeft className="h-4 w-4" />
            Previous Step
          </Button>

          <div className="text-xs text-muted-foreground hidden sm:block">
            {PROGRAM_INFO.company} • {PROGRAM_INFO.shortPosition}
          </div>

          {currentStep < 7 ? (
            <Button type="button" onClick={handleNext}>
              Save &amp; Continue
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              type="button"
              variant="emerald"
              size="lg"
              disabled={isSubmitting}
              onClick={handleFinalSubmit}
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

      {/* Reset Draft Confirmation Modal */}
      <Dialog open={showResetConfirm} onOpenChange={setShowResetConfirm}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Discard current draft?</DialogTitle>
            <DialogDescription>
              This will clear all saved progress and reset all 7 steps of your GET-G3 application.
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
