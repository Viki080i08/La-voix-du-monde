import type { SubtitleSegment, HighlightType, ViralityFactor } from '@/types'

const MOCK_TRANSCRIPTS = [
  "Vous ne croirez jamais ce qui s'est passé ensuite...",
  "Le secret que personne ne vous dit sur le succès",
  "Cette technique a changé ma vie complètement",
  "Attention, ce conseil va vous surprendre",
  "Regardez bien, c'est le moment clé",
  "La réaction était totalement inattendue",
  "Voici exactement comment j'ai fait",
  "Ne faites surtout pas cette erreur",
  "Le résultat final est incroyable",
  "C'est maintenant ou jamais pour agir",
]

const HIGHLIGHT_TYPES: HighlightType[] = ['emotion', 'humor', 'highlight', 'advice', 'action']

function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function generateSubtitles(start: number, duration: number): SubtitleSegment[] {
  const segments: SubtitleSegment[] = []
  const segmentCount = Math.ceil(duration / 4)
  let current = start

  for (let i = 0; i < segmentCount; i++) {
    const segDuration = Math.min(4, start + duration - current)
    if (segDuration <= 0) break
    segments.push({
      id: `sub-${Date.now()}-${i}`,
      start: current,
      end: current + segDuration,
      text: MOCK_TRANSCRIPTS[i % MOCK_TRANSCRIPTS.length],
    })
    current += segDuration
  }
  return segments
}

function calculateVirality(type: HighlightType, duration: number): { score: number; factors: ViralityFactor[] } {
  const baseScores: Record<HighlightType, number> = {
    emotion: 78,
    humor: 85,
    highlight: 72,
    advice: 68,
    action: 74,
  }

  const score = Math.min(99, baseScores[type] + randomBetween(-8, 12) + (duration <= 30 ? 5 : 0))

  const factors: ViralityFactor[] = [
    { label: 'Accroche', score: randomBetween(60, 95), icon: 'hook' },
    { label: 'Rétention', score: randomBetween(55, 90), icon: 'retention' },
    { label: 'Émotion', score: randomBetween(50, 95), icon: 'emotion' },
    { label: 'Tendance', score: randomBetween(45, 88), icon: 'trend' },
  ]

  return { score, factors }
}

export interface GeneratedClip {
  startTime: number
  duration: number
  highlightType: HighlightType
  name: string
  subtitles: SubtitleSegment[]
  viralityScore: number
  viralityFactors: ViralityFactor[]
}

export async function analyzeVideo(
  videoDuration: number,
  onProgress: (step: string, progress: number) => void,
): Promise<GeneratedClip[]> {
  const steps = [
  { label: 'Téléchargement de la vidéo', duration: 800 },
  { label: 'Extraction audio', duration: 600 },
  { label: 'Transcription IA', duration: 1200 },
  { label: 'Analyse des émotions', duration: 900 },
  { label: 'Détection des moments forts', duration: 1000 },
  { label: 'Génération des clips', duration: 700 },
  ]

  let progress = 0
  const stepSize = 100 / steps.length

  for (const step of steps) {
    onProgress(step.label, progress)
    await new Promise((r) => setTimeout(r, step.duration))
    progress += stepSize
    onProgress(step.label, progress)
  }

  const clipCount = Math.min(5, Math.max(3, Math.floor(videoDuration / 120)))
  const clips: GeneratedClip[] = []
  const usedRanges: Array<[number, number]> = []

  for (let i = 0; i < clipCount; i++) {
    const duration = randomBetween(15, 60)
    let startTime: number
    let attempts = 0

    do {
      startTime = randomBetween(0, Math.max(0, videoDuration - duration - 10))
      attempts++
    } while (
      attempts < 20 &&
      usedRanges.some(([s, e]) => startTime < e && startTime + duration > s)
    )

    usedRanges.push([startTime, startTime + duration])
    const type = HIGHLIGHT_TYPES[i % HIGHLIGHT_TYPES.length]
    const { score, factors } = calculateVirality(type, duration)

    clips.push({
      startTime,
      duration,
      highlightType: type,
      name: `Clip ${i + 1} — ${type === 'humor' ? 'Moment drôle' : type === 'emotion' ? 'Émotion forte' : type === 'advice' ? 'Conseil clé' : type === 'action' ? 'Action intense' : 'Passage marquant'}`,
      subtitles: generateSubtitles(startTime, duration),
      viralityScore: score,
      viralityFactors: factors,
    })
  }

  onProgress('Terminé', 100)
  return clips.sort((a, b) => b.viralityScore - a.viralityScore)
}

export function getVideoDuration(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video')
    video.preload = 'metadata'
    video.onloadedmetadata = () => {
      URL.revokeObjectURL(video.src)
      resolve(video.duration)
    }
    video.onerror = () => {
      URL.revokeObjectURL(video.src)
      reject(new Error('Impossible de lire la vidéo'))
    }
    video.src = URL.createObjectURL(file)
  })
}

export function getVideoObjectUrl(file: File): string {
  return URL.createObjectURL(file)
}
