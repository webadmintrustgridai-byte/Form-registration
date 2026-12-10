import React, { useRef, useState } from 'react'
import { UseFormReturn } from 'react-hook-form'
import {
  Camera,
  CheckCircle2,
  ChevronDown,
  Globe,
  MapPin,
  Trash2,
  UploadCloud,
  User,
} from 'lucide-react'
import { ApplicationFormValues } from '@/types/application'
import { GENDER_OPTIONS } from '@/lib/constants'
import { cn, fileToBase64, fileToDataUrl, formatBytes } from '@/lib/utils'
import { FieldWrapper } from '@/components/application/FieldWrapper'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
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

export function Step1PersonalInfo({ form }: StepProps) {
  const {
    register,
    setValue,
    clearErrors,
    watch,
    formState: { errors },
  } = form
  const { toast } = useToast()
  const photoInputRef = useRef<HTMLInputElement>(null)
  const [photoError, setPhotoError] = useState<string | null>(null)
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false)
  const [photoProgress, setPhotoProgress] = useState(0)

  const photoFile = watch('photoFile')
  const gender = watch('gender')
  const sameAsCurrent = watch('sameAsCurrentAddress')
  const currentAddress = watch('currentAddress')

  const handleSameAddressToggle = (checked: boolean) => {
    clearErrors('permanentAddress')
    setValue('sameAsCurrentAddress', checked, { shouldDirty: true })
    if (checked) {
      setValue('permanentAddress', currentAddress || '', { shouldDirty: true })
    }
  }

  const processPhotoFile = async (file: File) => {
    setPhotoError(null)

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      const msg = 'Please upload a JPG, PNG, or WEBP image.'
      setPhotoError(msg)
      toast({ type: 'error', title: 'Invalid File Type', description: msg })
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      const msg = 'Photograph must be 5 MB or smaller.'
      setPhotoError(msg)
      toast({ type: 'error', title: 'File Too Large', description: msg })
      return
    }

    setPhotoProgress(35)
    const [base64, previewUrl] = await Promise.all([
      fileToBase64(file),
      fileToDataUrl(file),
    ])
    setPhotoProgress(100)

    setValue(
      'photoFile',
      {
        fileName: file.name,
        mimeType: file.type,
        size: file.size,
        base64,
        previewUrl,
      },
      { shouldValidate: false, shouldDirty: true }
    )
    clearErrors('photoFile')
    toast({
      type: 'success',
      title: 'Photo Uploaded',
      description: `${file.name} (${formatBytes(file.size)}) ready.`,
    })
  }

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    await processPhotoFile(file)
  }

  return (
    <div className="space-y-6">
      {/* Honeypot Field for Anti-Spam (hidden from human users) */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="websiteTrap">Leave this field blank</label>
        <input
          id="websiteTrap"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          {...register('websiteTrap')}
        />
      </div>

      {/* Identity & Contact Card */}
      <div className="rounded-2xl border border-slate-200/80 bg-slate-50/40 p-5 space-y-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
            <User className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900">
              Identity &amp; Demographics
            </h3>
            <p className="text-xs text-slate-500">
              Basic details to verify your candidate profile
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <FieldWrapper label="Gender" required error={errors.gender?.message}>
            <Select
              value={gender}
              onValueChange={(val) => {
                clearErrors('gender')
                setValue('gender', val as ApplicationFormValues['gender'], {
                  shouldValidate: false,
                  shouldDirty: true,
                })
              }}
            >
              <SelectTrigger id="gender">
                <SelectValue placeholder="Select gender" />
              </SelectTrigger>
              <SelectContent>
                {GENDER_OPTIONS.map((opt) => (
                  <SelectItem key={opt} value={opt}>
                    {opt}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FieldWrapper>

          <FieldWrapper
            label="Date of Birth"
            htmlFor="dateOfBirth"
            required
            error={errors.dateOfBirth?.message}
            hint="Candidate must be at least 18 years old"
          >
            <Input id="dateOfBirth" type="date" {...register('dateOfBirth')} />
          </FieldWrapper>

          <FieldWrapper
            label="Alternate Mobile Number"
            htmlFor="alternateMobileNumber"
            error={errors.alternateMobileNumber?.message}
            hint="Optional backup number"
          >
            <Input
              id="alternateMobileNumber"
              type="tel"
              placeholder="Optional secondary phone"
              {...register('alternateMobileNumber')}
            />
          </FieldWrapper>
        </div>

        {/* Collapsible quick-edit for onboarding contact details */}
        <details className="group rounded-xl border border-slate-200/80 bg-white">
          <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-xs font-semibold text-slate-700">
            <span>Review / Edit Registered Contact Info</span>
            <ChevronDown className="h-4 w-4 text-slate-400 transition-transform group-open:rotate-180" />
          </summary>
          <div className="grid gap-4 border-t border-slate-100 p-4 sm:grid-cols-3">
            <FieldWrapper label="Full Name" required error={errors.fullName?.message}>
              <Input {...register('fullName')} />
            </FieldWrapper>
            <FieldWrapper label="Email Address" required error={errors.email?.message}>
              <Input type="email" {...register('email')} />
            </FieldWrapper>
            <FieldWrapper label="Mobile Number" required error={errors.mobileNumber?.message}>
              <Input type="tel" {...register('mobileNumber')} />
            </FieldWrapper>
          </div>
        </details>
      </div>

      {/* Address & Location Card */}
      <div className="rounded-2xl border border-slate-200/80 bg-slate-50/40 p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-50 text-[#06B6D4]">
            <MapPin className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900">
              Location &amp; Address
            </h3>
            <p className="text-xs text-slate-500">
              Where are you currently based?
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <FieldWrapper
            label="Current Address"
            htmlFor="currentAddress"
            required
            error={errors.currentAddress?.message}
          >
            <Textarea
              id="currentAddress"
              placeholder="House / Hostel No, Street, Locality"
              className="min-h-[88px]"
              {...register('currentAddress', {
                onChange: (e) => {
                  if (sameAsCurrent) {
                    setValue('permanentAddress', e.target.value, { shouldDirty: true })
                  }
                },
              })}
            />
          </FieldWrapper>

          <div className="space-y-3">
            <label className="inline-flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-700 cursor-pointer hover:bg-slate-50">
              <Checkbox
                checked={Boolean(sameAsCurrent)}
                onCheckedChange={(checked) => handleSameAddressToggle(Boolean(checked))}
              />
              Permanent address same as current address
            </label>
            {!sameAsCurrent && (
              <FieldWrapper
                label="Permanent Address"
                htmlFor="permanentAddress"
                error={errors.permanentAddress?.message}
              >
                <Textarea
                  id="permanentAddress"
                  placeholder="Optional permanent residential address"
                  className="min-h-[88px]"
                  {...register('permanentAddress')}
                />
              </FieldWrapper>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <FieldWrapper label="City" htmlFor="city" required error={errors.city?.message}>
            <Input id="city" placeholder="Bengaluru" {...register('city')} />
          </FieldWrapper>
          <FieldWrapper label="State" htmlFor="state" required error={errors.state?.message}>
            <Input id="state" placeholder="Karnataka" {...register('state')} />
          </FieldWrapper>
          <FieldWrapper label="Country" htmlFor="country" required error={errors.country?.message}>
            <Input id="country" placeholder="India" {...register('country')} />
          </FieldWrapper>
          <FieldWrapper label="Pincode" htmlFor="pincode" required error={errors.pincode?.message}>
            <Input id="pincode" placeholder="560001" {...register('pincode')} />
          </FieldWrapper>
        </div>
      </div>

      {/* Professional Links */}
      <div className="rounded-2xl border border-slate-200/80 bg-slate-50/40 p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-[#10B981]">
            <Globe className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900">
              Developer &amp; Social Profiles
            </h3>
            <p className="text-xs text-slate-500">
              Share where we can review your code and professional background
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <FieldWrapper
            label="LinkedIn Profile URL"
            htmlFor="linkedinUrl"
            required
            error={errors.linkedinUrl?.message}
          >
            <Input
              id="linkedinUrl"
              type="url"
              placeholder="https://linkedin.com/in/username"
              {...register('linkedinUrl')}
            />
          </FieldWrapper>

          <FieldWrapper
            label="GitHub URL"
            htmlFor="githubUrl"
            required
            error={errors.githubUrl?.message}
          >
            <Input
              id="githubUrl"
              type="url"
              placeholder="https://github.com/username"
              {...register('githubUrl')}
            />
          </FieldWrapper>

          <FieldWrapper
            label="Portfolio URL"
            htmlFor="portfolioUrl"
            error={errors.portfolioUrl?.message}
            hint="HTTPS only (optional)"
          >
            <Input
              id="portfolioUrl"
              type="url"
              placeholder="https://yourdomain.dev"
              {...register('portfolioUrl')}
            />
          </FieldWrapper>
        </div>
      </div>

      {/* Drag & Drop Candidate Photo Upload */}
      <FieldWrapper
        label="Candidate Photograph"
        required
        error={photoError || errors.photoFile?.message?.toString()}
        hint="Drag & drop or browse • JPG, PNG, or WEBP • Maximum 5 MB"
      >
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setIsDraggingPhoto(true)
          }}
          onDragLeave={() => setIsDraggingPhoto(false)}
          onDrop={(e) => {
            e.preventDefault()
            setIsDraggingPhoto(false)
            const dropped = e.dataTransfer.files?.[0]
            if (dropped) void processPhotoFile(dropped)
          }}
          className={cn(
            'flex flex-col sm:flex-row items-start sm:items-center gap-5 rounded-2xl border-2 border-dashed p-5 transition-all',
            isDraggingPhoto
              ? 'border-[#3B82F6] bg-blue-50/70'
              : 'border-slate-200 bg-slate-50/50 hover:border-slate-300'
          )}
        >
          <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-white shadow-sm">
            {photoFile?.previewUrl ? (
              <img
                src={photoFile.previewUrl}
                alt="Profile photo preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <Camera className="h-8 w-8 text-slate-400" />
            )}
          </div>

          <div className="flex-1 space-y-2 w-full">
            <input
              ref={photoInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handlePhotoSelect}
            />
            {photoFile ? (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#10B981]">
                  <CheckCircle2 className="h-4 w-4" />
                  <span className="truncate">{photoFile.fileName}</span>
                </div>
                <p className="text-xs text-slate-500">
                  {photoFile.mimeType} • {formatBytes(photoFile.size)}
                </p>
                {photoProgress > 0 && <Progress value={photoProgress} className="h-1.5" />}
                <div className="flex flex-wrap gap-2 pt-1">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => photoInputRef.current?.click()}
                  >
                    Replace Photo
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="text-destructive hover:text-destructive"
                    onClick={() => {
                      setValue('photoFile', null, {
                        shouldValidate: false,
                        shouldDirty: true,
                      })
                      setPhotoProgress(0)
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-800">
                  Drag and drop your headshot here, or click to browse
                </p>
                <p className="text-xs text-slate-500">
                  Clear passport or profile photo (JPG, PNG, WEBP up to 5 MB)
                </p>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => photoInputRef.current?.click()}
                >
                  <UploadCloud className="h-4 w-4" />
                  Choose Photo
                </Button>
              </div>
            )}
          </div>
        </div>
      </FieldWrapper>
    </div>
  )
}
