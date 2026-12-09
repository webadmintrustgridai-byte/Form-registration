import React, { useRef, useState } from 'react'
import { UseFormReturn } from 'react-hook-form'
import {
  CheckCircle2,
  ChevronDown,
  FileText,
  GraduationCap,
  Trash2,
  UploadCloud,
} from 'lucide-react'
import { ApplicationFormValues } from '@/types/application'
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
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
              label="10th Percentage (%)"
              htmlFor="tenthPercentage"
              required
              error={errors.tenthPercentage?.message}
              hint="Enter percentage from 0 to 100"
            >
              <Input
                id="tenthPercentage"
                type="number"
                step="0.01"
                min={0}
                max={100}
                placeholder="94.5"
                {...register('tenthPercentage')}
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
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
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
              label="12th Percentage (%)"
              htmlFor="twelfthPercentage"
              required
              error={errors.twelfthPercentage?.message}
              hint="0 to 100"
            >
              <Input
                id="twelfthPercentage"
                type="number"
                step="0.01"
                min={0}
                max={100}
                placeholder="92.0"
                {...register('twelfthPercentage')}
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
              hint={`Cannot exceed ${currentYear}`}
            >
              <Input
                id="ugPassingYear"
                type="number"
                max={currentYear}
                placeholder={String(currentYear)}
                {...register('ugPassingYear')}
              />
            </FieldWrapper>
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
            <FieldWrapper label="Passing Year" error={errors.pgPassingYear?.message}>
              <Input
                type="number"
                max={currentYear}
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
