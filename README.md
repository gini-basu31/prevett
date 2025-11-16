# PreVett

**Research company health before you join.** PreVett aggregates funding data, layoff signals, employee sentiment, and risk flags to help job seekers make informed decisions about their next role.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- Python 3.9+ (for scrapers)
- Supabase account (free tier works)

### 1. Clone and Install

```bash
git clone https://github.com/YOUR_USERNAME/prevett.git
cd prevett
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. In the SQL Editor, run the schema from `database/schema.sql`
3. Get your credentials from Settings → API

### 3. Configure Environment

```bash
cp .env.example .env.local
```

Edit `.env.local` and add your Supabase credentials:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Seed Sample Data

```bash
cd scrapers
pip install -r requirements.txt
python seed_data.py
```

### 5. Run Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## 📊 Features

- **PreVett Score** - 0-100 rating based on funding health, headcount trends, sentiment, and risk flags
- **Funding & Runway** - Track total funding, burn rate estimates, and projected runway
- **Headcount Trends** - 12-month employee count tracking to spot growth or layoff patterns
- **Employee Sentiment** - Aggregated ratings from Glassdoor, Blind, and other sources
- **Risk Flags** - Early warning system for layoffs, leadership changes, funding gaps

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, React, TailwindCSS, Chart.js
- **Backend**: Next.js API Routes, Supabase (PostgreSQL)
- **Scrapers**: Python, BeautifulSoup, Pandas
- **Hosting**: Vercel (frontend), Supabase (database)

## 📁 Project Structure

```
prevett/
├── app/                      # Next.js app directory
│   ├── page.tsx             # Landing page with search
│   └── company/[slug]/      # Company dashboard
├── components/              # React components
│   ├── PreVettScoreGauge.tsx
│   ├── FundingChart.tsx
│   ├── HeadcountChart.tsx
│   └── SentimentChart.tsx
├── lib/                     # Utilities and configs
│   ├── supabase.ts         # Supabase client and types
│   └── utils.ts            # Helper functions
├── scrapers/               # Python data collection
│   ├── seed_data.py       # Initial database seeding
│   ├── layoffs_scraper.py # Layoff data collection
│   └── requirements.txt   # Python dependencies
└── database/
    └── schema.sql         # PostgreSQL schema
```

## 🔄 Data Collection

### Manual Seeding

```bash
cd scrapers
python seed_data.py
```

### Scrapers (WIP)

```bash
# Layoffs data
python layoffs_scraper.py

# More scrapers coming soon:
# - crunchbase_scraper.py (funding data)
# - linkedin_scraper.py (headcount)
# - glassdoor_scraper.py (sentiment)
```

## 🚢 Deployment

### Deploy to Vercel

```bash
npm install -g vercel
vercel
```

Follow the prompts to connect your GitHub repo and set environment variables.

### Schedule Scrapers

For production, set up scheduled jobs:
- **Vercel Cron** (easiest for simple schedules)
- **GitHub Actions** (run scrapers on schedule)
- **Supabase Edge Functions** (run on database triggers)

## 📈 Roadmap

### Phase 1: MVP (Weeks 1-4) ✅
- [x] Core database schema
- [x] Search and company dashboard
- [x] PreVett score calculation
- [x] Funding and headcount visualization

### Phase 2: Data Pipeline (Weeks 5-8)
- [ ] Automated scrapers for layoffs.fyi
- [ ] LinkedIn headcount tracking
- [ ] Glassdoor sentiment aggregation
- [ ] Crunchbase funding updates

### Phase 3: User Features (Weeks 9-12)
- [ ] User accounts and saved companies
- [ ] Email alerts when scores change
- [ ] Company comparison view
- [ ] Export reports

### Phase 4: Monetization (Months 4-6)
- [ ] Free tier (5 searches/month)
- [ ] Pro tier ($9.99/month)
- [ ] Premium tier ($29.99/month)
- [ ] Company profiles for employers

## 🤝 Contributing

Contributions welcome! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

MIT License - see LICENSE file for details

## 🆘 Need Help?

- **Documentation**: Check `/docs` folder
- **Issues**: [GitHub Issues](https://github.com/YOUR_USERNAME/prevett/issues)
- **Discussions**: [GitHub Discussions](https://github.com/YOUR_USERNAME/prevett/discussions)

## ⚠️ Disclaimer

PreVett aggregates publicly available data for informational purposes. Always conduct your own research before making career decisions. Data accuracy is not guaranteed.

---

Built with ❤️ to help job seekers make better decisions.
