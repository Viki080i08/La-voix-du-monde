import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Upload, Link2, FileVideo, Loader2, MonitorPlay } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { useAppStore } from '@/stores/app-store'
import { extractYouTubeId } from '@/lib/utils'

export function ImportPage() {
  const navigate = useNavigate()
  const { createProjectFromUpload, createProjectFromYouTube, processProject } = useAppStore()
  const [youtubeUrl, setYoutubeUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleYouTube = async () => {
    if (!extractYouTubeId(youtubeUrl)) {
      setError('Veuillez entrer une URL YouTube valide')
      return
    }
    setError('')
    setLoading(true)
    try {
      const id = await createProjectFromYouTube(youtubeUrl)
      navigate(`/processing/${id}`)
      processProject(id)
    } catch {
      setError('Erreur lors de l\'import YouTube')
    } finally {
      setLoading(false)
    }
  }

  const handleFile = async (file: File) => {
    if (!file.type.startsWith('video/')) {
      setError('Veuillez sélectionner un fichier vidéo')
      return
    }
    setError('')
    setLoading(true)
    try {
      const id = await createProjectFromUpload(file)
      navigate(`/processing/${id}`)
      processProject(id)
    } catch {
      setError('Erreur lors de l\'import du fichier')
    } finally {
      setLoading(false)
    }
  }

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8 animate-slide-up">
      <div className="text-center">
        <h1 className="text-2xl sm:text-3xl font-bold">Importer une vidéo</h1>
        <p className="mt-2 text-muted-foreground">
          Collez un lien YouTube ou importez une vidéo depuis votre appareil
        </p>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <MonitorPlay className="h-5 w-5 text-red-500" />
            <h2 className="font-semibold">Lien YouTube</h2>
          </div>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Link2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="https://youtube.com/watch?v=..."
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                className="pl-10"
                disabled={loading}
              />
            </div>
            <Button onClick={handleYouTube} disabled={loading || !youtubeUrl}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Analyser'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="bg-background px-4 text-muted-foreground">ou</span>
        </div>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Upload className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">Importer un fichier</h2>
          </div>
          <div
            className={`relative rounded-xl border-2 border-dashed p-8 sm:p-12 text-center transition-colors cursor-pointer ${
              dragOver
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-primary/50 hover:bg-muted/50'
            }`}
            onDragOver={(e) => {
              e.preventDefault()
              setDragOver(true)
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="video/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) handleFile(file)
              }}
            />
            <FileVideo className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <p className="font-medium">Glissez-déposez votre vidéo ici</p>
            <p className="text-sm text-muted-foreground mt-1">
              ou cliquez pour parcourir — MP4, MOV, AVI, WebM
            </p>
            <p className="text-xs text-muted-foreground mt-3">
              La vidéo originale ne sera jamais modifiée
            </p>
          </div>
        </CardContent>
      </Card>

      {error && (
        <p className="text-center text-sm text-destructive">{error}</p>
      )}

      {loading && (
        <div className="flex items-center justify-center gap-2 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Préparation de l&apos;import...
        </div>
      )}
    </div>
  )
}
