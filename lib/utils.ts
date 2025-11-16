// Utility functions for PreVett

export function calculatePreVettScore(data: {
  runway?: number
  headcountChange?: number
  riskFlags?: { severity: string }[]
  negativeSentiment?: number
}): number {
  let score = 100

  // Funding health (max -20 points)
  if (data.runway !== undefined) {
    if (data.runway < 12) score -= 15
    else if (data.runway < 18) score -= 8
  }

  // Headcount trend (max -25 points)
  if (data.headcountChange !== undefined) {
    if (data.headcountChange < -10) score -= 25
    else if (data.headcountChange < -5) score -= 15
    else if (data.headcountChange < 0) score -= 5
  }

  // Risk flags (max -30 points)
  if (data.riskFlags) {
    const highSeverityFlags = data.riskFlags.filter(f => f.severity === 'high').length
    const mediumSeverityFlags = data.riskFlags.filter(f => f.severity === 'medium').length
    score -= (highSeverityFlags * 15 + mediumSeverityFlags * 7)
  }

  // Sentiment (max -25 points)
  if (data.negativeSentiment !== undefined) {
    if (data.negativeSentiment > 30) score -= 25
    else if (data.negativeSentiment > 20) score -= 15
    else if (data.negativeSentiment > 10) score -= 8
  }

  return Math.max(0, Math.min(100, score))
}

export function formatCurrency(amount: number): string {
  if (amount >= 1_000_000_000) {
    return `$${(amount / 1_000_000_000).toFixed(1)}B`
  } else if (amount >= 1_000_000) {
    return `$${(amount / 1_000_000).toFixed(1)}M`
  } else if (amount >= 1_000) {
    return `$${(amount / 1_000).toFixed(1)}K`
  }
  return `$${amount}`
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-US').format(num)
}

export function getScoreColor(score: number): string {
  if (score >= 80) return 'text-green-600'
  if (score >= 60) return 'text-yellow-600'
  return 'text-red-600'
}

export function getScoreBgColor(score: number): string {
  if (score >= 80) return 'bg-green-100'
  if (score >= 60) return 'bg-yellow-100'
  return 'bg-red-100'
}

export function getSeverityColor(severity: 'low' | 'medium' | 'high'): string {
  switch (severity) {
    case 'high':
      return 'bg-red-100 text-red-800 border-red-200'
    case 'medium':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200'
    case 'low':
      return 'bg-blue-100 text-blue-800 border-blue-200'
  }
}

export function calculateRunway(
  totalFunding: number,
  employeeCount: number,
  averageSalary: number = 120000
): number {
  // Simple runway calculation: total funding / monthly burn
  const monthlyBurn = (employeeCount * averageSalary) / 12
  const runwayMonths = totalFunding / monthlyBurn
  return Math.round(runwayMonths)
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
