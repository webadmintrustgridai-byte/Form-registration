import { UseFormReturn } from 'react-hook-form'
import { Sparkles, UserCheck } from 'lucide-react'
import { ApplicationFormValues } from '@/types/application'
import { FieldWrapper } from '@/components/application/FieldWrapper'
import { Input } from '@/components/ui/input'

interface FormZeroProps {
  form: UseFormReturn<ApplicationFormValues>
}

export function FormZero({ form }: FormZeroProps) {
  const {
    register,
    formState: { errors },
  } = form

  return (
    <div className="mx-auto max-w-xl space-y-7">
      <div className="space-y-3 text-center sm:text-left">
        <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-gradient-to-r from-blue-50 via-cyan-50 to-emerald-50 px-3 py-1 text-xs font-semibold text-[#2563EB]">
          <Sparkles className="h-3.5 w-3.5" />
          Profile Onboarding • Step 1 of 2
        </div>
        <div
          role="progressbar"
          aria-label="Profile onboarding progress"
          aria-valuemin={0}
          aria-valuemax={2}
          aria-valuenow={1}
          className="flex gap-1.5"
        >
          <span className="h-1.5 flex-1 rounded-full bg-gradient-to-r from-blue-600 via-cyan-500 to-emerald-400" />
          <span className="h-1.5 flex-1 rounded-full bg-slate-200 dark:bg-slate-700" />
        </div>
        <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
          Let&apos;s Get Started
        </h2>
        <p className="text-sm sm:text-base text-slate-600 dark:text-muted-foreground leading-relaxed">
          Complete your profile for the TRUSTGRID.AI SDE/FDE Skill Acceleration Internship 2028.
        </p>
      </div>

      <div className="relative space-y-5 overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50/50 p-5 pt-6 dark:bg-card sm:p-6 sm:pt-7">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-blue-600 via-cyan-400 to-emerald-400"
        />
        <FieldWrapper
          label="Full Name"
          htmlFor="fullName"
          required
          error={errors.fullName?.message}
          hint="Use your legal name as shown on academic records"
        >
          <Input
            id="fullName"
            autoComplete="name"
            placeholder="e.g. Aarav Sharma"
            className="h-12 text-base"
            {...register('fullName')}
          />
        </FieldWrapper>

        <FieldWrapper
          label="Email Address"
          htmlFor="email"
          required
          error={errors.email?.message}
          hint="We will send assessment updates & confirmation to this email"
        >
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="name@university.edu"
            className="h-12 text-base"
            {...register('email')}
          />
        </FieldWrapper>

        <FieldWrapper
          label="Mobile Number"
          htmlFor="mobileNumber"
          required
          error={errors.mobileNumber?.message}
          hint="10 to 15 digits (used as your primary contact number)"
        >
          <Input
            id="mobileNumber"
            type="tel"
            autoComplete="tel"
            placeholder="9876543210"
            className="h-12 text-base"
            {...register('mobileNumber')}
          />
        </FieldWrapper>
      </div>

      <div className="flex items-center gap-2.5 text-xs text-slate-500">
        <UserCheck className="h-4 w-4 text-[#10B981] shrink-0" />
        <span>
          Your profile draft is saved automatically—jump freely across any section anytime.
        </span>
      </div>
    </div>
  )
}
