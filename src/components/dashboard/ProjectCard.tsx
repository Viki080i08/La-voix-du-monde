import { Link } from 'react-router-dom'
import {
  Film,
  MoreVertical,
  Pencil,
  Copy,
  Trash2,
  Clock,
  Scissors,
  MonitorPlay,
  Upload,
} from 'lucide-react'
import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { Project } from '@/types'
import { formatDate, formatDuration } from '@/lib/utils'
import { useAppStore } from '@/stores/app-store'

interface ProjectCardProps {
  project: Project
}

export function ProjectCard({ project }: ProjectCardProps) {
  const { renameProject, deleteProject, duplicateProject } = useAppStore()
  const [menuOpen, setMenuOpen] = useState(false)
  const [renaming, setRenaming] = useState(false)
  const [newName, setNewName] = useState(project.name)

  const handleRename = () => {
    if (newName.trim()) {
      renameProject(project.id, newName.trim())
    }
    setRenaming(false)
  }

  const statusBadge = {
    ready: { label: 'Prêt', class: 'bg-green-500/20 text-green-500' },
    processing: { label: 'En cours', class: 'bg-yellow-500/20 text-yellow-500' },
    importing: { label: 'Import', class: 'bg-blue-500/20 text-blue-500' },
    error: { label: 'Erreur', class: 'bg-red-500/20 text-red-500' },
  }[project.status]

  const linkTo =
    project.status === 'ready'
      ? `/project/${project.id}`
      : project.status === 'processing'
        ? `/processing/${project.id}`
        : `/import`

  return (
    <Card className="group overflow-hidden transition-all hover:shadow-lg hover:shadow-violet-500/10 animate-slide-up">
      <Link to={linkTo}>
        <div className="relative aspect-video bg-muted overflow-hidden">
          {project.thumbnailUrl ? (
            <img
              src={project.thumbnailUrl}
              alt={project.name}
              className="h-full w-full object-cover transition-transform group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-violet-500/20 to-pink-500/20">
              <Film className="h-12 w-12 text-muted-foreground" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadge.class}`}>
              {statusBadge.label}
            </span>
            {project.videoDuration > 0 && (
              <span className="rounded bg-black/60 px-2 py-0.5 text-xs text-white">
                {formatDuration(project.videoDuration)}
              </span>
            )}
          </div>
        </div>
      </Link>

      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            {renaming ? (
              <div className="flex gap-2">
                <Input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleRename()}
                  className="h-8"
                  autoFocus
                />
                <Button size="sm" onClick={handleRename}>
                  OK
                </Button>
              </div>
            ) : (
              <Link to={linkTo}>
                <h3 className="truncate font-semibold hover:text-primary transition-colors">
                  {project.name}
                </h3>
              </Link>
            )}
            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                {project.sourceType === 'youtube' ? (
                  <MonitorPlay className="h-3 w-3" />
                ) : (
                  <Upload className="h-3 w-3" />
                )}
                {project.sourceType === 'youtube' ? 'YouTube' : 'Fichier'}
              </span>
              <span className="flex items-center gap-1">
                <Scissors className="h-3 w-3" />
                {project.clips.length} clip{project.clips.length !== 1 ? 's' : ''}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {formatDate(project.updatedAt)}
              </span>
            </div>
          </div>

          <div className="relative">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <MoreVertical className="h-4 w-4" />
            </Button>
            {menuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 top-full z-50 mt-1 w-44 rounded-lg border border-border bg-card py-1 shadow-lg">
                  <button
                    className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-muted"
                    onClick={() => {
                      setRenaming(true)
                      setMenuOpen(false)
                    }}
                  >
                    <Pencil className="h-4 w-4" /> Renommer
                  </button>
                  <button
                    className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-muted"
                    onClick={() => {
                      duplicateProject(project.id)
                      setMenuOpen(false)
                    }}
                  >
                    <Copy className="h-4 w-4" /> Dupliquer
                  </button>
                  <button
                    className="flex w-full items-center gap-2 px-3 py-2 text-sm text-destructive hover:bg-muted"
                    onClick={() => {
                      if (confirm('Supprimer ce projet ?')) {
                        deleteProject(project.id)
                      }
                      setMenuOpen(false)
                    }}
                  >
                    <Trash2 className="h-4 w-4" /> Supprimer
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
