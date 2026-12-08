import { Link } from 'react-router-dom'
import { ArrowRight, Sparkles } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { FAQ_ITEMS } from '@/lib/constants'

export function FaqAndCtaSection() {
  return (
    <>
      <section id="faq" className="py-20 sm:py-24">
        <div className="container max-w-4xl">
          <div className="text-center space-y-3 mb-10">
            <Badge variant="default">FAQ</Badge>
            <h2 className="font-display text-3xl sm:text-4xl font-bold">
              Frequently Asked Questions
            </h2>
            <p className="text-muted-foreground">
              Everything you need to know before starting your GET-G3 application.
            </p>
          </div>

          <div className="glass-card rounded-2xl p-6 sm:p-8">
            <Accordion type="single" collapsible className="w-full">
              {FAQ_ITEMS.map((item, idx) => (
                <AccordionItem key={item.question} value={`faq-${idx}`}>
                  <AccordionTrigger>{item.question}</AccordionTrigger>
                  <AccordionContent>{item.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      <section className="pb-24 pt-4">
        <div className="container">
          <div className="relative overflow-hidden rounded-3xl border border-blue-500/30 bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0F172A] p-8 sm:p-14 text-white shadow-2xl">
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#2563EB]/30 blur-3xl" />
            <div className="pointer-events-none absolute -left-24 -bottom-24 h-72 w-72 rounded-full bg-[#10B981]/25 blur-3xl" />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="space-y-3 max-w-2xl">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#06B6D4]">
                  <Sparkles className="h-3.5 w-3.5" />
                  TRUSTGRID.AI Cohort 2028
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-bold">
                  Ready to build the trust layer for AI?
                </h2>
                <p className="text-slate-300 text-base">
                  Complete the 7-step GET-G3 application in ~8 minutes with auto-save draft
                  support and receive your verified Application ID instantly.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Link to="/apply">
                  <Button size="lg" variant="emerald" className="gap-2 rounded-xl px-8">
                    Apply Now
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
