import React from 'react'
import { AlertCircle } from 'lucide-react'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

interface FieldWrapperProps {
  label: string
  htmlFor?: string
  required?: boolean
  error?: string
  hint?: string
  className?: string
  children: React.ReactNode
}

export function FieldWrapper({
  label,
  htmlFor,
  required,
  error,
  hint,
  className,
  children,
}: FieldWrapperProps) {
  return (
    <div className={cn('space-y-2 rounded-xl transition-all duration-300', className)}>
      <Label
        htmlFor={htmlFor}
        className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-700 dark:text-foreground/90"
      >
        <span>{label}</span>
        {required && <span className="text-[#2563EB] font-bold">*</span>}
      </Label>
      {children}
      {hint && !error && (
        <p className="text-[11.5px] text-slate-500 dark:text-muted-foreground leading-snug">
          {hint}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  )
}
