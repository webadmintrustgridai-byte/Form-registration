import { motion } from 'framer-motion'
import { Award, Briefcase, Cpu, GitBranch, Sparkles, TrendingUp } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import {
  CAREER_GROWTH_PATH,
  LANDING_BENEFITS,
  PROGRAM_TIMELINE,
  SELECTION_PROCESS,
  SKILLS_ACCELERATED,
} from '@/lib/constants'

const BENEFIT_ICONS = [Cpu, Briefcase, Award, GitBranch, Sparkles, TrendingUp]

export function ProgramDetailsSections() {
  return (
    <>
      {/* Benefits */}
      <section id="benefits" className="py-20 sm:py-24">
        <div className="container">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-3 max-w-2xl">
              <Badge variant="default">Program Benefits</Badge>
              <h2 className="font-display text-3xl sm:text-4xl font-bold">
                Designed like top global engineering fellowships
              </h2>
            </div>
            <p className="text-sm text-muted-foreground max-w-sm">
              Every trainee receives enterprise-grade cloud tooling, structured mentorship, and a
              clear conversion ladder.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {LANDING_BENEFITS.map((benefit, idx) => {
              const Icon = BENEFIT_ICONS[idx % BENEFIT_ICONS.length]
              return (
                <motion.div
                  key={benefit.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ delay: idx * 0.05 }}
                  className="glass-card rounded-2xl p-6 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="h-10 w-10 rounded-xl bg-blue-500/10 text-[#3B82F6] flex items-center justify-center">
                        <Icon className="h-5 w-5" />
                      </div>
                      <Badge variant="cyan">{benefit.metric}</Badge>
                    </div>
                    <h3 className="font-display text-lg font-semibold">{benefit.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {benefit.description}
                    </p>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Career Growth Path */}
      <section id="career-path" className="border-y border-border/60 bg-muted/30 py-20 sm:py-24">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <Badge variant="emerald">Career Growth Path</Badge>
            <h2 className="font-display text-3xl sm:text-4xl font-bold">
              Your trajectory from Intern to Staff AI Engineer
            </h2>
            <p className="text-muted-foreground">
              Transparent meritocratic progression calibrated every quarter against engineering
              impact and architectural ownership.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-4">
            {CAREER_GROWTH_PATH.map((item, idx) => (
              <div key={item.stage} className="glass-card rounded-2xl p-6 relative overflow-hidden">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#06B6D4]">
                    {item.stage}
                  </span>
                  <span className="text-xs font-medium text-muted-foreground">{item.duration}</span>
                </div>
                <h3 className="font-display text-base font-bold text-foreground">{item.role}</h3>
                <p className="mt-2.5 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {item.focus}
                </p>
                <div className="mt-5 h-1.5 w-full rounded-full bg-secondary overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#2563EB] to-[#10B981]"
                    style={{ width: `${(idx + 1) * 25}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Selection Process & Timeline */}
      <section id="selection" className="py-20 sm:py-24">
        <div className="container">
          <div className="grid gap-12 lg:grid-cols-12">
            {/* Selection Process */}
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-2">
                <Badge variant="default">Selection Process</Badge>
                <h2 className="font-display text-3xl font-bold">
                  4-Stage Technical Evaluation
                </h2>
                <p className="text-muted-foreground">
                  Fast, transparent feedback loops designed to showcase your real engineering skill.
                </p>
              </div>

              <div className="space-y-4">
                {SELECTION_PROCESS.map((stage) => (
                  <div
                    key={stage.step}
                    className="glass-card rounded-2xl p-5 flex items-start gap-4"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#06B6D4] font-display text-sm font-bold text-white">
                      {stage.step}
                    </div>
                    <div>
                      <h3 className="font-display text-base font-semibold">{stage.title}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">{stage.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Program Timeline */}
            <div id="timeline" className="lg:col-span-5 space-y-6">
              <div className="space-y-2">
                <Badge variant="cyan">Program Timeline</Badge>
                <h2 className="font-display text-3xl font-bold">2028 Cohort Roadmap</h2>
                <p className="text-muted-foreground">
                  Rolling reviews begin immediately upon application submission.
                </p>
              </div>

              <div className="glass-card rounded-2xl p-6">
                <ol className="relative border-l border-border ml-3 space-y-7">
                  {PROGRAM_TIMELINE.map((item, idx) => (
                    <li key={item.date} className="pl-6 relative">
                      <span
                        className={`absolute -left-[9px] top-1 h-4 w-4 rounded-full border-2 border-background ${
                          idx === 0 ? 'bg-[#10B981]' : 'bg-[#3B82F6]'
                        }`}
                      />
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#3B82F6]">
                        {item.date}
                      </p>
                      <p className="mt-1 text-sm text-foreground/90 leading-relaxed">
                        {item.detail}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Skills Accelerated */}
      <section id="skills" className="border-y border-border/60 bg-muted/30 py-20 sm:py-24">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <Badge variant="cyan">Skills Accelerated</Badge>
            <h2 className="font-display text-3xl sm:text-4xl font-bold">
              Master the modern AI &amp; Cloud stack
            </h2>
            <p className="text-muted-foreground">
              Hands-on mastery across full-stack engineering, distributed backend architecture, and
              production LLM infrastructure.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {SKILLS_ACCELERATED.map((group) => (
              <div key={group.category} className="glass-card rounded-2xl p-6 space-y-4">
                <h3 className="font-display text-base font-bold text-foreground">
                  {group.category}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {group.items.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-border/80 bg-background/70 px-2.5 py-1 text-xs font-medium text-foreground/90"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
