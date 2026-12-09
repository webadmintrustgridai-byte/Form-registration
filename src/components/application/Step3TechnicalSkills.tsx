import { useState } from 'react'
import { UseFormReturn } from 'react-hook-form'
import { Check, ChevronDown, Plus, Search, X } from 'lucide-react'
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
import { Button } from '@/components/ui/button'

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
    clearErrors,
    formState: { errors },
  } = form

  const programmingLanguages = watch('programmingLanguages') || []
  const frontendSkills = watch('frontendSkills') || []
  const backendSkills = watch('backendSkills') || []
  const databaseSkills = watch('databaseSkills') || []
  const cloudSkills = watch('cloudSkills') || []
  const devopsSkills = watch('devopsSkills') || []
  const aiMlSkills = watch('aiMlSkills') || []
  const customSkills = watch('customSkills') || []
  const [skillInput, setSkillInput] = useState('')
  const [skillFilter, setSkillFilter] = useState('')

  const totalSkills =
    programmingLanguages.length +
    frontendSkills.length +
    backendSkills.length +
    databaseSkills.length +
    cloudSkills.length +
    devopsSkills.length +
    aiMlSkills.length +
    customSkills.length

  const handleAddCustomSkill = () => {
    const trimmed = skillInput.trim()
    if (!trimmed) return
    const entries = trimmed
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && !customSkills.includes(s))
    if (entries.length > 0) {
      clearErrors('customSkills')
      setValue('customSkills', [...customSkills, ...entries], {
        shouldValidate: false,
        shouldDirty: true,
      })
    }
    setSkillInput('')
  }

  const handleRemoveCustomSkill = (skill: string) => {
    setValue(
      'customSkills',
      customSkills.filter((s) => s !== skill),
      { shouldValidate: false, shouldDirty: true }
    )
  }

  const toggleArrayValue = (field: SkillFieldKey, item: string) => {
    clearErrors(field)
    const current = watch(field) || []
    const next = current.includes(item)
      ? current.filter((v) => v !== item)
      : [...current, item]
    setValue(field, next, { shouldValidate: false, shouldDirty: true })
  }

  const checkboxGroups: {
    key: SkillFieldKey
    title: string
    items: readonly string[]
    selected: string[]
  }[] = [
    { key: 'frontendSkills', title: 'Frontend Engineering', items: FRONTEND_SKILLS, selected: frontendSkills },
    { key: 'backendSkills', title: 'Backend & APIs', items: BACKEND_SKILLS, selected: backendSkills },
    { key: 'databaseSkills', title: 'Databases & Vector Stores', items: DATABASE_SKILLS, selected: databaseSkills },
    { key: 'cloudSkills', title: 'Cloud Platforms', items: CLOUD_SKILLS, selected: cloudSkills },
    { key: 'devopsSkills', title: 'DevOps & Reliability', items: DEVOPS_SKILLS, selected: devopsSkills },
    { key: 'aiMlSkills', title: 'AI / ML & LLMs', items: AI_ML_SKILLS, selected: aiMlSkills },
  ]

  const filterTerm = skillFilter.trim().toLowerCase()

  return (
    <div className="space-y-6">
      {/* Live Skill Counters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
        <div className="space-y-0.5">
          <p className="text-sm font-semibold text-slate-900">Your Technical Toolkit</p>
          <p className="text-xs text-slate-500">
            Select at least 3 programming languages and 5 skills total.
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

      {/* Programming Languages Pill Select */}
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
                  'flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-medium transition-all',
                  active
                    ? 'border-[#3B82F6] bg-blue-50 text-[#2563EB] shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                )}
              >
                <span>{lang}</span>
                {active && <Check className="h-4 w-4 text-[#3B82F6]" />}
              </button>
            )
          })}
        </div>
      </FieldWrapper>

      {/* Searchable Skill Categories */}
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            value={skillFilter}
            onChange={(e) => setSkillFilter(e.target.value)}
            placeholder="Quick-filter skills (e.g. React, Docker, PyTorch, GCP)..."
            className="pl-10"
          />
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {checkboxGroups.map((group) => {
            const visibleItems = filterTerm
              ? group.items.filter((i) => i.toLowerCase().includes(filterTerm))
              : group.items

            if (filterTerm && visibleItems.length === 0) return null

            return (
              <details
                key={group.key}
                open={Boolean(filterTerm) || group.selected.length > 0}
                className="group rounded-2xl border border-slate-200/80 bg-slate-50/40 overflow-hidden"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3.5 hover:bg-slate-100/60 transition-colors">
                  <span className="font-display text-sm font-semibold text-slate-900">
                    {group.title}
                  </span>
                  <div className="flex items-center gap-2">
                    <Badge variant={group.selected.length > 0 ? 'emerald' : 'outline'}>
                      {group.selected.length} selected
                    </Badge>
                    <ChevronDown className="h-4 w-4 text-slate-400 transition-transform group-open:rotate-180" />
                  </div>
                </summary>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 border-t border-slate-200/70 bg-white p-4">
                  {visibleItems.map((item) => {
                    const checked = group.selected.includes(item)
                    return (
                      <label
                        key={item}
                        className="flex items-center gap-2.5 text-xs sm:text-sm cursor-pointer text-slate-700 hover:text-slate-950"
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
              </details>
            )
          })}
        </div>
      </div>

      {/* Type Custom Skills */}
      <div className="rounded-2xl border border-slate-200/80 bg-slate-50/40 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-display text-sm font-semibold text-slate-900">
              Add Custom Skills (Optional)
            </h4>
            <p className="text-xs text-slate-500">
              Type any additional libraries or tools not listed above (press Enter or separate with commas).
            </p>
          </div>
          <Badge variant="outline">{customSkills.length} added</Badge>
        </div>

        <div className="flex gap-2">
          <Input
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                handleAddCustomSkill()
              }
            }}
            placeholder="e.g. GraphQL, Kafka, Redis, WebSockets, Playwright"
          />
          <Button
            type="button"
            variant="outline"
            onClick={handleAddCustomSkill}
            className="shrink-0 h-11 rounded-xl"
          >
            <Plus className="h-4 w-4" />
            Add Skill
          </Button>
        </div>

        {customSkills.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {customSkills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-[#2563EB]"
              >
                {skill}
                <button
                  type="button"
                  onClick={() => handleRemoveCustomSkill(skill)}
                  className="rounded-full p-0.5 text-slate-400 hover:text-destructive"
                  aria-label={`Remove ${skill}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Collapsible Coding Profiles, Frameworks & Certifications */}
      <details className="group rounded-2xl border border-slate-200/80 bg-slate-50/40 overflow-hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 hover:bg-slate-100/60 transition-colors">
          <div>
            <h4 className="font-display text-sm font-semibold text-slate-900">
              Frameworks, Certifications &amp; Coding Profiles
            </h4>
            <p className="text-xs text-slate-500">
              Optional LeetCode, HackerRank, CodeChef, Codeforces &amp; open-source details
            </p>
          </div>
          <ChevronDown className="h-4 w-4 text-slate-400 transition-transform group-open:rotate-180" />
        </summary>
        <div className="space-y-5 border-t border-slate-200/70 bg-white p-5">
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
      </details>
    </div>
  )
}
