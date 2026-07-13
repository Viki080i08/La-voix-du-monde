import { useState, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  ArrowLeft,
  Download,
  Save,
  Type,
  Palette,
  Crop,
  ImagePlus,
  Subtitles,
  BarChart3,
  Trash2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Card, CardContent } from '@/components/ui/card'
import { VideoPreview } from '@/components/editor/VideoPreview'
import { ViralityDetails } from '@/components/clips/ViralityBadge'
import { useAppStore } from '@/stores/app-store'
import { formatDuration } from '@/lib/utils'
import type { SubtitleSegment } from '@/types'

export function EditorPage() {
  const { projectId, clipId } = useParams<{ projectId: string; clipId: string }>()
  const navigate = useNavigate()
  const { projects, updateClip, updateClipSettings, deleteClip } = useAppStore()
  const [currentTime, setCurrentTime] = useState(0)
  const [exporting, setExporting] = useState(false)
  const watermarkRef = useRef<HTMLInputElement>(null)

  const project = projects.find((p) => p.id === projectId)
  const clip = project?.clips.find((c) => c.id === clipId)

  if (!project || !clip) {
    return <div className="text-center py-20 text-muted-foreground">Clip introuvable</div>
  }

  const settings = clip.settings

  const handleSubtitleChange = (id: string, text: string) => {
    const subtitles = clip.subtitles.map((s) => (s.id === id ? { ...s, text } : s))
    updateClip(projectId!, clipId!, { subtitles })
  }

  const handleExport = async () => {
    setExporting(true)
    await new Promise((r) => setTimeout(r, 2000))
    updateClip(projectId!, clipId!, { exportedUrl: 'exported' })
    setExporting(false)
    alert('Clip exporté en 1080p ! Le téléchargement démarre...')
  }

  const handleWatermark = (file: File) => {
    const url = URL.createObjectURL(file)
    updateClipSettings(projectId!, clipId!, { watermarkUrl: url })
  }

  return (
    <div className="space-y-4 animate-slide-up">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <Link to={`/project/${projectId}`}>
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4" />
            Clips
          </Button>
        </Link>
        <div className="flex-1 min-w-0">
          <Input
            value={clip.name}
            onChange={(e) => updateClip(projectId!, clipId!, { name: e.target.value })}
            className="text-lg font-semibold border-none bg-transparent px-0 h-auto focus-visible:ring-0"
          />
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => updateClip(projectId!, clipId!, {})}>
            <Save className="h-4 w-4" />
            <span className="hidden sm:inline">Sauvegarder</span>
          </Button>
          <Button variant="gradient" size="sm" onClick={handleExport} disabled={exporting}>
            <Download className="h-4 w-4" />
            {exporting ? 'Export...' : '1080p'}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
        <div className="space-y-4">
          <VideoPreview
            project={project}
            clip={clip}
            currentTime={currentTime}
            onTimeUpdate={setCurrentTime}
          />

          <Card>
            <CardContent className="p-4">
              <Slider
                label="Position dans la vidéo"
                value={[currentTime]}
                min={settings.trimStart}
                max={settings.trimEnd}
                step={0.1}
                onValueChange={([v]) => setCurrentTime(v)}
                formatValue={formatDuration}
              />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Tabs defaultValue="subtitles">
            <TabsList className="w-full grid grid-cols-4">
              <TabsTrigger value="subtitles" className="text-xs">
                <Subtitles className="h-3.5 w-3.5 sm:mr-1" />
                <span className="hidden sm:inline">Sous-titres</span>
              </TabsTrigger>
              <TabsTrigger value="crop" className="text-xs">
                <Crop className="h-3.5 w-3.5 sm:mr-1" />
                <span className="hidden sm:inline">Recadrage</span>
              </TabsTrigger>
              <TabsTrigger value="style" className="text-xs">
                <Palette className="h-3.5 w-3.5 sm:mr-1" />
                <span className="hidden sm:inline">Style</span>
              </TabsTrigger>
              <TabsTrigger value="viral" className="text-xs">
                <BarChart3 className="h-3.5 w-3.5 sm:mr-1" />
                <span className="hidden sm:inline">Viralité</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="subtitles">
              <Card>
                <CardContent className="p-4 space-y-3 max-h-80 overflow-y-auto scrollbar-thin">
                  {clip.subtitles.map((sub: SubtitleSegment) => (
                    <div key={sub.id} className="space-y-1">
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>{formatDuration(sub.start)} — {formatDuration(sub.end)}</span>
                      </div>
                      <Input
                        value={sub.text}
                        onChange={(e) => handleSubtitleChange(sub.id, e.target.value)}
                        className="text-sm"
                      />
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="crop">
              <Card>
                <CardContent className="p-4 space-y-5">
                  <Slider
                    label="Durée du clip"
                    value={[settings.duration]}
                    min={15}
                    max={60}
                    step={1}
                    onValueChange={([v]) => {
                      updateClipSettings(projectId!, clipId!, {
                        duration: v,
                        trimEnd: settings.trimStart + v,
                      })
                      updateClip(projectId!, clipId!, { duration: v })
                    }}
                    formatValue={(v) => `${v}s`}
                  />
                  <Slider
                    label="Début"
                    value={[settings.trimStart]}
                    min={0}
                    max={Math.max(0, project.videoDuration - 15)}
                    step={1}
                    onValueChange={([v]) =>
                      updateClipSettings(projectId!, clipId!, {
                        trimStart: v,
                        trimEnd: v + settings.duration,
                      })
                    }
                    formatValue={formatDuration}
                  />
                  <Slider
                    label="Position X"
                    value={[settings.cropX]}
                    min={0}
                    max={100}
                    onValueChange={([v]) => updateClipSettings(projectId!, clipId!, { cropX: v })}
                    formatValue={(v) => `${v}%`}
                  />
                  <Slider
                    label="Position Y"
                    value={[settings.cropY]}
                    min={0}
                    max={100}
                    onValueChange={([v]) => updateClipSettings(projectId!, clipId!, { cropY: v })}
                    formatValue={(v) => `${v}%`}
                  />
                  <Slider
                    label="Zoom"
                    value={[settings.cropScale]}
                    min={1}
                    max={2}
                    step={0.1}
                    onValueChange={([v]) => updateClipSettings(projectId!, clipId!, { cropScale: v })}
                    formatValue={(v) => `${v}x`}
                  />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="style">
              <Card>
                <CardContent className="p-4 space-y-4">
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <Type className="h-4 w-4" /> Titre
                    </Label>
                    <Input
                      placeholder="Ajouter un titre..."
                      value={settings.title}
                      onChange={(e) =>
                        updateClipSettings(projectId!, clipId!, { title: e.target.value })
                      }
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label>Couleur texte</Label>
                      <div className="flex gap-2">
                        <input
                          type="color"
                          value={settings.subtitleColor}
                          onChange={(e) =>
                            updateClipSettings(projectId!, clipId!, { subtitleColor: e.target.value })
                          }
                          className="h-10 w-10 rounded cursor-pointer border border-border"
                        />
                        <Input
                          value={settings.subtitleColor}
                          onChange={(e) =>
                            updateClipSettings(projectId!, clipId!, { subtitleColor: e.target.value })
                          }
                          className="flex-1"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Fond sous-titres</Label>
                      <div className="flex gap-2">
                        <input
                          type="color"
                          value={settings.subtitleBgColor.slice(0, 7)}
                          onChange={(e) =>
                            updateClipSettings(projectId!, clipId!, {
                              subtitleBgColor: e.target.value + 'CC',
                            })
                          }
                          className="h-10 w-10 rounded cursor-pointer border border-border"
                        />
                        <Input
                          value={settings.subtitleBgColor}
                          onChange={(e) =>
                            updateClipSettings(projectId!, clipId!, { subtitleBgColor: e.target.value })
                          }
                          className="flex-1"
                        />
                      </div>
                    </div>
                  </div>

                  <Slider
                    label="Taille sous-titres"
                    value={[settings.subtitleFontSize]}
                    min={16}
                    max={36}
                    onValueChange={([v]) =>
                      updateClipSettings(projectId!, clipId!, { subtitleFontSize: v })
                    }
                    formatValue={(v) => `${v}px`}
                  />

                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <ImagePlus className="h-4 w-4" /> Logo / Filigrane
                    </Label>
                    <input
                      ref={watermarkRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) handleWatermark(file)
                      }}
                    />
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => watermarkRef.current?.click()}
                    >
                      {settings.watermarkUrl ? 'Changer le logo' : 'Ajouter un logo'}
                    </Button>
                    {settings.watermarkUrl && (
                      <>
                        <Slider
                          label="Opacité"
                          value={[settings.watermarkOpacity]}
                          min={0.1}
                          max={1}
                          step={0.1}
                          onValueChange={([v]) =>
                            updateClipSettings(projectId!, clipId!, { watermarkOpacity: v })
                          }
                          formatValue={(v) => `${Math.round(v * 100)}%`}
                        />
                        <div className="grid grid-cols-2 gap-2">
                          {(['top-left', 'top-right', 'bottom-left', 'bottom-right'] as const).map(
                            (pos) => (
                              <Button
                                key={pos}
                                variant={settings.watermarkPosition === pos ? 'default' : 'outline'}
                                size="sm"
                                onClick={() =>
                                  updateClipSettings(projectId!, clipId!, { watermarkPosition: pos })
                                }
                              >
                                {pos.replace('-', ' ')}
                              </Button>
                            ),
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="viral">
              <Card>
                <CardContent className="p-4">
                  <ViralityDetails score={clip.viralityScore} factors={clip.viralityFactors} />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          <Button
            variant="destructive"
            size="sm"
            className="w-full"
            onClick={() => {
              if (confirm('Supprimer ce clip ?')) {
                deleteClip(projectId!, clipId!)
                navigate(`/project/${projectId}`)
              }
            }}
          >
            <Trash2 className="h-4 w-4" />
            Supprimer le clip
          </Button>
        </div>
      </div>
    </div>
  )
}
