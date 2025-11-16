'use client'

import { useEffect, useRef } from 'react'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js'
import { Bar } from 'react-chartjs-2'
import type { FundingRound } from '@/lib/supabase'
import { formatCurrency } from '@/lib/utils'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

interface FundingChartProps {
  fundingRounds: FundingRound[]
}

export default function FundingChart({ fundingRounds }: FundingChartProps) {
  // Sort by date and prepare data
  const sortedRounds = [...fundingRounds].sort(
    (a, b) => new Date(a.announced_date).getTime() - new Date(b.announced_date).getTime()
  )

  const data = {
    labels: sortedRounds.map(round =>
      `${round.round_type} (${new Date(round.announced_date).getFullYear()})`
    ),
    datasets: [
      {
        label: 'Funding Amount',
        data: sortedRounds.map(round => round.amount_usd / 1_000_000), // Convert to millions
        backgroundColor: 'rgba(59, 130, 246, 0.8)',
        borderColor: 'rgb(59, 130, 246)',
        borderWidth: 1,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: function(context: any) {
            return formatCurrency(context.raw * 1_000_000)
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function(value: any) {
            return '$' + value + 'M'
          }
        }
      }
    }
  }

  return (
    <div className="h-64">
      <Bar data={data} options={options} />
    </div>
  )
}
