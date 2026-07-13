import { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Brain, Mic, Heart, Scissors, Sparkles, CheckCircle2 } from 'lucide-react'
import { Progress } from '@/components/ui/progress'
import { useAppStore } from '@/stores/app-store'

const STEPS = [
  { icon: Brain, label: 'Téléchargement' },
  { icon: Mic, label: 'Transcription' },
  { icon: Heart, label: 'Émotions' },
  { icon: Scissors, label: 'Moments forts' },
  { icon: Sparkles, label: 'Génération' },
]

export function ProcessingPage() {
  const { projectId } = useParams<{ projectId: string }>()
  const navigate = useNavigate()
  const project = useAppStore((s) => s.projects.find((p) => p.id === projectId))

  useEffect(() => {
    if (project?.status === 'ready') {
      navigate(`/project/${projectId}`, { replace: true })
    }
  }, [project?.status, projectId, navigate])

  if (!project) {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground">Projet introuvable</p>
      </div>
    )
  }

  const progress = project.processingProgress
  const activeStep = Math.min(STEPS.length - 1, Math.floor((progress / 100) * STEPS.length))

  return (
    <div className="mx-auto max-w-lg space-y-8 py-8 animate-slide-up">
      <div className="text-center">
        <div className="mx-auto mb-6 relative">
          <div className="h-24 w-24 rounded-full bg-gradient-to-br from-violet-600/20 to-pink-500/20 flex items-center justify-center mx-auto">
            <Brain className="h-12 w-12 text-primary animate-pulse" />
          </div>
          <div className="absolute inset-0 rounded-full border-2 border-primary/30 animate-ping" />
        </div>
        <h1 className="text-2xl font-bold">Analyse IA en cours</h1>
        <p className="mt-2 text-muted-foreground">{project.processingStep || 'Initialisation...'}</p>
      </div>

      <div className="space-y-3">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Progression</span>
          <span className="font-semibold">{progress}%</span>
        </div>
        <Progress value={progress} className="h-3" />
      </div>

      <div className="space-y-3">
        {STEPS.map((step, i) => {
          const done = i < activeStep
          const active = i === activeStep
          return (
            <div
              key={step.label}
              className={`flex items-center gap-3 rounded-lg p-3 transition-colors ${
                active ? 'bg-primary/10 border border-primary/20' : done ? 'opacity-60' : 'opacity-40'
              }`}
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                  done
                    ? 'bg-green-500/20 text-green-500'
                    : active
                      ? 'bg-primary/20 text-primary'
                      : 'bg-muted text-muted-foreground'
                }`}
              >
                {done ? <CheckCircle2 className="h-5 w-5" /> : <step.icon className="h-5 w-5" />}
              </div>
              <div>
                <p className="font-medium text-sm">{step.label}</p>
                {active && (
                  <p className="text-xs text-muted-foreground animate-shimmer">
                    Traitement en cours...
                  </p>
                )}
              </div>
            </div>
          )
        })}
      </div>

      <p className="text-center text-xs text-muted-foreground">
        L&apos;IA analyse les émotions, l&apos;humour, les conseils et les actions pour trouver
        les meilleurs extraits
      </p>
    </div>
  )
}
