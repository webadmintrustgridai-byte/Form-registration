import { UseFormReturn } from 'react-hook-form'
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
    <div className="mx-auto max-w-xl space-y-6">
      <div className="space-y-2">
        <h2 className="font-display text-2xl font-bold text-foreground">
          Let&apos;s Get Started
        </h2>
        <p className="text-sm text-muted-foreground">
          Start with your contact details. Your progress will be saved as a draft application.
        </p>
      </div>

      <div className="space-y-5">
        <FieldWrapper
          label="Full Name"
          htmlFor="fullName"
          required
          error={errors.fullName?.message}
          hint="3–80 characters, alphabets only"
        >
          <Input
            id="fullName"
            autoComplete="name"
            placeholder="e.g. Aarav Sharma"
            {...register('fullName')}
          />
        </FieldWrapper>

        <FieldWrapper
          label="Email Address"
          htmlFor="email"
          required
          error={errors.email?.message}
          hint="Use an email address you check regularly"
        >
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="name@university.edu"
            {...register('email')}
          />
        </FieldWrapper>

        <FieldWrapper
          label="Mobile Number"
          htmlFor="mobileNumber"
          required
          error={errors.mobileNumber?.message}
          hint="10–15 digits"
        >
          <Input
            id="mobileNumber"
            type="tel"
            autoComplete="tel"
            placeholder="9876543210"
            {...register('mobileNumber')}
          />
        </FieldWrapper>
      </div>
    </div>
  )
}
