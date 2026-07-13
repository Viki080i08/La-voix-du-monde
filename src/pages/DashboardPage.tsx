import { Link } from 'react-router-dom'
import { Plus, Sparkles, Zap, Scissors, Subtitles, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ProjectCard } from '@/components/dashboard/ProjectCard'
import { useAppStore } from '@/stores/app-store'

const features = [
  { icon: Sparkles, title: 'Analyse IA', desc: 'Détection automatique des moments forts' },
  { icon: Scissors, title: 'Recadrage 9:16', desc: 'Suivi du visage et format vertical' },
  { icon: Subtitles, title: 'Sous-titres animés', desc: 'Synchronisés et personnalisables' },
  { icon: TrendingUp, title: 'Score viralité', desc: 'Estimation pour chaque clip' },
]

export function DashboardPage() {
  const projects = useAppStore((s) => s.projects)
  const sorted = [...projects].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  )

  return (
    <div className="space-y-10">
      {projects.length === 0 ? (
        <section className="text-center py-12 sm:py-20">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-pink-500 shadow-lg shadow-violet-500/30">
            <Zap className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight">
            Transformez vos vidéos en{' '}
            <span className="gradient-text">Shorts viraux</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            Collez un lien YouTube ou importez une vidéo. L&apos;IA détecte les meilleurs moments
            et génère des clips verticaux optimisés pour TikTok, Shorts et Reels.
          </p>
          <Link to="/import" className="mt-8 inline-block">
            <Button variant="gradient" size="lg">
              <Plus className="h-5 w-5" />
              Créer mon premier projet
            </Button>
          </Link>

          <div className="mx-auto mt-16 grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4">
            {features.map((f) => (
              <div key={f.title} className="rounded-xl border border-border bg-card p-4 text-left">
                <f.icon className="h-6 w-6 text-primary mb-2" />
                <h3 className="font-semibold text-sm">{f.title}</h3>
                <p className="text-xs text-muted-foreground mt-1">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold">Mes projets</h1>
              <p className="text-muted-foreground mt-1">
                {projects.length} projet{projects.length !== 1 ? 's' : ''} dans votre historique
              </p>
            </div>
            <Link to="/import">
              <Button variant="gradient">
                <Plus className="h-4 w-4" />
                Nouveau projet
              </Button>
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {sorted.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
