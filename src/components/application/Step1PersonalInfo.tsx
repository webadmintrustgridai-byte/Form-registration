import React, { useRef, useState } from 'react'
import { UseFormReturn } from 'react-hook-form'
import { Camera, CheckCircle2, Trash2, UploadCloud } from 'lucide-react'
import { ApplicationFormValues } from '@/types/application'
import { GENDER_OPTIONS } from '@/lib/constants'
import { fileToBase64, fileToDataUrl, formatBytes } from '@/lib/utils'
import { FieldWrapper } from '@/components/application/FieldWrapper'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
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
    watch,
    formState: { errors },
  } = form
  const { toast } = useToast()
  const photoInputRef = useRef<HTMLInputElement>(null)
  const [photoError, setPhotoError] = useState<string | null>(null)

  const photoFile = watch('photoFile')
  const gender = watch('gender')
  const sameAsCurrent = watch('sameAsCurrentAddress')
  const currentAddress = watch('currentAddress')

  const handleSameAddressToggle = (checked: boolean) => {
    setValue('sameAsCurrentAddress', checked, { shouldDirty: true })
    if (checked) {
      setValue('permanentAddress', currentAddress || '', { shouldDirty: true })
    }
  }

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setPhotoError(null)

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      const msg = 'Invalid photo format. Please upload JPG, PNG, or WEBP.'
      setPhotoError(msg)
      toast({ type: 'error', title: 'Invalid File Type', description: msg })
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      const msg = 'Photo exceeds 5 MB limit.'
      setPhotoError(msg)
      toast({ type: 'error', title: 'File Too Large', description: msg })
      return
    }

    const [base64, previewUrl] = await Promise.all([
      fileToBase64(file),
      fileToDataUrl(file),
    ])

    setValue(
      'photoFile',
      {
        fileName: file.name,
        mimeType: file.type,
        size: file.size,
        base64,
        previewUrl,
      },
      { shouldValidate: true, shouldDirty: true }
    )
    toast({
      type: 'success',
      title: 'Photo Uploaded',
      description: `${file.name} (${formatBytes(file.size)}) ready.`,
    })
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

      <div className="grid gap-5 sm:grid-cols-2">
        <FieldWrapper
          label="Full Name"
          htmlFor="fullName"
          required
          error={errors.fullName?.message}
          hint="3–80 characters, alphabets only"
        >
          <Input
            id="fullName"
            placeholder="e.g. Aarav Sharma"
            {...register('fullName')}
          />
        </FieldWrapper>

        <FieldWrapper label="Gender" required error={errors.gender?.message}>
          <Select
            value={gender}
            onValueChange={(val) =>
              setValue('gender', val as ApplicationFormValues['gender'], {
                shouldValidate: true,
                shouldDirty: true,
              })
            }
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
          label="Email Address"
          htmlFor="email"
          required
          error={errors.email?.message}
          hint="Must be unique across submissions"
        >
          <Input
            id="email"
            type="email"
            placeholder="name@university.edu"
            {...register('email')}
          />
        </FieldWrapper>

        <FieldWrapper
          label="Mobile Number"
          htmlFor="mobileNumber"
          required
          error={errors.mobileNumber?.message}
          hint="10–15 digits, unique"
        >
          <Input
            id="mobileNumber"
            type="tel"
            placeholder="9876543210"
            {...register('mobileNumber')}
          />
        </FieldWrapper>

        <FieldWrapper
          label="Alternate Mobile Number"
          htmlFor="alternateMobileNumber"
          error={errors.alternateMobileNumber?.message}
        >
          <Input
            id="alternateMobileNumber"
            type="tel"
            placeholder="Optional backup phone"
            {...register('alternateMobileNumber')}
          />
        </FieldWrapper>
      </div>

      {/* Address Section */}
      <div className="space-y-4 rounded-2xl border border-border/70 bg-muted/20 p-4 sm:p-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <FieldWrapper
            label="Current Address"
            htmlFor="currentAddress"
            required
            error={errors.currentAddress?.message}
          >
            <Textarea
              id="currentAddress"
              placeholder="House/Hostel No, Street, Locality"
              className="min-h-[80px]"
              {...register('currentAddress', {
                onChange: (e) => {
                  if (sameAsCurrent) {
                    setValue('permanentAddress', e.target.value, { shouldDirty: true })
                  }
                },
              })}
            />
          </FieldWrapper>

          <div className="space-y-2">
            <FieldWrapper
              label="Permanent Address"
              htmlFor="permanentAddress"
              error={errors.permanentAddress?.message}
            >
              <Textarea
                id="permanentAddress"
                placeholder="Optional permanent residential address"
                className="min-h-[80px]"
                disabled={Boolean(sameAsCurrent)}
                {...register('permanentAddress')}
              />
            </FieldWrapper>
            <label className="inline-flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
              <Checkbox
                checked={Boolean(sameAsCurrent)}
                onCheckedChange={(checked) => handleSameAddressToggle(Boolean(checked))}
              />
              Same as Current Address
            </label>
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

      {/* Candidate Photo Upload with Preview */}
      <FieldWrapper
        label="Candidate Photo Upload"
        required
        error={photoError || errors.photoFile?.message?.toString()}
        hint="JPG, PNG, or WEBP • Maximum 5 MB"
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 rounded-2xl border border-dashed border-border bg-muted/20 p-5">
          <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border bg-background shadow-sm">
            {photoFile?.previewUrl ? (
              <img
                src={photoFile.previewUrl}
                alt="Candidate Preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <Camera className="h-8 w-8 text-muted-foreground/60" />
            )}
          </div>

          <div className="flex-1 space-y-2">
            <input
              ref={photoInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handlePhotoSelect}
            />
            {photoFile ? (
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#10B981]">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{photoFile.fileName}</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {photoFile.mimeType} • {formatBytes(photoFile.size)}
                </p>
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
                    onClick={() =>
                      setValue('photoFile', null, {
                        shouldValidate: true,
                        shouldDirty: true,
                      })
                    }
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-sm font-medium text-foreground">
                  Upload a recent clear passport/headshot photograph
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
