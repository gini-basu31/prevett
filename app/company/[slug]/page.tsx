'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { use } from 'react'
import { supabase } from '@/lib/supabase'
import type { Company, FundingRound, RiskFlag, SentimentData, PreVettScore, HeadcountHistory } from '@/lib/supabase'
import { formatCurrency, formatNumber, getScoreColor, getSeverityColor } from '@/lib/utils'
import PreVettScoreGauge from '@/components/PreVettScoreGauge'
import FundingChart from '@/components/FundingChart'
import HeadcountChart from '@/components/HeadcountChart'
import SentimentChart from '@/components/SentimentChart'

export default function CompanyPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = use(params)
  const [company, setCompany] = useState<Company | null>(null)
  const [fundingRounds, setFundingRounds] = useState<FundingRound[]>([])
  const [riskFlags, setRiskFlags] = useState<RiskFlag[]>([])
  const [sentiment, setSentiment] = useState<SentimentData | null>(null)
  const [prevettScore, setPrevettScore] = useState<PreVettScore | null>(null)
  const [headcountHistory, setHeadcountHistory] = useState<HeadcountHistory[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadCompanyData() {
      try {
        // Fetch company
        const { data: companyData, error: companyError } = await supabase
          .from('companies')
          .select('*')
          .eq('slug', resolvedParams.slug)
          .single()

        if (companyError) throw companyError
        setCompany(companyData)

        if (!companyData) return

        // Fetch funding rounds
        const { data: fundingData } = await supabase
          .from('funding_rounds')
          .select('*')
          .eq('company_id', companyData.id)
          .order('announced_date', { ascending: false })

        setFundingRounds(fundingData || [])

        // Fetch risk flags
        const { data: riskData } = await supabase
          .from('risk_flags')
          .select('*')
          .eq('company_id', companyData.id)
          .eq('is_active', true)
          .order('detected_date', { ascending: false })

        setRiskFlags(riskData || [])

        // Fetch latest sentiment
        const { data: sentimentData } = await supabase
          .from('sentiment_data')
          .select('*')
          .eq('company_id', companyData.id)
          .order('recorded_date', { ascending: false })
          .limit(1)
          .single()

        setSentiment(sentimentData)

        // Fetch latest PreVett score
        const { data: scoreData } = await supabase
          .from('prevett_scores')
          .select('*')
          .eq('company_id', companyData.id)
          .order('calculated_date', { ascending: false })
          .limit(1)
          .single()

        setPrevettScore(scoreData)

        // Fetch headcount history
        const { data: headcountData } = await supabase
          .from('headcount_history')
          .select('*')
          .eq('company_id', companyData.id)
          .order('recorded_date', { ascending: true })
          .limit(12)

        setHeadcountHistory(headcountData || [])

      } catch (error) {
        console.error('Error loading company data:', error)
      } finally {
        setLoading(false)
      }
    }

    loadCompanyData()
  }, [resolvedParams.slug])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading company data...</p>
        </div>
      </div>
    )
  }

  if (!company) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Company Not Found</h1>
          <Link href="/" className="text-blue-600 hover:underline">
            ← Back to search
          </Link>
        </div>
      </div>
    )
  }

  const totalFunding = fundingRounds.reduce((sum, round) => sum + round.amount_usd, 0)
  const latestValuation = fundingRounds[0]?.valuation_usd

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b bg-white">
        <div className="container mx-auto px-4 py-4">
          <Link href="/" className="text-blue-600 hover:underline flex items-center">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Search
          </Link>
        </div>
      </header>

      {/* Company Header */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">{company.name}</h1>
              {company.description && (
                <p className="text-lg text-gray-600 mb-4">{company.description}</p>
              )}
              <div className="flex items-center space-x-6 text-sm text-gray-500">
                {company.industry && <span>{company.industry}</span>}
                {company.founded_year && <span>Founded {company.founded_year}</span>}
                {company.headquarters && <span>{company.headquarters}</span>}
                {company.website && (
                  <a href={company.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                    Website →
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - PreVett Score */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm p-6 sticky top-4">
              <h2 className="text-xl font-bold mb-4">PreVett Score</h2>
              {prevettScore ? (
                <>
                  <PreVettScoreGauge score={prevettScore.score} />
                  <div className="mt-6 space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Funding Health</span>
                      <span className="font-semibold">{prevettScore.funding_score}/100</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Headcount Trend</span>
                      <span className="font-semibold">{prevettScore.headcount_score}/100</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Sentiment</span>
                      <span className="font-semibold">{prevettScore.sentiment_score}/100</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Risk Level</span>
                      <span className="font-semibold">{prevettScore.risk_score}/100</span>
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-gray-500">Score calculation in progress...</p>
              )}

              {/* Quick Stats */}
              <div className="mt-8 pt-6 border-t space-y-4">
                <div>
                  <div className="text-sm text-gray-500">Total Funding</div>
                  <div className="text-2xl font-bold">{formatCurrency(totalFunding)}</div>
                </div>
                {latestValuation && (
                  <div>
                    <div className="text-sm text-gray-500">Latest Valuation</div>
                    <div className="text-2xl font-bold">{formatCurrency(latestValuation)}</div>
                  </div>
                )}
                {company.employee_count && (
                  <div>
                    <div className="text-sm text-gray-500">Employees</div>
                    <div className="text-2xl font-bold">{formatNumber(company.employee_count)}</div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Detailed Data */}
          <div className="lg:col-span-2 space-y-6">
            {/* Risk Flags */}
            {riskFlags.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h2 className="text-xl font-bold mb-4">Risk Flags</h2>
                <div className="space-y-3">
                  {riskFlags.map((flag) => (
                    <div
                      key={flag.id}
                      className={`p-4 rounded-lg border ${getSeverityColor(flag.severity)}`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="font-semibold">{flag.title}</div>
                          {flag.description && (
                            <div className="text-sm mt-1 opacity-80">{flag.description}</div>
                          )}
                          <div className="text-xs mt-2 opacity-60">
                            Detected: {new Date(flag.detected_date).toLocaleDateString()}
                          </div>
                        </div>
                        <span className="text-xs font-semibold uppercase px-2 py-1 rounded">
                          {flag.severity}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Funding & Financials */}
            {fundingRounds.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h2 className="text-xl font-bold mb-4">Funding & Financials</h2>
                <FundingChart fundingRounds={fundingRounds} />
                <div className="mt-6">
                  <h3 className="font-semibold mb-3">Funding History</h3>
                  <div className="space-y-3">
                    {fundingRounds.map((round) => (
                      <div key={round.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div>
                          <div className="font-semibold">{round.round_type}</div>
                          {round.lead_investor && (
                            <div className="text-sm text-gray-500">Led by {round.lead_investor}</div>
                          )}
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-blue-600">{formatCurrency(round.amount_usd)}</div>
                          <div className="text-sm text-gray-500">
                            {new Date(round.announced_date).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Headcount Trends */}
            {headcountHistory.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h2 className="text-xl font-bold mb-4">Headcount Trends</h2>
                <HeadcountChart data={headcountHistory} />
              </div>
            )}

            {/* Employee Sentiment */}
            {sentiment && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h2 className="text-xl font-bold mb-4">Employee Sentiment</h2>
                <SentimentChart sentiment={sentiment} />
                <div className="mt-4 grid grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{sentiment.positive_percentage}%</div>
                    <div className="text-sm text-gray-600">Positive</div>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <div className="text-2xl font-bold text-gray-600">{sentiment.neutral_percentage}%</div>
                    <div className="text-sm text-gray-600">Neutral</div>
                  </div>
                  <div className="text-center p-4 bg-red-50 rounded-lg">
                    <div className="text-2xl font-bold text-red-600">{sentiment.negative_percentage}%</div>
                    <div className="text-sm text-gray-600">Negative</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
