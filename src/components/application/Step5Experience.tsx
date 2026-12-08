import { UseFormReturn, useFieldArray } from 'react-hook-form'
import { Briefcase, Building2, Plus, Trash2 } from 'lucide-react'
import { ApplicationFormValues } from '@/types/application'
import { FieldWrapper } from '@/components/application/FieldWrapper'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'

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

  return (
    <div className="space-y-8">
      {/* Internship Experience */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/70 bg-muted/20 p-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-blue-500/10 text-[#3B82F6] flex items-center justify-center">
              <Building2 className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-display text-sm font-semibold">Internship Experience</h3>
              <p className="text-xs text-muted-foreground">Do you have prior internship experience?</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <RadioGroup
              value={internshipsArray.fields.length ? 'yes' : 'no'}
              onValueChange={(value) => {
                if (value === 'yes' && !internshipsArray.fields.length) {
                  internshipsArray.append({ companyName: '', role: '', duration: '' })
                }
                if (value === 'no') {
                  internshipsArray.remove()
                }
              }}
              className="flex items-center gap-3"
            >
              <label className="flex items-center gap-2 text-sm">
                <RadioGroupItem value="yes" id="internship-yes" />
                <Label htmlFor="internship-yes">Yes</Label>
              </label>
              <label className="flex items-center gap-2 text-sm">
                <RadioGroupItem value="no" id="internship-no" />
                <Label htmlFor="internship-no">No</Label>
              </label>
            </RadioGroup>
            {internshipsArray.fields.length > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  internshipsArray.append({ companyName: '', role: '', duration: '' })
                }
              >
                <Plus className="h-4 w-4" />
                Add Internship
              </Button>
            )}
          </div>
        </div>

        {internshipsArray.fields.length > 0 && (
          <div className="space-y-3">
            {internshipsArray.fields.map((field, index) => (
              <div
                key={field.id}
                className="rounded-2xl border border-border/80 bg-card/70 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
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
          </div>
        )}
      </div>

      {/* Work Experience */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/70 bg-muted/20 p-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-emerald-500/10 text-[#10B981] flex items-center justify-center">
              <Briefcase className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-display text-sm font-semibold">Work Experience</h3>
              <p className="text-xs text-muted-foreground">Do you have prior work experience?</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <RadioGroup
              value={workArray.fields.length ? 'yes' : 'no'}
              onValueChange={(value) => {
                if (value === 'yes' && !workArray.fields.length) {
                  workArray.append({ companyName: '', designation: '', duration: '' })
                }
                if (value === 'no') {
                  workArray.remove()
                }
              }}
              className="flex items-center gap-3"
            >
              <label className="flex items-center gap-2 text-sm">
                <RadioGroupItem value="yes" id="work-yes" />
                <Label htmlFor="work-yes">Yes</Label>
              </label>
              <label className="flex items-center gap-2 text-sm">
                <RadioGroupItem value="no" id="work-no" />
                <Label htmlFor="work-no">No</Label>
              </label>
            </RadioGroup>
            {workArray.fields.length > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  workArray.append({ companyName: '', designation: '', duration: '' })
                }
              >
                <Plus className="h-4 w-4" />
                Add Work Experience
              </Button>
            )}
          </div>
        </div>

        {workArray.fields.length > 0 && (
          <div className="space-y-3">
            {workArray.fields.map((field, index) => (
              <div
                key={field.id}
                className="rounded-2xl border border-border/80 bg-card/70 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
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
          </div>
        )}
      </div>
    </div>
  )
}
