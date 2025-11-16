-- PreVett Database Schema
-- Run this in your Supabase SQL Editor

-- Companies Table
CREATE TABLE companies (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    website TEXT,
    logo_url TEXT,
    industry TEXT,
    founded_year INTEGER,
    headquarters TEXT,
    employee_count INTEGER,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Funding Rounds Table
CREATE TABLE funding_rounds (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    round_type TEXT NOT NULL, -- Seed, Series A, Series B, etc.
    amount_usd BIGINT NOT NULL,
    valuation_usd BIGINT,
    announced_date DATE NOT NULL,
    lead_investor TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Investors Table
CREATE TABLE investors (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    type TEXT, -- VC, Angel, Corporate, etc.
    website TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Company Investors Junction Table
CREATE TABLE company_investors (
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    investor_id UUID REFERENCES investors(id) ON DELETE CASCADE,
    funding_round_id UUID REFERENCES funding_rounds(id) ON DELETE CASCADE,
    PRIMARY KEY (company_id, investor_id, funding_round_id)
);

-- Headcount History Table
CREATE TABLE headcount_history (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    employee_count INTEGER NOT NULL,
    recorded_date DATE NOT NULL,
    source TEXT, -- linkedin, manual, etc.
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(company_id, recorded_date)
);

-- Layoff Events Table
CREATE TABLE layoff_events (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    employees_affected INTEGER,
    percentage_of_workforce DECIMAL(5,2),
    announced_date DATE NOT NULL,
    reason TEXT,
    source_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Sentiment Data Table (from Glassdoor, Blind, etc.)
CREATE TABLE sentiment_data (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    source TEXT NOT NULL, -- glassdoor, blind, reddit
    overall_rating DECIMAL(3,2),
    positive_percentage INTEGER,
    neutral_percentage INTEGER,
    negative_percentage INTEGER,
    total_reviews INTEGER,
    recorded_date DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(company_id, source, recorded_date)
);

-- Risk Flags Table
CREATE TABLE risk_flags (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    flag_type TEXT NOT NULL, -- layoff, funding_gap, leadership_change, etc.
    severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high')),
    title TEXT NOT NULL,
    description TEXT,
    detected_date DATE NOT NULL,
    source_url TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- PreVett Scores Table (historical tracking)
CREATE TABLE prevett_scores (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    score INTEGER NOT NULL CHECK (score >= 0 AND score <= 100),
    funding_score INTEGER,
    headcount_score INTEGER,
    sentiment_score INTEGER,
    risk_score INTEGER,
    calculated_date DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(company_id, calculated_date)
);

-- Indexes for performance
CREATE INDEX idx_companies_slug ON companies(slug);
CREATE INDEX idx_funding_rounds_company ON funding_rounds(company_id);
CREATE INDEX idx_headcount_history_company ON headcount_history(company_id);
CREATE INDEX idx_layoff_events_company ON layoff_events(company_id);
CREATE INDEX idx_sentiment_data_company ON sentiment_data(company_id);
CREATE INDEX idx_risk_flags_company ON risk_flags(company_id);
CREATE INDEX idx_prevett_scores_company ON prevett_scores(company_id);

-- Enable Row Level Security (RLS)
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE funding_rounds ENABLE ROW LEVEL SECURITY;
ALTER TABLE investors ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_investors ENABLE ROW LEVEL SECURITY;
ALTER TABLE headcount_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE layoff_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE sentiment_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE risk_flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE prevett_scores ENABLE ROW LEVEL SECURITY;

-- Public read access policies (adjust based on your needs)
CREATE POLICY "Allow public read access on companies"
    ON companies FOR SELECT
    USING (true);

CREATE POLICY "Allow public read access on funding_rounds"
    ON funding_rounds FOR SELECT
    USING (true);

CREATE POLICY "Allow public read access on investors"
    ON investors FOR SELECT
    USING (true);

CREATE POLICY "Allow public read access on company_investors"
    ON company_investors FOR SELECT
    USING (true);

CREATE POLICY "Allow public read access on headcount_history"
    ON headcount_history FOR SELECT
    USING (true);

CREATE POLICY "Allow public read access on layoff_events"
    ON layoff_events FOR SELECT
    USING (true);

CREATE POLICY "Allow public read access on sentiment_data"
    ON sentiment_data FOR SELECT
    USING (true);

CREATE POLICY "Allow public read access on risk_flags"
    ON risk_flags FOR SELECT
    USING (true);

CREATE POLICY "Allow public read access on prevett_scores"
    ON prevett_scores FOR SELECT
    USING (true);
