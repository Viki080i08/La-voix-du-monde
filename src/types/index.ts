export type ProjectStatus = 'importing' | 'processing' | 'ready' | 'error'
export type SourceType = 'youtube' | 'upload'

export interface SubtitleSegment {
  id: string
  start: number
  end: number
  text: string
}

export interface ClipSettings {
  duration: number
  trimStart: number
  trimEnd: number
  cropX: number
  cropY: number
  cropScale: number
  title: string
  subtitleColor: string
  subtitleBgColor: string
  subtitleFontSize: number
  watermarkUrl: string | null
  watermarkOpacity: number
  watermarkPosition: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
}

export interface Clip {
  id: string
  projectId: string
  name: string
  startTime: number
  endTime: number
  duration: number
  viralityScore: number
  viralityFactors: ViralityFactor[]
  highlightType: HighlightType
  thumbnailUrl: string | null
  subtitles: SubtitleSegment[]
  settings: ClipSettings
  exportedUrl: string | null
  createdAt: string
  updatedAt: string
}

export interface ViralityFactor {
  label: string
  score: number
  icon: string
}

export type HighlightType =
  | 'emotion'
  | 'humor'
  | 'highlight'
  | 'advice'
  | 'action'

export interface Project {
  id: string
  name: string
  status: ProjectStatus
  sourceType: SourceType
  sourceUrl: string | null
  youtubeId: string | null
  videoUrl: string | null
  videoFileName: string | null
  videoDuration: number
  thumbnailUrl: string | null
  clips: Clip[]
  processingStep: string
  processingProgress: number
  createdAt: string
  updatedAt: string
}

export interface ProcessingStep {
  id: string
  label: string
  description: string
}

export const DEFAULT_CLIP_SETTINGS: ClipSettings = {
  duration: 30,
  trimStart: 0,
  trimEnd: 30,
  cropX: 50,
  cropY: 50,
  cropScale: 1,
  title: '',
  subtitleColor: '#FFFFFF',
  subtitleBgColor: '#000000CC',
  subtitleFontSize: 24,
  watermarkUrl: null,
  watermarkOpacity: 0.7,
  watermarkPosition: 'bottom-right',
}

export const HIGHLIGHT_LABELS: Record<HighlightType, string> = {
  emotion: 'Émotion',
  humor: 'Humour',
  highlight: 'Moment fort',
  advice: 'Conseil',
  action: 'Action',
}

export const HIGHLIGHT_COLORS: Record<HighlightType, string> = {
  emotion: 'bg-pink-500/20 text-pink-400',
  humor: 'bg-yellow-500/20 text-yellow-400',
  highlight: 'bg-purple-500/20 text-purple-400',
  advice: 'bg-blue-500/20 text-blue-400',
  action: 'bg-green-500/20 text-green-400',
}
