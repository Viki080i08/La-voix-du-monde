import { create } from 'zustand'
import { v4 as uuidv4 } from 'uuid'
import type { Project, Clip, ClipSettings } from '@/types'
import { DEFAULT_CLIP_SETTINGS } from '@/types'
import { loadProjects, saveProjects, loadTheme, saveTheme } from '@/lib/storage'
import { analyzeVideo, getVideoDuration, getVideoObjectUrl } from '@/lib/ai-processor'
import { extractYouTubeId, getYouTubeThumbnail } from '@/lib/utils'

interface AppState {
  projects: Project[]
  theme: 'light' | 'dark'
  init: () => void
  toggleTheme: () => void
  createProjectFromUpload: (file: File) => Promise<string>
  createProjectFromYouTube: (url: string) => Promise<string>
  processProject: (projectId: string) => Promise<void>
  getProject: (id: string) => Project | undefined
  renameProject: (id: string, name: string) => void
  deleteProject: (id: string) => void
  duplicateProject: (id: string) => string | null
  updateClip: (projectId: string, clipId: string, updates: Partial<Clip>) => void
  updateClipSettings: (projectId: string, clipId: string, settings: Partial<ClipSettings>) => void
  deleteClip: (projectId: string, clipId: string) => void
}

function persist(projects: Project[]) {
  saveProjects(projects)
}

export const useAppStore = create<AppState>((set, get) => ({
  projects: [],
  theme: 'light',

  init: () => {
    const projects = loadProjects()
    const theme = loadTheme()
    document.documentElement.classList.toggle('dark', theme === 'dark')
    set({ projects, theme })
  },

  toggleTheme: () => {
    const theme = get().theme === 'light' ? 'dark' : 'light'
    document.documentElement.classList.toggle('dark', theme === 'dark')
    saveTheme(theme)
    set({ theme })
  },

  createProjectFromUpload: async (file: File) => {
    const id = uuidv4()
    const videoUrl = getVideoObjectUrl(file)
    const duration = await getVideoDuration(file)
    const name = file.name.replace(/\.[^.]+$/, '')

    const project: Project = {
      id,
      name,
      status: 'importing',
      sourceType: 'upload',
      sourceUrl: null,
      youtubeId: null,
      videoUrl,
      videoFileName: file.name,
      videoDuration: duration,
      thumbnailUrl: null,
      clips: [],
      processingStep: '',
      processingProgress: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    const projects = [...get().projects, project]
    persist(projects)
    set({ projects })
    return id
  },

  createProjectFromYouTube: async (url: string) => {
    const youtubeId = extractYouTubeId(url)
    if (!youtubeId) throw new Error('URL YouTube invalide')

    const id = uuidv4()
    const thumbnailUrl = getYouTubeThumbnail(youtubeId)

    const project: Project = {
      id,
      name: `YouTube — ${youtubeId}`,
      status: 'importing',
      sourceType: 'youtube',
      sourceUrl: url,
      youtubeId,
      videoUrl: null,
      videoFileName: null,
      videoDuration: randomDuration(),
      thumbnailUrl,
      clips: [],
      processingStep: '',
      processingProgress: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    const projects = [...get().projects, project]
    persist(projects)
    set({ projects })
    return id
  },

  processProject: async (projectId: string) => {
    const projects = get().projects
    const idx = projects.findIndex((p) => p.id === projectId)
    if (idx === -1) return

    const project = { ...projects[idx], status: 'processing' as const }
    const updated = [...projects]
    updated[idx] = project
    persist(updated)
    set({ projects: updated })

    const clips = await analyzeVideo(project.videoDuration, (step, progress) => {
      const current = get().projects.map((p) =>
        p.id === projectId
          ? { ...p, processingStep: step, processingProgress: Math.round(progress) }
          : p,
      )
      persist(current)
      set({ projects: current })
    })

    const generatedClips: Clip[] = clips.map((c) => ({
      id: uuidv4(),
      projectId,
      name: c.name,
      startTime: c.startTime,
      endTime: c.startTime + c.duration,
      duration: c.duration,
      viralityScore: c.viralityScore,
      viralityFactors: c.viralityFactors,
      highlightType: c.highlightType,
      thumbnailUrl: project.thumbnailUrl,
      subtitles: c.subtitles,
      settings: {
        ...DEFAULT_CLIP_SETTINGS,
        duration: c.duration,
        trimStart: c.startTime,
        trimEnd: c.startTime + c.duration,
      },
      exportedUrl: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }))

    const final = get().projects.map((p) =>
      p.id === projectId
        ? {
            ...p,
            status: 'ready' as const,
            clips: generatedClips,
            processingProgress: 100,
            processingStep: 'Terminé',
            updatedAt: new Date().toISOString(),
          }
        : p,
    )
    persist(final)
    set({ projects: final })
  },

  getProject: (id: string) => get().projects.find((p) => p.id === id),

  renameProject: (id: string, name: string) => {
    const projects = get().projects.map((p) =>
      p.id === id ? { ...p, name, updatedAt: new Date().toISOString() } : p,
    )
    persist(projects)
    set({ projects })
  },

  deleteProject: (id: string) => {
    const project = get().projects.find((p) => p.id === id)
    if (project?.videoUrl) URL.revokeObjectURL(project.videoUrl)
    const projects = get().projects.filter((p) => p.id !== id)
    persist(projects)
    set({ projects })
  },

  duplicateProject: (id: string) => {
    const original = get().projects.find((p) => p.id === id)
    if (!original) return null
    const newId = uuidv4()
    const duplicate: Project = {
      ...original,
      id: newId,
      name: `${original.name} (copie)`,
      clips: original.clips.map((c) => ({ ...c, id: uuidv4(), projectId: newId })),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    const projects = [...get().projects, duplicate]
    persist(projects)
    set({ projects })
    return newId
  },

  updateClip: (projectId: string, clipId: string, updates: Partial<Clip>) => {
    const projects = get().projects.map((p) =>
      p.id === projectId
        ? {
            ...p,
            clips: p.clips.map((c) =>
              c.id === clipId ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c,
            ),
            updatedAt: new Date().toISOString(),
          }
        : p,
    )
    persist(projects)
    set({ projects })
  },

  updateClipSettings: (projectId: string, clipId: string, settings: Partial<ClipSettings>) => {
    const projects = get().projects.map((p) =>
      p.id === projectId
        ? {
            ...p,
            clips: p.clips.map((c) =>
              c.id === clipId
                ? {
                    ...c,
                    settings: { ...c.settings, ...settings },
                    updatedAt: new Date().toISOString(),
                  }
                : c,
            ),
            updatedAt: new Date().toISOString(),
          }
        : p,
    )
    persist(projects)
    set({ projects })
  },

  deleteClip: (projectId: string, clipId: string) => {
    const projects = get().projects.map((p) =>
      p.id === projectId
        ? {
            ...p,
            clips: p.clips.filter((c) => c.id !== clipId),
            updatedAt: new Date().toISOString(),
          }
        : p,
    )
    persist(projects)
    set({ projects })
  },
}))

function randomDuration(): number {
  return Math.floor(Math.random() * 600) + 300
}
