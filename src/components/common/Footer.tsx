import { Link } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'
import { BrandLogo } from '@/components/common/BrandLogo'
import { PROGRAM_INFO } from '@/lib/constants'

export function Footer() {
  return (
    <footer className="no-print border-t border-border/80 bg-white/80 dark:bg-card/50 backdrop-blur-sm">
      <div className="container py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <BrandLogo size="sm" subtitle={PROGRAM_INFO.shortProgramName} />
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
            <ShieldCheck className="h-3.5 w-3.5" />
            Verified ATS Submission
          </span>
          <Link to="/" className="hover:text-foreground transition-colors">
            Application Form
          </Link>
          <Link to="/recruiter" className="hover:text-foreground transition-colors">
            Admin Portal
          </Link>
          <span>© {new Date().getFullYear()} {PROGRAM_INFO.company}</span>
        </div>
      </div>
    </footer>
  )
}
