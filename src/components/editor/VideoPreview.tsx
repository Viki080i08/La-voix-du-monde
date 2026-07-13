import { useRef, useEffect, useState, useCallback } from 'react'
import type { Clip, Project } from '@/types'
import { formatDuration } from '@/lib/utils'

interface VideoPreviewProps {
  project: Project
  clip: Clip
  currentTime?: number
  onTimeUpdate?: (time: number) => void
}

export function VideoPreview({ project, clip, currentTime, onTimeUpdate }: VideoPreviewProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [playing, setPlaying] = useState(false)
  const animRef = useRef<number>(0)

  const settings = clip.settings
  const activeSubtitle = clip.subtitles.find(
    (s) => currentTime !== undefined && currentTime >= s.start && currentTime < s.end,
  )

  const drawFrame = useCallback(() => {
    const video = videoRef.current
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!video || !canvas || !container) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const rect = container.getBoundingClientRect()
    const w = rect.width
    const h = rect.height
    canvas.width = w
    canvas.height = h

    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, w, h)

    if (video.readyState >= 2) {
      const vw = video.videoWidth
      const vh = video.videoHeight
      const targetRatio = 9 / 16

      let srcW: number, srcH: number, srcX: number, srcY: number

      if (vw / vh > targetRatio) {
        srcH = vh
        srcW = vh * targetRatio
        srcX = ((vw - srcW) * settings.cropX) / 100
        srcY = ((vh - srcH) * settings.cropY) / 100
      } else {
        srcW = vw
        srcH = vw / targetRatio
        srcX = ((vw - srcW) * settings.cropX) / 100
        srcY = ((vh - srcH) * settings.cropY) / 100
      }

      const scale = settings.cropScale
      srcW /= scale
      srcH /= scale
      srcX += (vw * (1 - 1 / scale)) / 2
      srcY += (vh * (1 - 1 / scale)) / 2

      ctx.drawImage(video, srcX, srcY, srcW, srcH, 0, 0, w, h)
    }

    if (settings.title) {
      ctx.fillStyle = 'rgba(0,0,0,0.5)'
      ctx.fillRect(0, 0, w, 50)
      ctx.fillStyle = '#fff'
      ctx.font = 'bold 18px Inter, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(settings.title, w / 2, 32)
    }

    const time = video.currentTime
    const subtitle = clip.subtitles.find((s) => time >= s.start && time < s.end)
    if (subtitle) {
      const fontSize = settings.subtitleFontSize * (w / 360)
      ctx.font = `bold ${fontSize}px Inter, sans-serif`
      const textW = ctx.measureText(subtitle.text).width
      const pad = 12
      const boxW = textW + pad * 2
      const boxH = fontSize + pad
      const boxX = (w - boxW) / 2
      const boxY = h - boxH - 40

      ctx.fillStyle = settings.subtitleBgColor
      const radius = 8
      ctx.beginPath()
      ctx.roundRect(boxX, boxY, boxW, boxH, radius)
      ctx.fill()

      ctx.fillStyle = settings.subtitleColor
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(subtitle.text, w / 2, boxY + boxH / 2)
    }

    if (settings.watermarkUrl) {
      const img = new Image()
      img.src = settings.watermarkUrl
      if (img.complete) {
        const wmSize = w * 0.15
        const margin = 12
        const positions = {
          'top-left': [margin, margin],
          'top-right': [w - wmSize - margin, margin],
          'bottom-left': [margin, h - wmSize - margin],
          'bottom-right': [w - wmSize - margin, h - wmSize - margin],
        }
        const [x, y] = positions[settings.watermarkPosition]
        ctx.globalAlpha = settings.watermarkOpacity
        ctx.drawImage(img, x, y, wmSize, wmSize)
        ctx.globalAlpha = 1
      }
    }
  }, [clip.subtitles, settings])

  useEffect(() => {
    const loop = () => {
      drawFrame()
      if (playing) animRef.current = requestAnimationFrame(loop)
    }
    if (playing) animRef.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(animRef.current)
  }, [playing, drawFrame])

  useEffect(() => {
    drawFrame()
  }, [settings, drawFrame])

  useEffect(() => {
    if (currentTime !== undefined && videoRef.current) {
      videoRef.current.currentTime = currentTime
      drawFrame()
    }
  }, [currentTime, drawFrame])

  const togglePlay = () => {
    const video = videoRef.current
    if (!video) return
    if (playing) {
      video.pause()
    } else {
      video.currentTime = settings.trimStart
      video.play()
    }
    setPlaying(!playing)
  }

  return (
    <div className="space-y-3">
      <div
        ref={containerRef}
        className="relative mx-auto aspect-[9/16] max-h-[70vh] w-full max-w-sm overflow-hidden rounded-xl bg-black cursor-pointer"
        onClick={togglePlay}
      >
        {project.videoUrl ? (
          <>
            <video
              ref={videoRef}
              src={project.videoUrl}
              className="hidden"
              onTimeUpdate={() => {
                const v = videoRef.current
                if (!v) return
                onTimeUpdate?.(v.currentTime)
                if (v.currentTime >= settings.trimEnd) {
                  v.pause()
                  setPlaying(false)
                }
              }}
              onLoadedData={drawFrame}
            />
            <canvas ref={canvasRef} className="h-full w-full object-contain" />
          </>
        ) : (
          <div className="flex h-full flex-col items-center justify-center bg-gradient-to-br from-violet-900/40 to-pink-900/40 p-6 text-center">
            {project.thumbnailUrl && (
              <img
                src={project.thumbnailUrl}
                alt=""
                className="absolute inset-0 h-full w-full object-cover opacity-40"
              />
            )}
            <div className="relative z-10">
              <p className="text-white/80 text-sm mb-2">Aperçu du clip</p>
              <p className="text-white font-medium">{clip.name}</p>
              <p className="text-white/60 text-xs mt-2">
                {formatDuration(clip.duration)} — 9:16
              </p>
              {activeSubtitle && (
                <div
                  className="mt-6 rounded-lg px-3 py-2 text-sm font-bold"
                  style={{
                    color: settings.subtitleColor,
                    backgroundColor: settings.subtitleBgColor,
                  }}
                >
                  {activeSubtitle.text}
                </div>
              )}
              {settings.title && (
                <p className="mt-4 text-white font-bold text-lg">{settings.title}</p>
              )}
            </div>
          </div>
        )}

        {!playing && project.videoUrl && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/20">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
              <svg className="h-8 w-8 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
