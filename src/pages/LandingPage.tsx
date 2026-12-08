import { Navbar } from '@/components/common/Navbar'
import { Footer } from '@/components/common/Footer'
import { HeroSection } from '@/components/landing/HeroSection'
import { AboutAndEligibilitySection } from '@/components/landing/AboutAndEligibilitySection'
import { ProgramDetailsSections } from '@/components/landing/ProgramDetailsSections'
import { FaqAndCtaSection } from '@/components/landing/FaqAndCtaSection'

export function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <AboutAndEligibilitySection />
        <ProgramDetailsSections />
        <FaqAndCtaSection />
      </main>
      <Footer />
    </div>
  )
}
