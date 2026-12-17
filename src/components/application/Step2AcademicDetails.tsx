import React, { useEffect, useRef, useState } from 'react'
import { UseFormReturn } from 'react-hook-form'
import {
  CheckCircle2,
  ChevronDown,
  FileText,
  GraduationCap,
  Trash2,
  UploadCloud,
} from 'lucide-react'
import { ApplicationFormValues, MpcSubjectMarks } from '@/types/application'
import { PROGRAM_INFO } from '@/lib/constants'
import { cn, fileToBase64, formatBytes } from '@/lib/utils'
import { FieldWrapper } from '@/components/application/FieldWrapper'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useToast } from '@/components/common/ToastProvider'

interface StepProps {
  form: UseFormReturn<ApplicationFormValues>
}

export function Step2AcademicDetails({ form }: StepProps) {
  const {
    register,
    setValue,
    clearErrors,
    trigger,
    watch,
    formState: { errors },
  } = form
  const { toast } = useToast()
  const resumeInputRef = useRef<HTMLInputElement>(null)
  const [uploadProgress, setUploadProgress] = useState<number>(0)
  const [isUploading, setIsUploading] = useState(false)
  const [isDraggingResume, setIsDraggingResume] = useState(false)
  const [resumeError, setResumeError] = useState<string | null>(null)

  const values = watch()
  const resumeFile = values.resumeFile
  const historyOfBacklogs = values.historyOfBacklogs
  const academicGap = values.academicGap
  const currentYear = new Date().getFullYear()
  const graduationYearLimit = PROGRAM_INFO.cohortYear

  useEffect(() => {
    const tenthObtained = Number(values.tenthMarksObtained)
    const tenthTotal = Number(values.tenthTotalMarks)
    if (tenthTotal > 0 && tenthObtained >= 0 && tenthObtained <= tenthTotal) {
      const percentage = Number(((tenthObtained / tenthTotal) * 100).toFixed(2))
      if (percentage !== Number(values.tenthPercentage)) {
        setValue('tenthPercentage', percentage, { shouldValidate: true, shouldDirty: true })
      }
    }

    const twelfthObtained = Number(values.twelfthMarksObtained)
    const twelfthTotal = Number(values.twelfthTotalMarks)
    if (twelfthTotal > 0 && twelfthObtained >= 0 && twelfthObtained <= twelfthTotal) {
      const percentage = Number(((twelfthObtained / twelfthTotal) * 100).toFixed(2))
      if (percentage !== Number(values.twelfthPercentage)) {
        setValue('twelfthPercentage', percentage, { shouldValidate: true, shouldDirty: true })
      }
    }
    void trigger([
      'tenthMarksObtained',
      'tenthTotalMarks',
      'twelfthMarksObtained',
      'twelfthTotalMarks',
    ])
  }, [
    setValue,
    trigger,
    values.tenthMarksObtained,
    values.tenthTotalMarks,
    values.tenthPercentage,
    values.twelfthMarksObtained,
    values.twelfthTotalMarks,
    values.twelfthPercentage,
  ])

  const processAcademicDocument = async (
    fieldName:
      | 'tenthMarksheetFile'
      | 'tenthTransferCertificateFile'
      | 'twelfthMarksheetFile'
      | 'twelfthTransferCertificateFile',
    file: File
  ) => {
    if (
      !['application/pdf', 'image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
      file.size > 10 * 1024 * 1024
    ) {
      toast({
        type: 'error',
        title: 'Document not accepted',
        description: 'Choose a PDF or JPG/PNG/WEBP image up to 10 MB.',
      })
      return
    }
    try {
      const base64 = await fileToBase64(file)
      setValue(
        fieldName,
        { fileName: file.name, mimeType: file.type, size: file.size, base64 },
        { shouldValidate: true, shouldDirty: true }
      )
      clearErrors(fieldName)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'The document could not be read.'
      toast({ type: 'error', title: 'Upload failed', description: message })
    }
  }

  const mpcRows = [
    ['Mathematics', 'mathematicsObtained', 'mathematicsTotal'],
    ['Physics', 'physicsObtained', 'physicsTotal'],
    ['Chemistry', 'chemistryObtained', 'chemistryTotal'],
    ['English', 'englishObtained', 'englishTotal'],
    ['Computer Science (optional)', 'computerScienceObtained', 'computerScienceTotal'],
  ] as const
  const aggregatePercent = (
    subjects: readonly (readonly [string, keyof MpcSubjectMarks, keyof MpcSubjectMarks])[]
  ) => {
    const marks = subjects.reduce(
      (result, [, obtainedField, totalField]) => {
        const obtained = Number(values.mpcMarks?.[obtainedField] || 0)
        const total = Number(values.mpcMarks?.[totalField] || 0)
        if (total > 0) {
          result.obtained += obtained
          result.total += total
        }
        return result
      },
      { obtained: 0, total: 0 }
    )
    return marks.total > 0 ? `${((marks.obtained / marks.total) * 100).toFixed(2)}%` : '—'
  }
  const mpcAggregate = aggregatePercent(mpcRows.slice(0, 3))
  const scienceAggregate = aggregatePercent(mpcRows.slice(1, 3))
  const totalAcademicPercentage = aggregatePercent(mpcRows)

  const examTypes = values.entranceExams?.examTypes || []
  const toggleExamType = (examType: string, checked: boolean) => {
    const updated = checked
      ? examType === 'Not Attempted'
        ? ['Not Attempted']
        : [...examTypes.filter((item) => item !== 'Not Attempted'), examType]
      : examTypes.filter((item) => item !== examType)
    setValue('entranceExams.examTypes', updated as typeof examTypes, {
      shouldValidate: true,
      shouldDirty: true,
    })
  }

  const tenthFilled = Boolean(
    values.tenthSchoolName &&
      values.tenthBoard &&
      values.tenthPassingYear &&
      values.tenthPercentage !== undefined &&
      Number(values.tenthPercentage) > 0
  )
  const twelfthFilled = Boolean(
    values.twelfthInstitutionName &&
      values.twelfthBoard &&
      values.twelfthPassingYear &&
      values.twelfthPercentage !== undefined &&
      Number(values.twelfthPercentage) > 0 &&
      values.mpeCutOff !== undefined
  )
  const ugFilled = Boolean(
    values.ugCollegeName &&
      values.ugUniversity &&
      values.ugDegree &&
      values.ugBranch &&
      Number(values.ugCgpa) > 0
  )
  const pgFilled = Boolean(values.pgCollegeName || values.pgDegree)

  const processResumeFile = async (file: File) => {
    setResumeError(null)

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      const msg = 'Please upload your resume as a PDF (.pdf) document.'
      setResumeError(msg)
      toast({ type: 'error', title: 'Invalid Resume Format', description: msg })
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      const msg = 'Resume file must be 10 MB or smaller.'
      setResumeError(msg)
      toast({ type: 'error', title: 'Resume Too Large', description: msg })
      return
    }

    setIsUploading(true)
    setUploadProgress(20)
    const timer = setInterval(() => {
      setUploadProgress((prev) => (prev < 85 ? prev + 15 : prev))
    }, 90)

    try {
      const base64 = await fileToBase64(file)
      clearInterval(timer)
      setUploadProgress(100)
      setValue(
        'resumeFile',
        {
          fileName: file.name,
          mimeType: 'application/pdf',
          size: file.size,
          base64,
        },
        { shouldValidate: false, shouldDirty: true }
      )
      clearErrors('resumeFile')
      toast({
        type: 'success',
        title: 'Resume Uploaded',
        description: `${file.name} (${formatBytes(file.size)}) attached securely.`,
      })
    } catch {
      clearInterval(timer)
      setResumeError('Could not read PDF file. Please try again.')
    } finally {
      setTimeout(() => setIsUploading(false), 300)
    }
  }

  const handleResumeSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    await processResumeFile(file)
  }

  return (
    <div className="space-y-4">
      <p className="text-xs sm:text-sm text-slate-600">
        Expand each academic performance card below to enter your verified scores and upload your PDF resume.
      </p>

      {/* 10th Academic Performance Card */}
      <details className="group rounded-2xl border border-slate-200/90 bg-slate-50/40 overflow-hidden transition-all">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 hover:bg-slate-100/60 transition-colors">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
              <GraduationCap className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <span className="font-display text-sm sm:text-base font-bold text-slate-900 block truncate">
                10th Academic Performance Card
              </span>
              <p className="text-xs text-slate-500">Secondary school board &amp; percentage</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {Number(values.tenthPercentage) > 0 && (
              <Badge variant="cyan">{values.tenthPercentage}%</Badge>
            )}
            <Badge variant={tenthFilled ? 'emerald' : 'secondary'}>
              {tenthFilled ? 'Complete' : 'Required'}
            </Badge>
            <ChevronDown className="h-4 w-4 text-slate-400 transition-transform group-open:rotate-180" />
          </div>
        </summary>
        <div className="border-t border-slate-200/80 bg-white p-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <FieldWrapper
              label="School Name"
              htmlFor="tenthSchoolName"
              required
              error={errors.tenthSchoolName?.message}
            >
              <Input
                id="tenthSchoolName"
                placeholder="Delhi Public School"
                {...register('tenthSchoolName')}
              />
            </FieldWrapper>
            <FieldWrapper
              label="Board"
              htmlFor="tenthBoard"
              required
              error={errors.tenthBoard?.message}
            >
              <Input
                id="tenthBoard"
                placeholder="CBSE / ICSE / State"
                {...register('tenthBoard')}
              />
            </FieldWrapper>
            <FieldWrapper
              label="Year of Passing"
              htmlFor="tenthPassingYear"
              required
              error={errors.tenthPassingYear?.message}
            >
              <Input
                id="tenthPassingYear"
                type="number"
                max={currentYear}
                placeholder="2020"
                {...register('tenthPassingYear')}
              />
            </FieldWrapper>
            <FieldWrapper
              label="Medium of Education"
              htmlFor="tenthMedium"
              required
              error={errors.tenthMedium?.message}
            >
              <Input
                id="tenthMedium"
                placeholder="English / Telugu / Hindi"
                {...register('tenthMedium')}
              />
            </FieldWrapper>
            <FieldWrapper
              label="Marks Obtained"
              htmlFor="tenthMarksObtained"
              required
              error={errors.tenthMarksObtained?.message}
            >
              <Input
                id="tenthMarksObtained"
                type="number"
                min={0}
                step="any"
                {...register('tenthMarksObtained')}
              />
            </FieldWrapper>
            <FieldWrapper
              label="Total Marks"
              htmlFor="tenthTotalMarks"
              required
              error={errors.tenthTotalMarks?.message}
            >
              <Input
                id="tenthTotalMarks"
                type="number"
                min={1}
                step="any"
                {...register('tenthTotalMarks')}
              />
            </FieldWrapper>
            <FieldWrapper
              label="Calculated Percentage"
              htmlFor="tenthPercentage"
              required
              error={errors.tenthPercentage?.message}
            >
              <Input id="tenthPercentage" type="number" readOnly {...register('tenthPercentage')} />
            </FieldWrapper>
            <FieldWrapper
              label="10th Marksheet"
              htmlFor="tenthMarksheetFile"
              required
              error={errors.tenthMarksheetFile?.message}
              hint={values.tenthMarksheetFile?.fileName || 'PDF or image, up to 10 MB'}
            >
              <Input
                id="tenthMarksheetFile"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.webp"
                onChange={(event) => {
                  const file = event.target.files?.[0]
                  if (file) void processAcademicDocument('tenthMarksheetFile', file)
                  event.target.value = ''
                }}
              />
            </FieldWrapper>
            <FieldWrapper
              label="Transfer Certificate (Optional)"
              htmlFor="tenthTransferCertificateFile"
              error={errors.tenthTransferCertificateFile?.message}
              hint={values.tenthTransferCertificateFile?.fileName || 'PDF or image, up to 10 MB'}
            >
              <Input
                id="tenthTransferCertificateFile"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.webp"
                onChange={(event) => {
                  const file = event.target.files?.[0]
                  if (file) void processAcademicDocument('tenthTransferCertificateFile', file)
                  event.target.value = ''
                }}
              />
            </FieldWrapper>
          </div>
        </div>
      </details>

      {/* 12th Academic Performance Card */}
      <details className="group rounded-2xl border border-slate-200/90 bg-slate-50/40 overflow-hidden transition-all">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 hover:bg-slate-100/60 transition-colors">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-[#06B6D4]">
              <GraduationCap className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <span className="font-display text-sm sm:text-base font-bold text-slate-900 block truncate">
                12th Academic Performance Card
              </span>
              <p className="text-xs text-slate-500">
                12th / Diploma score &amp; MPE Cut-Off
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {(Number(values.twelfthPercentage) > 0 || Number(values.mpeCutOff) > 0) && (
              <Badge variant="cyan">
                {values.twelfthPercentage || 0}% • MPE {values.mpeCutOff || 0}/200
              </Badge>
            )}
            <Badge variant={twelfthFilled ? 'emerald' : 'secondary'}>
              {twelfthFilled ? 'Complete' : 'Required'}
            </Badge>
            <ChevronDown className="h-4 w-4 text-slate-400 transition-transform group-open:rotate-180" />
          </div>
        </summary>
        <div className="border-t border-slate-200/80 bg-white p-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <FieldWrapper
              label="Institution Name"
              htmlFor="twelfthInstitutionName"
              required
              error={errors.twelfthInstitutionName?.message}
              className="lg:col-span-2"
            >
              <Input
                id="twelfthInstitutionName"
                placeholder="Junior College / Polytechnic"
                {...register('twelfthInstitutionName')}
              />
            </FieldWrapper>
            <FieldWrapper
              label="Board"
              htmlFor="twelfthBoard"
              required
              error={errors.twelfthBoard?.message}
            >
              <Input
                id="twelfthBoard"
                placeholder="CBSE / State / MSBTE"
                {...register('twelfthBoard')}
              />
            </FieldWrapper>
            <FieldWrapper
              label="Stream"
              htmlFor="twelfthStream"
              required
              error={errors.twelfthStream?.message}
            >
              <Input
                id="twelfthStream"
                placeholder="MPC / BiPC / Diploma / Other"
                {...register('twelfthStream')}
              />
            </FieldWrapper>
            <FieldWrapper
              label="Year of Passing"
              htmlFor="twelfthPassingYear"
              required
              error={errors.twelfthPassingYear?.message}
            >
              <Input
                id="twelfthPassingYear"
                type="number"
                max={currentYear}
                placeholder="2022"
                {...register('twelfthPassingYear')}
              />
            </FieldWrapper>
            <FieldWrapper
              label="Marks Obtained"
              htmlFor="twelfthMarksObtained"
              required
              error={errors.twelfthMarksObtained?.message}
            >
              <Input
                id="twelfthMarksObtained"
                type="number"
                min={0}
                step="any"
                {...register('twelfthMarksObtained')}
              />
            </FieldWrapper>
            <FieldWrapper
              label="Total Marks"
              htmlFor="twelfthTotalMarks"
              required
              error={errors.twelfthTotalMarks?.message}
            >
              <Input
                id="twelfthTotalMarks"
                type="number"
                min={1}
                step="any"
                {...register('twelfthTotalMarks')}
              />
            </FieldWrapper>
            <FieldWrapper
              label="Calculated Percentage"
              htmlFor="twelfthPercentage"
              required
              error={errors.twelfthPercentage?.message}
            >
              <Input id="twelfthPercentage" type="number" readOnly {...register('twelfthPercentage')} />
            </FieldWrapper>
            <FieldWrapper
              label="12th Marksheet"
              htmlFor="twelfthMarksheetFile"
              required
              error={errors.twelfthMarksheetFile?.message}
              hint={values.twelfthMarksheetFile?.fileName || 'PDF or image, up to 10 MB'}
            >
              <Input
                id="twelfthMarksheetFile"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.webp"
                onChange={(event) => {
                  const file = event.target.files?.[0]
                  if (file) void processAcademicDocument('twelfthMarksheetFile', file)
                  event.target.value = ''
                }}
              />
            </FieldWrapper>
            <FieldWrapper
              label="Transfer Certificate (Optional)"
              htmlFor="twelfthTransferCertificateFile"
              error={errors.twelfthTransferCertificateFile?.message}
              hint={values.twelfthTransferCertificateFile?.fileName || 'PDF or image, up to 10 MB'}
            >
              <Input
                id="twelfthTransferCertificateFile"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.webp"
                onChange={(event) => {
                  const file = event.target.files?.[0]
                  if (file) void processAcademicDocument('twelfthTransferCertificateFile', file)
                  event.target.value = ''
                }}
              />
            </FieldWrapper>
          </div>
          <div className="mt-4 max-w-sm">
            <FieldWrapper
              label="MPE Cut-Off (0–200)"
              htmlFor="mpeCutOff"
              required
              error={errors.mpeCutOff?.message}
              hint="Mathematics + Physics + Entrance Exam Cut-Off (if applicable)"
            >
              <Input
                id="mpeCutOff"
                type="number"
                step="0.5"
                min={0}
                max={200}
                placeholder="e.g. 188.5"
                {...register('mpeCutOff')}
              />
            </FieldWrapper>
          </div>
        </div>
      </details>

      <section className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-5">
        <div>
          <h3 className="font-display text-sm font-bold text-slate-900">MPC Subject-wise Marks</h3>
          <p className="mt-1 text-xs text-slate-500">
            Optional for MPC/equivalent applicants. Enter obtained and total marks; aggregates update as you type.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {mpcRows.map(([subject, obtained, total]) => (
            <div key={obtained} className="rounded-xl border border-slate-200 p-3">
              <p className="mb-2 text-sm font-semibold">{subject}</p>
              <div className="grid grid-cols-2 gap-2">
                <FieldWrapper label="Obtained" htmlFor={`mpcMarks.${obtained}`} error={errors.mpcMarks?.[obtained]?.message}>
                  <Input
                    id={`mpcMarks.${obtained}`}
                    type="number"
                    min={0}
                    step="any"
                    {...register(`mpcMarks.${obtained}`)}
                  />
                </FieldWrapper>
                <FieldWrapper label="Total" htmlFor={`mpcMarks.${total}`} error={errors.mpcMarks?.[total]?.message}>
                  <Input
                    id={`mpcMarks.${total}`}
                    type="number"
                    min={0}
                    step="any"
                    {...register(`mpcMarks.${total}`)}
                  />
                </FieldWrapper>
              </div>
            </div>
          ))}
        </div>
        <div className="grid gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-3">
          <p>MPC Aggregate: <strong>{mpcAggregate}</strong></p>
          <p>Science Aggregate: <strong>{scienceAggregate}</strong></p>
          <p>Total Academic Percentage: <strong>{totalAcademicPercentage}</strong></p>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-5">
        <div>
          <h3 className="font-display text-sm font-bold text-slate-900">Entrance Examinations</h3>
          <p className="mt-1 text-xs text-slate-500">Choose every exam you appeared for, or select Not Attempted.</p>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {['JEE Main', 'JEE Advanced', 'BITSAT', 'Other', 'Not Attempted'].map((exam) => (
            <label key={exam} className="flex items-center gap-2 rounded-lg border border-slate-200 p-3 text-sm">
              <input
                type="checkbox"
                checked={examTypes.includes(exam)}
                onChange={(event) => toggleExamType(exam, event.target.checked)}
              />
              {exam}
            </label>
          ))}
        </div>
        {errors.entranceExams?.examTypes?.message && (
          <p role="alert" className="text-xs text-destructive">{errors.entranceExams.examTypes.message}</p>
        )}
        {examTypes.includes('JEE Main') && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {([
              ['jeeMainYear', 'JEE Main Year'],
              ['jeeMainAttempt', 'Attempt Number'],
              ['jeeMainPercentile', 'Percentile'],
              ['jeeMainScore', 'Score'],
              ['jeeMainRank', 'AIR Rank'],
            ] as const).map(([field, label]) => (
              <FieldWrapper key={field} label={label} error={errors.entranceExams?.[field]?.message}>
                <Input type="number" min={0} step="any" {...register(`entranceExams.${field}`)} />
              </FieldWrapper>
            ))}
          </div>
        )}
        {examTypes.includes('JEE Advanced') && (
          <div className="grid gap-3 sm:grid-cols-3">
            {([
              ['jeeAdvancedYear', 'JEE Advanced Year'],
              ['jeeAdvancedScore', 'Score'],
              ['jeeAdvancedRank', 'Rank'],
            ] as const).map(([field, label]) => (
              <FieldWrapper key={field} label={label} error={errors.entranceExams?.[field]?.message}>
                <Input type="number" min={0} step="any" {...register(`entranceExams.${field}`)} />
              </FieldWrapper>
            ))}
          </div>
        )}
        {examTypes.includes('BITSAT') && (
          <div className="grid gap-3 sm:grid-cols-2">
            {([
              ['bitsatYear', 'BITSAT Year'],
              ['bitsatScore', 'BITSAT Score'],
            ] as const).map(([field, label]) => (
              <FieldWrapper key={field} label={label} error={errors.entranceExams?.[field]?.message}>
                <Input type="number" min={0} step="any" {...register(`entranceExams.${field}`)} />
              </FieldWrapper>
            ))}
          </div>
        )}
        {examTypes.includes('Other') && (
          <div className="grid gap-3 sm:grid-cols-3">
            <FieldWrapper label="Other Exam Name" error={errors.entranceExams?.otherExamName?.message}>
              <Input {...register('entranceExams.otherExamName')} />
            </FieldWrapper>
            {([
              ['otherExamScore', 'Score'],
              ['otherExamRank', 'Rank'],
            ] as const).map(([field, label]) => (
              <FieldWrapper key={field} label={label} error={errors.entranceExams?.[field]?.message}>
                <Input type="number" min={0} step="any" {...register(`entranceExams.${field}`)} />
              </FieldWrapper>
            ))}
          </div>
        )}
      </section>

      {/* Undergraduate Academic Profile Card */}
      <details className="group rounded-2xl border border-slate-200/90 bg-slate-50/40 overflow-hidden transition-all">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 hover:bg-slate-100/60 transition-colors">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#10B981]">
              <GraduationCap className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <span className="font-display text-sm sm:text-base font-bold text-slate-900 block truncate">
                Undergraduate Academic Profile Card
              </span>
              <p className="text-xs text-slate-500">College, degree, branch &amp; CGPA</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {Number(values.ugCgpa) > 0 && (
              <Badge variant="cyan">CGPA {values.ugCgpa}</Badge>
            )}
            <Badge variant={ugFilled ? 'emerald' : 'secondary'}>
              {ugFilled ? 'Complete' : 'Required'}
            </Badge>
            <ChevronDown className="h-4 w-4 text-slate-400 transition-transform group-open:rotate-180" />
          </div>
        </summary>
        <div className="border-t border-slate-200/80 bg-white p-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <FieldWrapper
              label="College Name"
              htmlFor="ugCollegeName"
              required
              error={errors.ugCollegeName?.message}
            >
              <Input
                id="ugCollegeName"
                placeholder="e.g. NIT Karnataka"
                {...register('ugCollegeName')}
              />
            </FieldWrapper>
            <FieldWrapper
              label="University"
              htmlFor="ugUniversity"
              required
              error={errors.ugUniversity?.message}
            >
              <Input
                id="ugUniversity"
                placeholder="e.g. VTU / Autonomous"
                {...register('ugUniversity')}
              />
            </FieldWrapper>
            <FieldWrapper
              label="Degree"
              htmlFor="ugDegree"
              required
              error={errors.ugDegree?.message}
            >
              <Input
                id="ugDegree"
                placeholder="e.g. B.Tech / B.E."
                {...register('ugDegree')}
              />
            </FieldWrapper>
            <FieldWrapper
              label="Branch"
              htmlFor="ugBranch"
              required
              error={errors.ugBranch?.message}
            >
              <Input
                id="ugBranch"
                placeholder="e.g. Computer Science & Engineering"
                {...register('ugBranch')}
              />
            </FieldWrapper>
            <FieldWrapper
              label="CGPA (0–10)"
              htmlFor="ugCgpa"
              required
              error={errors.ugCgpa?.message}
            >
              <Input
                id="ugCgpa"
                type="number"
                step="0.01"
                min={0}
                max={10}
                placeholder="8.95"
                {...register('ugCgpa')}
              />
            </FieldWrapper>
            <FieldWrapper
              label="Passing Year"
              htmlFor="ugPassingYear"
              required
              error={errors.ugPassingYear?.message}
              hint={`Cannot exceed ${graduationYearLimit}`}
            >
              <Input
                id="ugPassingYear"
                type="number"
                max={graduationYearLimit}
                placeholder={String(graduationYearLimit)}
                {...register('ugPassingYear')}
              />
            </FieldWrapper>
          </div>
          <div className="mt-5 border-t border-slate-200 pt-4">
            <h4 className="mb-3 text-sm font-semibold">Semester-wise Academic Performance (CGPA)</h4>
            <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
              {values.semesterCgpas.map((_, index) => (
                <FieldWrapper key={index} label={`Semester ${index + 1}`} error={errors.semesterCgpas?.[index]?.message}>
                  <Input
                    type="number"
                    min={0}
                    max={10}
                    step="0.01"
                    {...register(`semesterCgpas.${index}`)}
                  />
                </FieldWrapper>
              ))}
            </div>
          </div>
        </div>
      </details>

      {/* Postgraduate Details (Collapsed by default) */}
      <details className="group rounded-2xl border border-slate-200/90 bg-slate-50/40 overflow-hidden transition-all">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 hover:bg-slate-100/60 transition-colors">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
              <GraduationCap className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <span className="font-display text-sm sm:text-base font-bold text-slate-900 block truncate">
                Postgraduate Details
              </span>
              <p className="text-xs text-slate-500">M.Tech / MCA / MS (if applicable)</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Badge variant={pgFilled ? 'emerald' : 'outline'}>
              {pgFilled ? 'Added' : 'Optional'}
            </Badge>
            <ChevronDown className="h-4 w-4 text-slate-400 transition-transform group-open:rotate-180" />
          </div>
        </summary>
        <div className="border-t border-slate-200/80 bg-white p-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <FieldWrapper label="College Name" error={errors.pgCollegeName?.message}>
              <Input placeholder="Optional" {...register('pgCollegeName')} />
            </FieldWrapper>
            <FieldWrapper label="University" error={errors.pgUniversity?.message}>
              <Input placeholder="Optional" {...register('pgUniversity')} />
            </FieldWrapper>
            <FieldWrapper label="Degree" error={errors.pgDegree?.message}>
              <Input placeholder="e.g. M.Tech / MCA" {...register('pgDegree')} />
            </FieldWrapper>
            <FieldWrapper label="Branch" error={errors.pgBranch?.message}>
              <Input placeholder="Specialization" {...register('pgBranch')} />
            </FieldWrapper>
            <FieldWrapper label="CGPA (0–10)" error={errors.pgCgpa?.message}>
              <Input
                type="number"
                step="0.01"
                min={0}
                max={10}
                placeholder="Optional"
                {...register('pgCgpa')}
              />
            </FieldWrapper>
            <FieldWrapper
              label="Passing Year"
              error={errors.pgPassingYear?.message}
              hint={`Cannot exceed ${graduationYearLimit}`}
            >
              <Input
                type="number"
                max={graduationYearLimit}
                placeholder="Optional"
                {...register('pgPassingYear')}
              />
            </FieldWrapper>
          </div>
        </div>
      </details>

      {/* Backlogs & Gap */}
      <div className="rounded-2xl border border-slate-200/80 bg-slate-50/40 p-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <FieldWrapper
            label="Current Backlogs"
            required
            error={errors.currentBacklogs?.message}
          >
            <Input
              type="number"
              min={0}
              max={20}
              placeholder="0"
              {...register('currentBacklogs')}
            />
          </FieldWrapper>

          <FieldWrapper
            label="History of Backlogs"
            required
            error={errors.historyOfBacklogs?.message}
          >
            <Select
              value={historyOfBacklogs}
              onValueChange={(val) =>
                setValue('historyOfBacklogs', val as 'No' | 'Yes', {
                  shouldValidate: false,
                  shouldDirty: true,
                })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="No">No</SelectItem>
                <SelectItem value="Yes">Yes</SelectItem>
              </SelectContent>
            </Select>
          </FieldWrapper>

          <FieldWrapper
            label="Academic Gap"
            required
            error={errors.academicGap?.message}
          >
            <Select
              value={academicGap}
              onValueChange={(val) =>
                setValue('academicGap', val as 'No' | 'Yes', {
                  shouldValidate: false,
                  shouldDirty: true,
                })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="No">No</SelectItem>
                <SelectItem value="Yes">Yes</SelectItem>
              </SelectContent>
            </Select>
          </FieldWrapper>
        </div>
      </div>

      {/* Drag & Drop Resume Upload */}
      <FieldWrapper
        label="Resume Upload (PDF Only)"
        required
        error={resumeError || errors.resumeFile?.message?.toString()}
        hint="Drag & drop or browse • PDF format only • Maximum 10 MB"
      >
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setIsDraggingResume(true)
          }}
          onDragLeave={() => setIsDraggingResume(false)}
          onDrop={(e) => {
            e.preventDefault()
            setIsDraggingResume(false)
            const dropped = e.dataTransfer.files?.[0]
            if (dropped) void processResumeFile(dropped)
          }}
          className={cn(
            'rounded-2xl border-2 border-dashed p-5 space-y-3 transition-all',
            isDraggingResume
              ? 'border-[#3B82F6] bg-blue-50/70'
              : 'border-slate-200 bg-slate-50/50 hover:border-slate-300'
          )}
        >
          <input
            ref={resumeInputRef}
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={handleResumeSelect}
          />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                <FileText className="h-6 w-6" />
              </div>
              <div>
                {resumeFile ? (
                  <>
                    <p className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
                      {resumeFile.fileName}
                    </p>
                    <p className="text-xs text-slate-500">
                      PDF Document • {formatBytes(resumeFile.size)}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-sm font-semibold text-slate-800">
                      Drag and drop your PDF resume here, or click to upload
                    </p>
                    <p className="text-xs text-slate-500">
                      ATS-friendly single or multi-page PDF up to 10 MB
                    </p>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => resumeInputRef.current?.click()}
              >
                <UploadCloud className="h-4 w-4" />
                {resumeFile ? 'Replace File' : 'Upload Resume'}
              </Button>
              {resumeFile && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:text-destructive"
                  onClick={() => {
                    setValue('resumeFile', null, {
                      shouldValidate: false,
                      shouldDirty: true,
                    })
                    setUploadProgress(0)
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                  Remove
                </Button>
              )}
            </div>
          </div>

          {(isUploading || (resumeFile && uploadProgress > 0)) && (
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-slate-500">
                <span>{isUploading ? 'Uploading & verifying PDF...' : 'Upload verified'}</span>
                <span>{uploadProgress}%</span>
              </div>
              <Progress value={uploadProgress} className="h-2" />
            </div>
          )}
        </div>
      </FieldWrapper>
    </div>
  )
}
