'use client'

import { useEffect, useRef } from 'react'
import { getScoreColor } from '@/lib/utils'

interface PreVettScoreGaugeProps {
  score: number
}

export default function PreVettScoreGauge({ score }: PreVettScoreGaugeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const centerX = canvas.width / 2
    const centerY = canvas.height / 2
    const radius = 80

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Background circle
    ctx.beginPath()
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI)
    ctx.strokeStyle = '#e5e7eb'
    ctx.lineWidth = 12
    ctx.stroke()

    // Score arc
    const scoreAngle = (score / 100) * 2 * Math.PI
    const startAngle = -Math.PI / 2

    ctx.beginPath()
    ctx.arc(centerX, centerY, radius, startAngle, startAngle + scoreAngle)

    // Color based on score
    let color
    if (score >= 80) color = '#10b981' // green
    else if (score >= 60) color = '#f59e0b' // yellow
    else color = '#ef4444' // red

    ctx.strokeStyle = color
    ctx.lineWidth = 12
    ctx.lineCap = 'round'
    ctx.stroke()

  }, [score])

  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={200}
          height={200}
          className="block"
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className={`text-5xl font-bold ${getScoreColor(score)}`}>
            {score}
          </div>
          <div className="text-sm text-gray-500">out of 100</div>
        </div>
      </div>
      <div className="mt-4 text-center">
        <div className="text-sm text-gray-600">
          {score >= 80 && '✅ Strong Signal'}
          {score >= 60 && score < 80 && '⚠️ Moderate Risk'}
          {score < 60 && '🚨 High Risk'}
        </div>
      </div>
    </div>
  )
}
