import { Moon, Sun } from 'lucide-react'
import { useTheme } from '@/components/common/ThemeProvider'
import { Button } from '@/components/ui/button'

export function ThemeSwitcher() {
  const { theme, toggleTheme } = useTheme()

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      className="h-9 w-9 rounded-lg border-border/80 bg-background/70"
    >
      {theme === 'dark' ? (
        <Sun className="h-4 w-4 text-amber-400 transition-transform duration-300 rotate-0" />
      ) : (
        <Moon className="h-4 w-4 text-brand-navy transition-transform duration-300 rotate-0" />
      )}
    </Button>
  )
}
