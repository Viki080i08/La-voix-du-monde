import { Link } from 'react-router-dom'
import { ArrowLeft, Clock, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useAppStore } from '@/stores/app-store'
import { HIGHLIGHT_LABELS, HIGHLIGHT_COLORS } from '@/types'
import { formatDuration } from '@/lib/utils'
import { ViralityBadge } from '@/components/clips/ViralityBadge'

interface ClipsPageProps {
  projectId: string
}

export function ClipsPage({ projectId }: ClipsPageProps) {
  const project = useAppStore((s) => s.projects.find((p) => p.id === projectId))

  if (!project) {
    return <div className="text-center py-20 text-muted-foreground">Projet introuvable</div>
  }

  const sortedClips = [...project.clips].sort((a, b) => b.viralityScore - a.viralityScore)

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <Link to="/">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4" />
            Retour
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">{project.name}</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {sortedClips.length} clips générés — format 9:16, prêts pour les réseaux sociaux
          </p>
        </div>
      </div>

      {project.thumbnailUrl && (
        <div className="rounded-xl overflow-hidden max-h-48">
          <img src={project.thumbnailUrl} alt="" className="w-full object-cover max-h-48" />
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sortedClips.map((clip, index) => (
          <Link key={clip.id} to={`/project/${projectId}/clip/${clip.id}`}>
            <Card className="group overflow-hidden transition-all hover:shadow-lg hover:shadow-violet-500/10 h-full">
              <div className="relative aspect-[9/16] max-h-64 bg-muted overflow-hidden">
                {clip.thumbnailUrl ? (
                  <img
                    src={clip.thumbnailUrl}
                    alt={clip.name}
                    className="h-full w-full object-cover transition-transform group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-gradient-to-br from-violet-500/20 to-pink-500/20">
                    <span className="text-4xl font-bold text-muted-foreground/30">
                      {index + 1}
                    </span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <div className="absolute top-3 right-3">
                  <ViralityBadge score={clip.viralityScore} size="sm" />
                </div>
                <div className="absolute bottom-3 left-3 right-3">
                  <span
                    className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${HIGHLIGHT_COLORS[clip.highlightType]}`}
                  >
                    {HIGHLIGHT_LABELS[clip.highlightType]}
                  </span>
                  <p className="text-white font-medium text-sm mt-1 line-clamp-2">{clip.name}</p>
                </div>
              </div>
              <CardContent className="p-4">
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {formatDuration(clip.duration)}
                  </span>
                  <span className="flex items-center gap-1">
                    <TrendingUp className="h-3.5 w-3.5" />
                    {clip.viralityScore}% viral
                  </span>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
