import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Cpu,
  Globe2,
  Layers,
  ShieldCheck,
  Sparkles,
  Terminal,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { BrandLogo } from '@/components/common/BrandLogo'

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-border/60 pt-16 pb-20 sm:pt-24 sm:pb-28">
      {/* Ambient Background Layers */}
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-70" />
      <div className="pointer-events-none absolute -top-32 left-1/2 h-[480px] w-[820px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-[#2563EB]/25 via-[#06B6D4]/20 to-[#10B981]/20 blur-[120px]" />

      <div className="container relative z-10">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-7 space-y-7"
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge variant="emerald" className="gap-1.5 px-3 py-1">
                <span className="h-2 w-2 rounded-full bg-[#10B981] animate-pulse" />
                Applications Open • Cohort 2028
              </Badge>
              <Badge variant="cyan" className="px-3 py-1">
                AI-First Engineering Track
              </Badge>
            </div>

            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 text-sm font-bold tracking-[0.18em] uppercase text-[#3B82F6]">
                <Sparkles className="h-4 w-4 text-[#06B6D4]" />
                TRUSTGRID.AI
              </div>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground leading-[1.08]">
                SDE/FDE Skill Acceleration Internship{' '}
                <span className="gradient-text">Batch : INT2028G3</span>
              </h1>
              <p className="text-lg sm:text-xl font-semibold text-foreground/90">
                Position: College Graduate Engineering Trainee (GET-G3)
              </p>
              <p className="max-w-2xl text-base sm:text-lg text-muted-foreground leading-relaxed">
                Join TRUSTGRID.AI&apos;s flagship engineering acceleration program. Architect
                autonomous AI infrastructure, high-throughput distributed platforms, and
                forward-deployed enterprise systems alongside principal engineers.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link to="/apply">
                <Button size="lg" className="gap-2 rounded-xl px-7 text-base">
                  Apply for GET-G3
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <a href="#about">
                <Button size="lg" variant="outline" className="rounded-xl px-6">
                  Explore Program
                </Button>
              </a>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-border/60">
              {[
                { label: 'Program Band', value: 'GET - G3' },
                { label: 'Tracks', value: 'SDE & FDE' },
                { label: 'Work Modes', value: 'Remote / Hybrid' },
                { label: 'Conversion', value: 'Full-Time PPO' },
              ].map((stat) => (
                <div key={stat.label} className="space-y-1">
                  <p className="text-xs font-medium text-muted-foreground">{stat.label}</p>
                  <p className="font-display text-sm sm:text-base font-bold text-foreground">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Architecture Preview Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.12 }}
            className="lg:col-span-5"
          >
            <div className="glass-card relative rounded-3xl p-6 sm:p-8 overflow-hidden">
              <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#3B82F6]/15 blur-2xl" />
              <div className="flex items-center justify-between border-b border-border/60 pb-5">
                <BrandLogo size="md" subtitle="Engineering Acceleration Blueprint" />
                <Badge variant="default">2028 Cohort</Badge>
              </div>

              <div className="mt-6 space-y-4">
                {[
                  {
                    icon: Cpu,
                    title: 'Applied AI & Agentic Systems',
                    detail: 'LLM pipelines, RAG evaluation, deterministic trust layers',
                    color: 'text-[#3B82F6] bg-[#3B82F6]/10',
                  },
                  {
                    icon: Layers,
                    title: 'Distributed Cloud Architecture',
                    detail: 'Multi-region microservices, Kubernetes & zero-trust APIs',
                    color: 'text-[#06B6D4] bg-[#06B6D4]/10',
                  },
                  {
                    icon: Terminal,
                    title: 'Forward Deployed Engineering',
                    detail: 'Real enterprise integrations, latency tuning & live telemetry',
                    color: 'text-[#10B981] bg-[#10B981]/10',
                  },
                  {
                    icon: Globe2,
                    title: 'Production Ownership from Week 1',
                    detail: 'RFCs, automated CI/CD gates & staff engineer code reviews',
                    color: 'text-indigo-400 bg-indigo-500/10',
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="flex items-start gap-3.5 rounded-xl border border-border/60 bg-background/50 p-3.5"
                  >
                    <div className={`rounded-lg p-2.5 shrink-0 ${item.color}`}>
                      <item.icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{item.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{item.detail}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex items-center justify-between rounded-xl bg-gradient-to-r from-[#2563EB]/15 via-[#06B6D4]/10 to-[#10B981]/15 px-4 py-3 border border-blue-500/20">
                <div className="flex items-center gap-2 text-xs font-medium text-foreground">
                  <ShieldCheck className="h-4 w-4 text-[#10B981]" />
                  Instant TGAI-GETG3-2028 Application ID
                </div>
                <Link
                  to="/apply"
                  className="text-xs font-semibold text-[#3B82F6] hover:underline"
                >
                  Start Wizard →
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
