import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ClipboardList, Lock, Menu, X } from 'lucide-react'
import { BrandLogo } from '@/components/common/BrandLogo'
import { ThemeSwitcher } from '@/components/common/ThemeSwitcher'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface NavbarProps {
  onBeforeNavigate?: (targetPath: string) => boolean
}

export function Navbar({ onBeforeNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  const handleNavClick = (e: React.MouseEvent, target: string) => {
    if (onBeforeNavigate && !onBeforeNavigate(target)) {
      e.preventDefault()
      return
    }
    setMobileOpen(false)
  }

  const isAdminRoute =
    location.pathname === '/recruiter' || location.pathname === '/admin'

  return (
    <header className="no-print sticky top-0 z-40 w-full border-b border-border/80 bg-white/95 dark:bg-background/85 backdrop-blur-xl">
      <div className="container flex h-16 items-center justify-between gap-4">
        <Link
          to="/"
          onClick={(e) => handleNavClick(e, '/')}
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl"
        >
          <BrandLogo
            size="sm"
            subtitle={'SDE/FDE Skill Acceleration Internship\nBatch: INT2028G3'}
          />
        </Link>

        <div className="hidden md:flex items-center gap-2.5">
          <Link to="/" onClick={(e) => handleNavClick(e, '/')}>
            <Button
              variant={!isAdminRoute ? 'secondary' : 'ghost'}
              size="sm"
              className="gap-1.5"
            >
              <ClipboardList className="h-4 w-4 text-[#2563EB]" />
              Application Form
            </Button>
          </Link>
          <Link to="/recruiter" onClick={(e) => handleNavClick(e, '/recruiter')}>
            <Button
              variant={isAdminRoute ? 'secondary' : 'outline'}
              size="sm"
              className="gap-1.5"
            >
              <Lock className="h-3.5 w-3.5 text-[#06B6D4]" />
              Admin Login
            </Button>
          </Link>
          <ThemeSwitcher />
        </div>

        <div className="flex md:hidden items-center gap-2">
          <ThemeSwitcher />
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="h-9 w-9"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <div
        className={cn(
          'md:hidden overflow-hidden border-t border-border/60 bg-background/95 backdrop-blur-xl transition-all duration-200',
          mobileOpen ? 'max-h-60 py-4' : 'max-h-0 py-0 border-t-0'
        )}
      >
        <div className="container flex flex-wrap items-center gap-2">
          <Link
            to="/"
            onClick={(e) => handleNavClick(e, '/')}
            className="flex-1"
          >
            <Button variant="outline" size="sm" className="w-full gap-1.5">
              <ClipboardList className="h-4 w-4 text-[#2563EB]" />
              Application Form
            </Button>
          </Link>
          <Link
            to="/recruiter"
            onClick={(e) => handleNavClick(e, '/recruiter')}
            className="flex-1"
          >
            <Button size="sm" className="w-full gap-1.5">
              <Lock className="h-3.5 w-3.5" />
              Admin Login
            </Button>
          </Link>
        </div>
      </div>
    </header>
  )
}
