import { motion } from 'framer-motion'
import { CheckCircle2, Code2, Compass, GraduationCap, Rocket } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

export function AboutAndEligibilitySection() {
  return (
    <>
      {/* About Program */}
      <section id="about" className="py-20 sm:py-24">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            className="max-w-3xl space-y-3"
          >
            <Badge variant="cyan">About The Program</Badge>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground">
              Built to turn high-potential graduates into production AI engineers
            </h2>
            <p className="text-muted-foreground text-base sm:text-lg leading-relaxed">
              The TRUSTGRID.AI SDE/FDE Skill Acceleration Internship 2028 bridges university theory
              and high-stakes enterprise engineering. Selected GET-G3 trainees rotate through core
              product squads and forward-deployed AI teams.
            </p>
          </motion.div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: Code2,
                title: 'SDE Core Systems Track',
                description:
                  'Design fault-tolerant APIs, inference orchestration planes, React/TypeScript control surfaces, and observability telemetry.',
              },
              {
                icon: Compass,
                title: 'FDE Forward Deployed Track',
                description:
                  'Partner directly with enterprise engineering teams to integrate TRUSTGRID.AI guardrails, custom data connectors, and workflows.',
              },
              {
                icon: Rocket,
                title: 'Accelerated GET-G3 Mastery',
                description:
                  'Structured engineering sprints, architecture RFCs, automated evaluation benchmarks, and direct PPO calibration.',
              },
            ].map((item, idx) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: idx * 0.08 }}
                className="glass-card rounded-2xl p-6 space-y-4"
              >
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB]/20 to-[#06B6D4]/20 text-[#3B82F6]">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-semibold text-foreground">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Eligibility Criteria */}
      <section
        id="eligibility"
        className="border-y border-border/60 bg-muted/30 py-20 sm:py-24"
      >
        <div className="container">
          <div className="grid gap-10 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5 space-y-4">
              <Badge variant="emerald">Eligibility Criteria</Badge>
              <h2 className="font-display text-3xl sm:text-4xl font-bold">
                Who should apply for GET-G3?
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                We evaluate candidates holistically across algorithmic thinking, real-world build
                artifacts, and engineering fundamentals rather than pedigree alone.
              </p>
              <div className="glass-card rounded-2xl p-5 flex items-center gap-4">
                <div className="h-12 w-12 rounded-xl bg-[#10B981]/15 text-[#10B981] flex items-center justify-center shrink-0">
                  <GraduationCap className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm font-semibold">Minimum Age &amp; Verification</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Candidates must be 18+ years old with verifiable academic records and active
                    GitHub/LinkedIn profiles.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
              {[
                {
                  title: 'Degree & Academic Standing',
                  points: [
                    'B.E. / B.Tech / M.E. / M.Tech / MCA / B.Sc (CS/IT) or equivalent',
                    'Consistent academic track across 10th, 12th/Diploma & Undergraduate',
                    'Transparent disclosure of current/historical backlogs & gaps',
                  ],
                },
                {
                  title: 'Programming & Technical Breadth',
                  points: [
                    'Proficiency in at least 3 programming languages (Java, Python, TS, Go, C++, etc.)',
                    '5+ verified technical skills across Web, Cloud, DB, DevOps, or AI/ML',
                    'Active competitive coding or open-source footprints',
                  ],
                },
                {
                  title: 'Applied Engineering Portfolio',
                  points: [
                    'Minimum 1 documented production/capstone engineering project',
                    'Clear architectural writeup (100+ chars) with GitHub or Live demo',
                    'Strong debugging, API design, and problem-solving capability',
                  ],
                },
                {
                  title: 'Readiness & Availability',
                  points: [
                    'Available for Remote, Hybrid, or Onsite engineering sprints',
                    'Strong written & verbal communication for FDE client collaboration',
                    'Commitment to TRUSTGRID.AI security and engineering standards',
                  ],
                },
              ].map((card) => (
                <div key={card.title} className="glass-card rounded-2xl p-5 space-y-3">
                  <h3 className="font-display text-base font-semibold text-foreground">
                    {card.title}
                  </h3>
                  <ul className="space-y-2.5">
                    {card.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2.5 text-xs sm:text-sm text-muted-foreground">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981] mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
