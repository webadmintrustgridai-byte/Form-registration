import { UseFormReturn } from 'react-hook-form'
import { Award, BookOpen, Medal, Sparkles, Trophy, Users } from 'lucide-react'
import { ApplicationFormValues } from '@/types/application'
import { FieldWrapper } from '@/components/application/FieldWrapper'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'

interface StepProps {
  form: UseFormReturn<ApplicationFormValues>
}

export function Step4ExtraCurricular({ form }: StepProps) {
  const { register, watch } = form
  const extra = watch('extraCurricular') || {}

  const filledCount = Object.values(extra).filter(
    (v) => typeof v === 'string' && v.trim().length > 0
  ).length

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 sm:p-5">
        <div className="space-y-0.5">
          <p className="text-sm font-semibold text-slate-900 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#2563EB]" />
            Extra Curricular &amp; Co-Curricular Profile
          </p>
          <p className="text-xs text-slate-500">
            At least one field recommended (not mandatory). Share hackathons, leadership, research,
            or achievements.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={filledCount > 0 ? 'emerald' : 'outline'}>
            {filledCount} / 13 completed
          </Badge>
          <Badge variant="cyan">Optional</Badge>
        </div>
      </div>

      {/* Group 1: Leadership & Clubs */}
      <div className="rounded-2xl border border-slate-200/80 bg-slate-50/40 p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
            <Users className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900">
              Leadership &amp; Student Communities
            </h3>
            <p className="text-xs text-slate-500">
              Campus leadership, chapters, and community roles
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FieldWrapper
            label="Leadership Positions Held"
            htmlFor="extraCurricular.leadershipPositions"
            hint="e.g. GDSC Lead, Club President, Class Representative"
          >
            <Input
              id="extraCurricular.leadershipPositions"
              placeholder="e.g. President - AI & Robotics Club"
              {...register('extraCurricular.leadershipPositions')}
            />
          </FieldWrapper>

          <FieldWrapper
            label="Clubs & Student Chapters"
            htmlFor="extraCurricular.clubsChapters"
            hint="e.g. IEEE, ACM, CSI, Toastmasters"
          >
            <Input
              id="extraCurricular.clubsChapters"
              placeholder="e.g. IEEE Student Branch, ACM Chapter"
              {...register('extraCurricular.clubsChapters')}
            />
          </FieldWrapper>
        </div>
      </div>

      {/* Group 2: Hackathons, Events, Workshops & Competitions */}
      <div className="rounded-2xl border border-slate-200/80 bg-slate-50/40 p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-50 text-[#06B6D4]">
            <Trophy className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900">
              Hackathons, Events &amp; Technical Competitions
            </h3>
            <p className="text-xs text-slate-500">
              Coding marathons, workshops, and competitive wins
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FieldWrapper
            label="Hackathons Participated"
            htmlFor="extraCurricular.hackathonsParticipated"
          >
            <Textarea
              id="extraCurricular.hackathonsParticipated"
              placeholder="e.g. Smart India Hackathon Finalist 2025, ETHIndia"
              className="min-h-[84px]"
              {...register('extraCurricular.hackathonsParticipated')}
            />
          </FieldWrapper>

          <FieldWrapper
            label="Technical Events Participated"
            htmlFor="extraCurricular.technicalEvents"
          >
            <Textarea
              id="extraCurricular.technicalEvents"
              placeholder="e.g. Symposiums, coding contests, CTF events"
              className="min-h-[84px]"
              {...register('extraCurricular.technicalEvents')}
            />
          </FieldWrapper>

          <FieldWrapper
            label="Workshops Attended"
            htmlFor="extraCurricular.workshopsAttended"
          >
            <Input
              id="extraCurricular.workshopsAttended"
              placeholder="e.g. Kubernetes Cloud Native Bootcamp, GenAI Workshop"
              {...register('extraCurricular.workshopsAttended')}
            />
          </FieldWrapper>

          <FieldWrapper
            label="Competitions Won"
            htmlFor="extraCurricular.competitionsWon"
          >
            <Input
              id="extraCurricular.competitionsWon"
              placeholder="e.g. 1st Prize National CodeSprint 2025"
              {...register('extraCurricular.competitionsWon')}
            />
          </FieldWrapper>
        </div>
      </div>

      {/* Group 3: Sports, Volunteer, NSS/NCC & Awards */}
      <div className="rounded-2xl border border-slate-200/80 bg-slate-50/40 p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-[#10B981]">
            <Medal className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900">
              Awards, Sports &amp; Community Service
            </h3>
            <p className="text-xs text-slate-500">
              Honors, athletics, volunteering, and NSS / NCC service
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FieldWrapper
            label="Sports Participation"
            htmlFor="extraCurricular.sportsParticipation"
          >
            <Input
              id="extraCurricular.sportsParticipation"
              placeholder="e.g. University Badminton Team, Inter-college Athletics"
              {...register('extraCurricular.sportsParticipation')}
            />
          </FieldWrapper>

          <FieldWrapper
            label="NSS / NCC Participation"
            htmlFor="extraCurricular.nssNccParticipation"
          >
            <Input
              id="extraCurricular.nssNccParticipation"
              placeholder="e.g. NSS Volunteer (2024–2026), NCC B Certificate"
              {...register('extraCurricular.nssNccParticipation')}
            />
          </FieldWrapper>

          <FieldWrapper
            label="Volunteer Activities"
            htmlFor="extraCurricular.volunteerActivities"
          >
            <Textarea
              id="extraCurricular.volunteerActivities"
              placeholder="e.g. Mentored 50+ juniors in DSA, NGO tech teaching"
              className="min-h-[84px]"
              {...register('extraCurricular.volunteerActivities')}
            />
          </FieldWrapper>

          <FieldWrapper
            label="Awards & Achievements"
            htmlFor="extraCurricular.awardsAchievements"
          >
            <Textarea
              id="extraCurricular.awardsAchievements"
              placeholder="e.g. Dean's Merit List, Academic Excellence Award"
              className="min-h-[84px]"
              {...register('extraCurricular.awardsAchievements')}
            />
          </FieldWrapper>
        </div>
      </div>

      {/* Group 4: Research, Patents & Additional */}
      <div className="rounded-2xl border border-slate-200/80 bg-slate-50/40 p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <BookOpen className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900">
              Research, Patents &amp; Additional Activities
            </h3>
            <p className="text-xs text-slate-500">
              Published papers, intellectual property, or other distinctions
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FieldWrapper
            label="Research Publications"
            htmlFor="extraCurricular.researchPublications"
          >
            <Textarea
              id="extraCurricular.researchPublications"
              placeholder="e.g. IEEE Paper on Federated Learning Privacy (2025)"
              className="min-h-[84px]"
              {...register('extraCurricular.researchPublications')}
            />
          </FieldWrapper>

          <FieldWrapper label="Patents" htmlFor="extraCurricular.patents">
            <Textarea
              id="extraCurricular.patents"
              placeholder="e.g. Patent Application No. IN-2025XXXXX (if filed/granted)"
              className="min-h-[84px]"
              {...register('extraCurricular.patents')}
            />
          </FieldWrapper>
        </div>

        <FieldWrapper
          label="Additional Activities"
          htmlFor="extraCurricular.additionalActivities"
        >
          <Textarea
            id="extraCurricular.additionalActivities"
            placeholder="Any other cultural, music, debate, or community initiatives..."
            className="min-h-[84px]"
            {...register('extraCurricular.additionalActivities')}
          />
        </FieldWrapper>
      </div>

      <div className="flex items-center gap-2 text-xs text-slate-500">
        <Award className="h-4 w-4 text-[#10B981] shrink-0" />
        <span>
          Filled extra curricular records are highlighted in your generated PDF and reviewed by
          TRUSTGRID.AI talent leads.
        </span>
      </div>
    </div>
  )
}
