import { useBranding } from '@/lib/branding'
import { cn } from '@/lib/utils'

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg'
  showWordmark?: boolean
  subtitle?: string
  className?: string
}

const SIZE_MAP = {
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-12 w-12',
}

export function BrandLogo({
  size = 'md',
  showWordmark = true,
  subtitle = '',
  className,
}: BrandLogoProps) {
  const { logoSrc } = useBranding()

  return (
    <div className={cn('inline-flex items-center gap-3 select-none', className)}>
      <div
        className={cn(
          'relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 dark:border-blue-500/30 bg-white dark:bg-[#0F172A] shadow-sm',
          SIZE_MAP[size]
        )}
      >
        <img
          src={logoSrc}
          alt="TRUSTGRID.AI Logo"
          className="h-full w-full object-contain p-0.5"
        />
      </div>
      {showWordmark && (
        <div className="flex flex-col leading-none">
          <div className="flex items-center gap-1.5">
            <span className="font-display text-base sm:text-lg font-extrabold tracking-tight text-foreground">
              TRUSTGRID<span className="text-[#3B82F6]">.AI</span>
            </span>
          </div>
          {subtitle && (
            <span className="mt-1 whitespace-pre-line text-[11px] font-medium leading-tight tracking-wide text-muted-foreground">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  )
}
