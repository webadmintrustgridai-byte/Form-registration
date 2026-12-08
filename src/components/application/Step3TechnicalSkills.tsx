import { UseFormReturn } from 'react-hook-form'
import { Check } from 'lucide-react'
import { ApplicationFormValues } from '@/types/application'
import {
  AI_ML_SKILLS,
  BACKEND_SKILLS,
  CLOUD_SKILLS,
  DATABASE_SKILLS,
  DEVOPS_SKILLS,
  FRONTEND_SKILLS,
  PROGRAMMING_LANGUAGES,
} from '@/lib/constants'
import { cn } from '@/lib/utils'
import { FieldWrapper } from '@/components/application/FieldWrapper'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'

interface StepProps {
  form: UseFormReturn<ApplicationFormValues>
}

type SkillFieldKey =
  | 'programmingLanguages'
  | 'frontendSkills'
  | 'backendSkills'
  | 'databaseSkills'
  | 'cloudSkills'
  | 'devopsSkills'
  | 'aiMlSkills'

export function Step3TechnicalSkills({ form }: StepProps) {
  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = form

  const programmingLanguages = watch('programmingLanguages') || []
  const frontendSkills = watch('frontendSkills') || []
  const backendSkills = watch('backendSkills') || []
  const databaseSkills = watch('databaseSkills') || []
  const cloudSkills = watch('cloudSkills') || []
  const devopsSkills = watch('devopsSkills') || []
  const aiMlSkills = watch('aiMlSkills') || []

  const totalSkills =
    programmingLanguages.length +
    frontendSkills.length +
    backendSkills.length +
    databaseSkills.length +
    cloudSkills.length +
    devopsSkills.length +
    aiMlSkills.length

  const toggleArrayValue = (field: SkillFieldKey, item: string) => {
    const current = watch(field) || []
    const next = current.includes(item)
      ? current.filter((v) => v !== item)
      : [...current, item]
    setValue(field, next, { shouldValidate: true, shouldDirty: true })
  }

  const checkboxGroups: {
    key: SkillFieldKey
    title: string
    items: readonly string[]
    selected: string[]
  }[] = [
    { key: 'frontendSkills', title: 'Frontend Skills', items: FRONTEND_SKILLS, selected: frontendSkills },
    { key: 'backendSkills', title: 'Backend Skills', items: BACKEND_SKILLS, selected: backendSkills },
    { key: 'databaseSkills', title: 'Database Skills', items: DATABASE_SKILLS, selected: databaseSkills },
    { key: 'cloudSkills', title: 'Cloud Skills', items: CLOUD_SKILLS, selected: cloudSkills },
    { key: 'devopsSkills', title: 'DevOps Skills', items: DEVOPS_SKILLS, selected: devopsSkills },
    { key: 'aiMlSkills', title: 'AI/ML Skills', items: AI_ML_SKILLS, selected: aiMlSkills },
  ]

  return (
    <div className="space-y-6">
      {/* Live Skill Validation Counters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/80 bg-muted/30 p-4">
        <div className="space-y-0.5">
          <p className="text-sm font-semibold text-foreground">Skill Requirements Check</p>
          <p className="text-xs text-muted-foreground">
            Minimum 3 programming languages and at least 5 total skills required.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant={programmingLanguages.length >= 3 ? 'emerald' : 'secondary'}>
            Languages: {programmingLanguages.length} / 3+
          </Badge>
          <Badge variant={totalSkills >= 5 ? 'emerald' : 'secondary'}>
            Total Skills: {totalSkills} / 5+
          </Badge>
        </div>
      </div>

      {/* Programming Languages Multi-Select */}
      <FieldWrapper
        label="Programming Languages (Select at least 3)"
        required
        error={errors.programmingLanguages?.message}
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 pt-1">
          {PROGRAMMING_LANGUAGES.map((lang) => {
            const active = programmingLanguages.includes(lang)
            return (
              <button
                key={lang}
                type="button"
                onClick={() => toggleArrayValue('programmingLanguages', lang)}
                className={cn(
                  'flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-all',
                  active
                    ? 'border-[#3B82F6] bg-[#3B82F6]/15 text-foreground shadow-sm'
                    : 'border-border bg-background/60 text-muted-foreground hover:border-border/90 hover:text-foreground'
                )}
              >
                <span>{lang}</span>
                {active && <Check className="h-4 w-4 text-[#3B82F6]" />}
              </button>
            )
          })}
        </div>
      </FieldWrapper>

      {/* Domain Skill Checkboxes */}
      <div className="grid gap-4 md:grid-cols-2">
        {checkboxGroups.map((group) => (
          <div
            key={group.key}
            className="rounded-2xl border border-border/70 bg-muted/15 p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h4 className="font-display text-sm font-semibold">{group.title}</h4>
              <span className="text-xs text-muted-foreground">
                {group.selected.length} selected
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {group.items.map((item) => {
                const checked = group.selected.includes(item)
                return (
                  <label
                    key={item}
                    className="flex items-center gap-2.5 text-xs sm:text-sm cursor-pointer text-foreground/90 hover:text-foreground"
                  >
                    <Checkbox
                      checked={checked}
                      onCheckedChange={() => toggleArrayValue(group.key, item)}
                    />
                    <span className="leading-tight">{item}</span>
                  </label>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Frameworks, Open Source, Certifications */}
      <div className="grid gap-4 sm:grid-cols-3">
        <FieldWrapper label="Frameworks Known" error={errors.frameworksKnown?.message}>
          <Textarea
            placeholder="e.g. Next.js, LangGraph, FastAPI, NestJS"
            className="min-h-[84px]"
            {...register('frameworksKnown')}
          />
        </FieldWrapper>

        <FieldWrapper
          label="Open Source Contributions"
          error={errors.openSourceContributions?.message}
        >
          <Textarea
            placeholder="PR links, maintained packages, hackathons..."
            className="min-h-[84px]"
            {...register('openSourceContributions')}
          />
        </FieldWrapper>

        <FieldWrapper label="Certifications" error={errors.certifications?.message}>
          <Textarea
            placeholder="AWS SAA, GCP ACE, CKA, DeepLearning.AI..."
            className="min-h-[84px]"
            {...register('certifications')}
          />
        </FieldWrapper>
      </div>

      {/* Coding Profiles */}
      <div className="rounded-2xl border border-border/70 bg-muted/15 p-5 space-y-4">
        <h4 className="font-display text-sm font-semibold">Coding Profiles (Optional)</h4>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <FieldWrapper label="LeetCode URL" error={errors.leetcodeUrl?.message}>
            <Input
              type="url"
              placeholder="https://leetcode.com/u/handle"
              {...register('leetcodeUrl')}
            />
          </FieldWrapper>
          <FieldWrapper label="HackerRank URL" error={errors.hackerrankUrl?.message}>
            <Input
              type="url"
              placeholder="https://hackerrank.com/profile/handle"
              {...register('hackerrankUrl')}
            />
          </FieldWrapper>
          <FieldWrapper label="CodeChef URL" error={errors.codechefUrl?.message}>
            <Input
              type="url"
              placeholder="https://codechef.com/users/handle"
              {...register('codechefUrl')}
            />
          </FieldWrapper>
          <FieldWrapper label="Codeforces URL" error={errors.codeforcesUrl?.message}>
            <Input
              type="url"
              placeholder="https://codeforces.com/profile/handle"
              {...register('codeforcesUrl')}
            />
          </FieldWrapper>
        </div>
      </div>
    </div>
  )
}
