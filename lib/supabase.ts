import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Type definitions for our database tables
export interface Company {
  id: string
  name: string
  slug: string
  description: string | null
  website: string | null
  logo_url: string | null
  industry: string | null
  founded_year: number | null
  headquarters: string | null
  employee_count: number | null
  last_updated: string
  created_at: string
}

export interface FundingRound {
  id: string
  company_id: string
  round_type: string
  amount_usd: number
  valuation_usd: number | null
  announced_date: string
  lead_investor: string | null
  created_at: string
}

export interface HeadcountHistory {
  id: string
  company_id: string
  employee_count: number
  recorded_date: string
  source: string | null
  created_at: string
}

export interface LayoffEvent {
  id: string
  company_id: string
  employees_affected: number | null
  percentage_of_workforce: number | null
  announced_date: string
  reason: string | null
  source_url: string | null
  created_at: string
}

export interface SentimentData {
  id: string
  company_id: string
  source: string
  overall_rating: number | null
  positive_percentage: number | null
  neutral_percentage: number | null
  negative_percentage: number | null
  total_reviews: number | null
  recorded_date: string
  created_at: string
}

export interface RiskFlag {
  id: string
  company_id: string
  flag_type: string
  severity: 'low' | 'medium' | 'high'
  title: string
  description: string | null
  detected_date: string
  source_url: string | null
  is_active: boolean
  created_at: string
}

export interface PreVettScore {
  id: string
  company_id: string
  score: number
  funding_score: number | null
  headcount_score: number | null
  sentiment_score: number | null
  risk_score: number | null
  calculated_date: string
  created_at: string
}
