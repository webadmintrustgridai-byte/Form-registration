import { AnimatePresence, motion } from 'framer-motion'
import { UseFormReturn, useFieldArray } from 'react-hook-form'
import { Briefcase, Building2, Plus, Trash2 } from 'lucide-react'
import { ApplicationFormValues } from '@/types/application'
import { FieldWrapper } from '@/components/application/FieldWrapper'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface StepProps {
  form: UseFormReturn<ApplicationFormValues>
}

export function Step5Experience({ form }: StepProps) {
  const {
    control,
    register,
    formState: { errors },
  } = form

  const internshipsArray = useFieldArray({
    control,
    name: 'internships',
  })

  const workArray = useFieldArray({
    control,
    name: 'workExperiences',
  })

  const hasInternships = internshipsArray.fields.length > 0
  const hasWork = workArray.fields.length > 0

  return (
    <div className="space-y-8">
      {/* Internship Experience */}
      <div className="space-y-4">
        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center">
                <Building2 className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-display text-sm sm:text-base font-bold text-slate-900">
                  Do you have Internship Experience?
                </h3>
                <p className="text-xs text-slate-500">
                  Select Yes to add prior engineering or research internships.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {(['yes', 'no'] as const).map((opt) => {
                const active = opt === 'yes' ? hasInternships : !hasInternships
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      if (opt === 'yes' && !hasInternships) {
                        internshipsArray.append({ companyName: '', role: '', duration: '' })
                      }
                      if (opt === 'no') {
                        internshipsArray.remove()
                      }
                    }}
                    className={cn(
                      'inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition-all',
                      active
                        ? 'border-[#3B82F6] bg-blue-50 text-[#2563EB]'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    )}
                  >
                    <span
                      className={cn(
                        'h-3 w-3 rounded-full border',
                        active ? 'border-[#3B82F6] bg-[#3B82F6]' : 'border-slate-400'
                      )}
                    />
                    {opt === 'yes' ? 'Yes' : 'No'}
                  </button>
                )
              })}
            </div>
          </div>

          <AnimatePresence>
            {hasInternships && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-3 overflow-hidden pt-2"
              >
                {internshipsArray.fields.map((field, index) => (
                  <div
                    key={field.id}
                    className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Internship #{index + 1}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-8 text-destructive hover:text-destructive"
                        onClick={() => internshipsArray.remove(index)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </Button>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-3">
                      <FieldWrapper
                        label="Company Name"
                        required
                        error={errors.internships?.[index]?.companyName?.message}
                      >
                        <Input
                          placeholder="e.g. Acme Cloud Corp"
                          {...register(`internships.${index}.companyName`)}
                        />
                      </FieldWrapper>
                      <FieldWrapper
                        label="Role"
                        required
                        error={errors.internships?.[index]?.role?.message}
                      >
                        <Input
                          placeholder="e.g. Software Engineering Intern"
                          {...register(`internships.${index}.role`)}
                        />
                      </FieldWrapper>
                      <FieldWrapper
                        label="Duration"
                        required
                        error={errors.internships?.[index]?.duration?.message}
                      >
                        <Input
                          placeholder="e.g. May 2025 – Jul 2025 (3 mos)"
                          {...register(`internships.${index}.duration`)}
                        />
                      </FieldWrapper>
                    </div>
                  </div>
                ))}

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    internshipsArray.append({ companyName: '', role: '', duration: '' })
                  }
                >
                  <Plus className="h-4 w-4" />
                  Add Another Internship
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Work Experience */}
      <div className="space-y-4">
        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-emerald-50 text-[#10B981] flex items-center justify-center">
                <Briefcase className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-display text-sm sm:text-base font-bold text-slate-900">
                  Do you have Work Experience?
                </h3>
                <p className="text-xs text-slate-500">
                  Select Yes to add full-time, part-time, or freelance experience.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {(['yes', 'no'] as const).map((opt) => {
                const active = opt === 'yes' ? hasWork : !hasWork
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      if (opt === 'yes' && !hasWork) {
                        workArray.append({ companyName: '', designation: '', duration: '' })
                      }
                      if (opt === 'no') {
                        workArray.remove()
                      }
                    }}
                    className={cn(
                      'inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition-all',
                      active
                        ? 'border-[#10B981] bg-emerald-50 text-[#059669]'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    )}
                  >
                    <span
                      className={cn(
                        'h-3 w-3 rounded-full border',
                        active ? 'border-[#10B981] bg-[#10B981]' : 'border-slate-400'
                      )}
                    />
                    {opt === 'yes' ? 'Yes' : 'No'}
                  </button>
                )
              })}
            </div>
          </div>

          <AnimatePresence>
            {hasWork && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-3 overflow-hidden pt-2"
              >
                {workArray.fields.map((field, index) => (
                  <div
                    key={field.id}
                    className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Work Experience #{index + 1}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-8 text-destructive hover:text-destructive"
                        onClick={() => workArray.remove(index)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </Button>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-3">
                      <FieldWrapper
                        label="Company Name"
                        required
                        error={errors.workExperiences?.[index]?.companyName?.message}
                      >
                        <Input
                          placeholder="e.g. HyperScale Labs"
                          {...register(`workExperiences.${index}.companyName`)}
                        />
                      </FieldWrapper>
                      <FieldWrapper
                        label="Designation"
                        required
                        error={errors.workExperiences?.[index]?.designation?.message}
                      >
                        <Input
                          placeholder="e.g. Junior Platform Developer"
                          {...register(`workExperiences.${index}.designation`)}
                        />
                      </FieldWrapper>
                      <FieldWrapper
                        label="Duration"
                        required
                        error={errors.workExperiences?.[index]?.duration?.message}
                      >
                        <Input
                          placeholder="e.g. 6 months"
                          {...register(`workExperiences.${index}.duration`)}
                        />
                      </FieldWrapper>
                    </div>
                  </div>
                ))}

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    workArray.append({ companyName: '', designation: '', duration: '' })
                  }
                >
                  <Plus className="h-4 w-4" />
                  Add Another Work Experience
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
