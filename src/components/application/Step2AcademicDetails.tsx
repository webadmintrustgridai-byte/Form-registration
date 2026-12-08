import React, { useRef, useState } from 'react'
import { UseFormReturn } from 'react-hook-form'
import { CheckCircle2, FileText, Trash2, UploadCloud } from 'lucide-react'
import { ApplicationFormValues } from '@/types/application'
import { fileToBase64, formatBytes } from '@/lib/utils'
import { FieldWrapper } from '@/components/application/FieldWrapper'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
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
  const [resumeError, setResumeError] = useState<string | null>(null)

  const resumeFile = watch('resumeFile')
  const tenthScoreType = watch('tenthScoreType')
  const twelfthScoreType = watch('twelfthScoreType')
  const historyOfBacklogs = watch('historyOfBacklogs')
  const academicGap = watch('academicGap')
  const currentYear = new Date().getFullYear()

  const handleResumeSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setResumeError(null)

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      const msg = 'Resume must be a PDF document (.pdf).'
      setResumeError(msg)
      toast({ type: 'error', title: 'Invalid Resume Format', description: msg })
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      const msg = 'Resume file exceeds 10 MB maximum limit.'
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
        title: 'Resume Processed',
        description: `${file.name} (${formatBytes(file.size)}) attached securely.`,
      })
    } catch {
      clearInterval(timer)
      setResumeError('Could not read PDF file. Please try again.')
    } finally {
      setTimeout(() => setIsUploading(false), 300)
    }
  }

  return (
    <div className="space-y-6">
      {/* 10th Education */}
      <details className="rounded-2xl border border-border/70 bg-muted/20">
        <summary className="cursor-pointer px-5 py-4 font-display text-base font-semibold">
          10th Details
        </summary>
        <div className="border-t border-border/70 p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <FieldWrapper
            label="School Name"
            required
            error={errors.tenthSchoolName?.message}
            className="lg:col-span-2"
          >
            <Input placeholder="Delhi Public School" {...register('tenthSchoolName')} />
          </FieldWrapper>
          <FieldWrapper label="Board" required error={errors.tenthBoard?.message}>
            <Input placeholder="CBSE / ICSE / State" {...register('tenthBoard')} />
          </FieldWrapper>
          <FieldWrapper
            label="Year of Passing"
            required
            error={errors.tenthPassingYear?.message}
          >
            <Input
              type="number"
              max={currentYear}
              placeholder="2020"
              {...register('tenthPassingYear')}
            />
          </FieldWrapper>
          <FieldWrapper
            label="Percentage / CGPA"
            required
            error={errors.tenthScore?.message}
          >
            <div className="flex gap-1.5">
              <Select
                value={tenthScoreType}
                onValueChange={(val) => {
                  clearErrors('tenthScore')
                  setValue('tenthScoreType', val as 'Percentage' | 'CGPA', {
                    shouldValidate: false,
                  })
                }}
              >
                <SelectTrigger className="w-[105px] shrink-0">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Percentage">%</SelectItem>
                  <SelectItem value="CGPA">CGPA</SelectItem>
                </SelectContent>
              </Select>
              <Input
                type="number"
                step="0.01"
                placeholder={tenthScoreType === 'CGPA' ? '9.6' : '94.5'}
                {...register('tenthScore')}
              />
            </div>
          </FieldWrapper>
        </div>
        </div>
      </details>

      {/* 12th / Diploma */}
      <details className="rounded-2xl border border-border/70 bg-muted/20">
        <summary className="cursor-pointer px-5 py-4 font-display text-base font-semibold">
          12th / Diploma Details
        </summary>
        <div className="border-t border-border/70 p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <FieldWrapper
            label="Institution Name"
            required
            error={errors.twelfthInstitutionName?.message}
            className="lg:col-span-2"
          >
            <Input
              placeholder="Junior College / Polytechnic"
              {...register('twelfthInstitutionName')}
            />
          </FieldWrapper>
          <FieldWrapper label="Board" required error={errors.twelfthBoard?.message}>
            <Input placeholder="CBSE / State / MSBTE" {...register('twelfthBoard')} />
          </FieldWrapper>
          <FieldWrapper
            label="Year of Passing"
            required
            error={errors.twelfthPassingYear?.message}
          >
            <Input
              type="number"
              max={currentYear}
              placeholder="2022"
              {...register('twelfthPassingYear')}
            />
          </FieldWrapper>
          <FieldWrapper
            label="Percentage / CGPA"
            required
            error={errors.twelfthScore?.message}
          >
            <div className="flex gap-1.5">
              <Select
                value={twelfthScoreType}
                onValueChange={(val) => {
                  clearErrors('twelfthScore')
                  setValue('twelfthScoreType', val as 'Percentage' | 'CGPA', {
                    shouldValidate: false,
                  })
                }}
              >
                <SelectTrigger className="w-[105px] shrink-0">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Percentage">%</SelectItem>
                  <SelectItem value="CGPA">CGPA</SelectItem>
                </SelectContent>
              </Select>
              <Input
                type="number"
                step="0.01"
                placeholder={twelfthScoreType === 'CGPA' ? '9.4' : '92.0'}
                {...register('twelfthScore')}
              />
            </div>
          </FieldWrapper>
        </div>
        </div>
      </details>

      {/* Undergraduate Degree */}
      <details className="rounded-2xl border border-border/70 bg-muted/20">
        <summary className="cursor-pointer px-5 py-4 font-display text-base font-semibold">
          UG Details
        </summary>
        <div className="border-t border-border/70 p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <FieldWrapper label="College Name" required error={errors.ugCollegeName?.message}>
            <Input placeholder="e.g. NIT Karnataka" {...register('ugCollegeName')} />
          </FieldWrapper>
          <FieldWrapper label="University" required error={errors.ugUniversity?.message}>
            <Input placeholder="e.g. VTU / Autonomous" {...register('ugUniversity')} />
          </FieldWrapper>
          <FieldWrapper label="Degree" required error={errors.ugDegree?.message}>
            <Input placeholder="e.g. B.Tech / B.E." {...register('ugDegree')} />
          </FieldWrapper>
          <FieldWrapper label="Branch" required error={errors.ugBranch?.message}>
            <Input
              placeholder="e.g. Computer Science & Engineering"
              {...register('ugBranch')}
            />
          </FieldWrapper>
          <FieldWrapper
            label="CGPA (0–10)"
            required
            error={errors.ugCgpa?.message}
          >
            <Input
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
            required
            error={errors.ugPassingYear?.message}
            hint={`Cannot exceed ${currentYear}`}
          >
            <Input
              type="number"
              max={currentYear}
              placeholder={String(currentYear)}
              {...register('ugPassingYear')}
            />
          </FieldWrapper>
        </div>
        </div>
      </details>

      {/* Postgraduate Degree (Optional) */}
      <details className="rounded-2xl border border-border/70 bg-muted/10">
        <summary className="cursor-pointer px-5 py-4 font-display text-base font-semibold">
          Postgraduate Degree <span className="text-xs font-normal text-muted-foreground">(Optional)</span>
        </summary>
        <div className="border-t border-border/70 p-5">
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

      {/* Resume Upload with Progress Bar */}
      <FieldWrapper
        label="Resume Upload (PDF Only)"
        required
        error={resumeError || errors.resumeFile?.message?.toString()}
        hint="PDF format only • Maximum 10 MB"
      >
        <div className="rounded-2xl border border-dashed border-border bg-muted/20 p-5 space-y-3">
          <input
            ref={resumeInputRef}
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={handleResumeSelect}
          />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-[#3B82F6]">
                <FileText className="h-6 w-6" />
              </div>
              <div>
                {resumeFile ? (
                  <>
                    <p className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
                      {resumeFile.fileName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      PDF Document • {formatBytes(resumeFile.size)}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-sm font-medium text-foreground">
                      Upload your latest engineering resume
                    </p>
                    <p className="text-xs text-muted-foreground">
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
                {resumeFile ? 'Replace PDF' : 'Upload Resume'}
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
                </Button>
              )}
            </div>
          </div>

          {(isUploading || (resumeFile && uploadProgress > 0)) && (
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-muted-foreground">
                <span>{isUploading ? 'Encoding & validating PDF...' : 'Upload verified'}</span>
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
