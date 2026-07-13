import { Link } from 'react-router-dom'
import { Film, Moon, Sun, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAppStore } from '@/stores/app-store'

export function Header() {
  const { theme, toggleTheme } = useAppStore()

  return (
    <header className="sticky top-0 z-50 glass border-b">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-pink-500">
            <Film className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold">
            Clip<span className="gradient-text">Forge</span>
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Changer le thème">
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
          <Link to="/import">
            <Button variant="gradient" size="sm" className="hidden sm:flex">
              <Plus className="h-4 w-4" />
              Nouveau projet
            </Button>
            <Button variant="gradient" size="icon" className="sm:hidden">
              <Plus className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </header>
  )
}
