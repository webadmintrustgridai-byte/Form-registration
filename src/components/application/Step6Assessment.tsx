import { UseFormReturn } from 'react-hook-form'
import { ApplicationFormValues } from '@/types/application'
import {
  PREFERRED_DOMAINS,
  PROBLEM_SOLVING_RATINGS,
  WORK_MODES,
} from '@/lib/constants'
import { cn } from '@/lib/utils'
import { FieldWrapper } from '@/components/application/FieldWrapper'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface StepProps {
  form: UseFormReturn<ApplicationFormValues>
}

export function Step6Assessment({ form }: StepProps) {
  const {
    register,
    watch,
    setValue,
    clearErrors,
    formState: { errors },
  } = form

  const rating = watch('problemSolvingRating')
  const domain = watch('preferredDomain')
  const workMode = watch('preferredWorkMode')

  return (
    <div className="space-y-6">
      {/* Problem Solving Rating */}
      <FieldWrapper
        label="Problem Solving Rating"
        required
        error={errors.problemSolvingRating?.message}
        hint="Self-assess your algorithmic, data structures & debugging proficiency"
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          {PROBLEM_SOLVING_RATINGS.map((level) => {
            const active = rating === level
            return (
              <button
                key={level}
                type="button"
                onClick={() => {
                  clearErrors('problemSolvingRating')
                  setValue('problemSolvingRating', level, {
                    shouldValidate: false,
                    shouldDirty: true,
                  })
                }}
                className={cn(
                  'rounded-xl border p-4 text-left transition-all',
                  active
                    ? 'border-[#3B82F6] bg-[#3B82F6]/15 shadow-sm ring-1 ring-[#3B82F6]/40'
                    : 'border-border bg-background/60 hover:bg-muted/40'
                )}
              >
                <p className="font-display text-sm font-bold text-foreground">{level}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {level === 'Beginner' && 'Core syntax & basic logic'}
                  {level === 'Intermediate' && 'DSA & clean API builds'}
                  {level === 'Advanced' && 'System design & scale'}
                  {level === 'Expert' && 'Competitive / distributed'}
                </p>
              </button>
            )
          })}
        </div>
      </FieldWrapper>

      <div className="grid gap-5 sm:grid-cols-2">
        {/* Preferred Domain */}
        <FieldWrapper
          label="Preferred Domain"
          required
          error={errors.preferredDomain?.message}
        >
          <Select
            value={domain}
            onValueChange={(val) => {
              clearErrors('preferredDomain')
              setValue(
                'preferredDomain',
                val as ApplicationFormValues['preferredDomain'],
                { shouldValidate: false, shouldDirty: true }
              )
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select engineering domain" />
            </SelectTrigger>
            <SelectContent>
              {PREFERRED_DOMAINS.map((d) => (
                <SelectItem key={d} value={d}>
                  {d}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FieldWrapper>

        {/* Available Joining Date */}
        <FieldWrapper
          label="Available Joining Date"
          htmlFor="availableJoiningDate"
          required
          error={errors.availableJoiningDate?.message}
        >
          <Input
            id="availableJoiningDate"
            type="date"
            {...register('availableJoiningDate')}
          />
        </FieldWrapper>
      </div>

      {/* Preferred Work Mode */}
      <FieldWrapper
        label="Preferred Work Mode"
        required
        error={errors.preferredWorkMode?.message}
      >
        <div className="grid grid-cols-3 gap-3 pt-1">
          {WORK_MODES.map((mode) => {
            const active = workMode === mode
            return (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  clearErrors('preferredWorkMode')
                  setValue('preferredWorkMode', mode, {
                    shouldValidate: false,
                    shouldDirty: true,
                  })
                }}
                className={cn(
                  'rounded-xl border px-4 py-3.5 text-center font-display text-sm font-semibold transition-all',
                  active
                    ? 'border-[#10B981] bg-[#10B981]/15 text-foreground shadow-sm'
                    : 'border-border bg-background/60 text-muted-foreground hover:text-foreground'
                )}
              >
                {mode}
              </button>
            )
          })}
        </div>
      </FieldWrapper>
    </div>
  )
}
