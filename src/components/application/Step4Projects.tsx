import { UseFormReturn, useFieldArray } from 'react-hook-form'
import { FolderGit2, Plus, Trash2 } from 'lucide-react'
import { ApplicationFormValues } from '@/types/application'
import { FieldWrapper } from '@/components/application/FieldWrapper'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface StepProps {
  form: UseFormReturn<ApplicationFormValues>
}

export function Step4Projects({ form }: StepProps) {
  const {
    control,
    register,
    watch,
    clearErrors,
    formState: { errors },
  } = form

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'projects',
  })

  const projects = watch('projects')

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/70 bg-muted/20 p-4">
        <div className="space-y-0.5">
          <p className="text-sm font-semibold text-foreground">Engineering Projects Portfolio</p>
          <p className="text-xs text-muted-foreground">
            Add one project to get started. Each description must be at least 100 characters.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            clearErrors('projects')
            append({
              title: '',
              techStack: '',
              duration: '',
              role: '',
              githubUrl: '',
              liveUrl: '',
              description: '',
            })
          }}
        >
          <Plus className="h-4 w-4" />
          {fields.length === 0 ? 'Add Project' : 'Add Another Project'}
        </Button>
      </div>

      {fields.length === 0 && (
        <div className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          No project details yet. Add a project when you&apos;re ready.
        </div>
      )}

      {errors.projects?.root?.message && (
        <p className="text-sm font-medium text-destructive">{errors.projects.root.message}</p>
      )}

      <div className="space-y-5">
        {fields.map((field, index) => {
          const projectErr = errors.projects?.[index]
          const descLen = projects?.[index]?.description?.trim().length || 0

          return (
            <div
              key={field.id}
              className="rounded-2xl border border-border/80 bg-card/70 p-5 space-y-4 shadow-sm"
            >
              <div className="flex items-center justify-between border-b border-border/60 pb-3">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-lg bg-blue-500/10 text-[#3B82F6] flex items-center justify-center">
                    <FolderGit2 className="h-4 w-4" />
                  </div>
                  <h4 className="font-display text-sm font-bold">
                    Project #{index + 1}
                  </h4>
                  <Badge variant={descLen >= 100 ? 'emerald' : 'secondary'}>
                    {descLen}/100+ chars
                  </Badge>
                </div>
                {fields.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                    onClick={() => remove(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                    Remove
                  </Button>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <FieldWrapper
                  label="Project Title"
                  required
                  error={projectErr?.title?.message}
                >
                  <Input
                    placeholder="e.g. Autonomous RAG Evaluation Engine"
                    {...register(`projects.${index}.title`)}
                  />
                </FieldWrapper>

                <FieldWrapper
                  label="Technology Stack"
                  required
                  error={projectErr?.techStack?.message}
                >
                  <Input
                    placeholder="e.g. React, TypeScript, FastAPI, PostgreSQL"
                    {...register(`projects.${index}.techStack`)}
                  />
                </FieldWrapper>

                <FieldWrapper
                  label="Duration"
                  required
                  error={projectErr?.duration?.message}
                >
                  <Input
                    placeholder="e.g. 3 months (Jan 2026 – Mar 2026)"
                    {...register(`projects.${index}.duration`)}
                  />
                </FieldWrapper>

                <FieldWrapper
                  label="Your Role"
                  required
                  error={projectErr?.role?.message}
                >
                  <Input
                    placeholder="e.g. Backend Architect / Sole Developer"
                    {...register(`projects.${index}.role`)}
                  />
                </FieldWrapper>

                <FieldWrapper
                  label="GitHub URL"
                  error={projectErr?.githubUrl?.message}
                >
                  <Input
                    type="url"
                    placeholder="https://github.com/user/repo"
                    {...register(`projects.${index}.githubUrl`)}
                  />
                </FieldWrapper>

                <FieldWrapper
                  label="Live Demo URL"
                  error={projectErr?.liveUrl?.message}
                >
                  <Input
                    type="url"
                    placeholder="https://demo.yourdomain.dev"
                    {...register(`projects.${index}.liveUrl`)}
                  />
                </FieldWrapper>
              </div>

              <FieldWrapper
                label="Project Description"
                required
                error={projectErr?.description?.message}
                hint="Describe problem solved, architecture, scale/performance metrics, and your engineering decisions (min 100 chars)."
              >
                <Textarea
                  className="min-h-[110px]"
                  placeholder="Detail the system architecture, key technical challenges solved, and measurable impact..."
                  {...register(`projects.${index}.description`)}
                />
              </FieldWrapper>
            </div>
          )
        })}
      </div>
    </div>
  )
}
