import { TrendingUp } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ViralityBadgeProps {
  score: number
  size?: 'sm' | 'md' | 'lg'
  showLabel?: boolean
}

function getScoreColor(score: number): string {
  if (score >= 80) return 'from-green-500 to-emerald-400'
  if (score >= 60) return 'from-yellow-500 to-amber-400'
  return 'from-orange-500 to-red-400'
}

export function ViralityBadge({ score, size = 'md', showLabel = true }: ViralityBadgeProps) {
  const sizeClasses = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-12 w-12 text-sm',
    lg: 'h-16 w-16 text-lg',
  }

  return (
    <div className="flex flex-col items-center gap-1">
      <div
        className={cn(
          'rounded-full bg-gradient-to-br flex items-center justify-center font-bold text-white shadow-lg',
          getScoreColor(score),
          sizeClasses[size],
        )}
      >
        {score}
      </div>
      {showLabel && size !== 'sm' && (
        <span className="text-xs text-muted-foreground flex items-center gap-0.5">
          <TrendingUp className="h-3 w-3" />
          Viralité
        </span>
      )}
    </div>
  )
}

interface ViralityDetailsProps {
  score: number
  factors: Array<{ label: string; score: number }>
}

export function ViralityDetails({ score, factors }: ViralityDetailsProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <ViralityBadge score={score} size="lg" showLabel={false} />
        <div>
          <p className="font-semibold">Score de viralité estimé</p>
          <p className="text-sm text-muted-foreground">
            {score >= 80
              ? 'Excellent potentiel viral'
              : score >= 60
                ? 'Bon potentiel'
                : 'Potentiel modéré'}
          </p>
        </div>
      </div>
      <div className="space-y-2">
        {factors.map((f) => (
          <div key={f.label} className="space-y-1">
            <div className="flex justify-between text-sm">
              <span>{f.label}</span>
              <span className="font-medium">{f.score}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-600 to-pink-500 transition-all"
                style={{ width: `${f.score}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
