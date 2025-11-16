# Getting Started with PreVett

This guide will walk you through setting up PreVett from scratch. As a data engineer, you'll find this straightforward!

## Step 1: Initial Setup (5 minutes)

### Install Dependencies

```bash
# Install Node.js dependencies
npm install

# Install Python dependencies for scrapers
cd scrapers
pip install -r requirements.txt
cd ..
```

## Step 2: Set Up Supabase (10 minutes)

### Create Project

1. Go to [supabase.com](https://supabase.com)
2. Click "New Project"
3. Choose a name: "prevett"
4. Set a database password (save it!)
5. Select region closest to you
6. Click "Create new project"

### Run Database Schema

1. In Supabase dashboard, go to "SQL Editor"
2. Click "New Query"
3. Copy the entire contents of `database/schema.sql`
4. Paste and click "Run"
5. You should see "Success. No rows returned"

### Get API Credentials

1. Go to Settings → API
2. Copy "Project URL"
3. Copy "anon public" key
4. Keep these for next step

## Step 3: Environment Setup (2 minutes)

```bash
# Copy the example env file
cp .env.example .env.local

# Edit .env.local with your favorite editor
nano .env.local  # or vim, vscode, etc.
```

Paste your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

## Step 4: Seed Sample Data (3 minutes)

```bash
cd scrapers
python seed_data.py
```

You should see:

```
==================================================
PreVett Database Seeding
==================================================
Seeding companies...
✅ Added Aether Labs
✅ Added NeuralFox
✅ Added BytePeak
✅ Added FinMate
✅ Added Orbitly

... (more output)

==================================================
✅ Seeding complete!
==================================================
```

## Step 5: Run Development Server (1 minute)

```bash
# From project root
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## Step 6: Test the App (2 minutes)

1. You should see the PreVett landing page
2. In the search bar, type "Aether"
3. Click on "Aether Labs"
4. You should see:
   - PreVett Score: 84/100
   - Funding rounds chart
   - Headcount trends
   - Sentiment data
   - Risk flags

## Step 7: Deploy to Vercel (Optional, 5 minutes)

```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy
vercel
```

Follow the prompts:

- Set up and deploy? **Yes**
- Which scope? **Your account**
- Link to existing project? **No**
- What's your project's name? **prevett**
- In which directory is your code? **./
**- Want to modify settings? **No**

Then add environment variables in Vercel dashboard:

1. Go to project settings
2. Environment Variables
3. Add `NEXT_PUBLIC_SUPABASE_URL`
4. Add `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Redeploy

## Understanding the Code Structure

### Frontend (Next.js/React)

```
app/
├── page.tsx                 # Landing page with search
├── layout.tsx              # Root layout (header, fonts)
├── globals.css             # Global styles
└── company/[slug]/
    └── page.tsx           # Company dashboard (dynamic route)
```

**Key Points:**
- Using Next.js 14 App Router (newer, simpler than Pages Router)
- `[slug]` is a dynamic route - matches any company name
- Search is client-side for now (can move to server later)

### Components

```
components/
├── PreVettScoreGauge.tsx   # Circular score gauge with canvas
├── FundingChart.tsx        # Bar chart for funding rounds
├── HeadcountChart.tsx      # Line chart for employee growth
└── SentimentChart.tsx      # Bar chart for sentiment
```

**Key Points:**
- All use Chart.js (familiar if you've used matplotlib)
- Client components (need interactivity)
- Could optimize by making some server components later

### Database (Supabase/PostgreSQL)

```
database/
└── schema.sql              # Full database schema
```

**Tables:**
- `companies` - Core company data
- `funding_rounds` - Funding history
- `headcount_history` - Employee count over time
- `sentiment_data` - Glassdoor/Blind ratings
- `risk_flags` - Warning signals
- `prevett_scores` - Calculated scores (historical)

**Key Points:**
- Normalized schema (proper foreign keys)
- Row Level Security (RLS) enabled
- Indexes on all foreign keys
- Public read access for now (can add auth later)

### Utilities

```
lib/
├── supabase.ts             # Supabase client + TypeScript types
└── utils.ts                # Helper functions (formatting, scoring)
```

**Key Function:**
```typescript
calculatePreVettScore(data: {...}): number
```

This is the core algorithm. Currently simple weighted average. You can make it more sophisticated:

- Machine learning model trained on historical data
- Different weights per industry
- Time-decay for older signals
- Predicted future scores

### Scrapers (Python)

```
scrapers/
├── seed_data.py           # Sample data (run this first)
├── layoffs_scraper.py     # Template for layoffs.fyi
├── config.py              # Scraper configuration
└── requirements.txt       # Python dependencies
```

**Your Next Steps for Scrapers:**

As a data engineer, you'll want to build these out:

1. **layoffs.fyi scraper**
   - They have a simple table structure
   - Scrape daily, update `layoff_events` table
   - Create risk flags automatically

2. **LinkedIn headcount** (tricky, may need proxy)
   - Company page shows employee count
   - Track weekly
   - Calculate % change

3. **Glassdoor ratings**
   - Public API or scrape reviews page
   - Aggregate sentiment
   - Update monthly

4. **Crunchbase funding**
   - Has API (paid) or scrape company pages
   - Check for new rounds weekly
   - Update `funding_rounds` table

## Common Tasks

### Add a New Company

```python
from supabase import create_client
import os

supabase = create_client(
    os.getenv('NEXT_PUBLIC_SUPABASE_URL'),
    os.getenv('NEXT_PUBLIC_SUPABASE_ANON_KEY')
)

supabase.table('companies').insert({
    'name': 'Acme Corp',
    'slug': 'acme-corp',
    'description': 'Widget manufacturing',
    'industry': 'Manufacturing',
    'employee_count': 500
}).execute()
```

### Update PreVett Score

```python
# Fetch company data
company = supabase.table('companies').select('*').eq('slug', 'acme-corp').single().execute()

# Calculate score (use utils.ts logic or write Python version)
score = calculate_score(...)  # Your implementation

# Insert new score
supabase.table('prevett_scores').insert({
    'company_id': company.data['id'],
    'score': score,
    'calculated_date': datetime.now().strftime('%Y-%m-%d')
}).execute()
```

### Run Scrapers on Schedule

#### Option 1: Cron (simplest)

```bash
crontab -e

# Add this line (daily at 2am):
0 2 * * * cd /path/to/prevett/scrapers && python layoffs_scraper.py
```

#### Option 2: GitHub Actions

```yaml
# .github/workflows/scrape.yml
name: Daily Scraping
on:
  schedule:
    - cron: '0 2 * * *'  # Daily at 2am UTC

jobs:
  scrape:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Run scrapers
        run: |
          cd scrapers
          pip install -r requirements.txt
          python layoffs_scraper.py
```

## Next Steps

1. **Validate with real users**
   - Share with 10 friends job searching
   - Watch them use it
   - Note where they get confused

2. **Add more companies**
   - Start with top 100 YC companies
   - Add companies from your network
   - Focus on actively hiring companies

3. **Build real scrapers**
   - Start with layoffs.fyi (easiest)
   - Add Crunchbase next
   - LinkedIn last (hardest due to scraping restrictions)

4. **Improve the algorithm**
   - The `calculatePreVettScore` function is basic
   - Add more signals (burn rate, investor quality)
   - Weight factors based on user feedback

5. **Add user features**
   - Save favorite companies
   - Email alerts when scores change
   - Compare multiple companies side-by-side

## Troubleshooting

### "Cannot find module '@supabase/supabase-js'"

```bash
npm install
```

### "Error connecting to Supabase"

Check `.env.local`:
- Correct URL format: `https://xxx.supabase.co`
- Correct anon key (long string starting with `eyJ...`)
- File is named `.env.local` not `.env`

### "No companies found" in search

Run seed script:
```bash
cd scrapers
python seed_data.py
```

### Scrapers not working

Check Python version:
```bash
python --version  # Should be 3.9+
```

Install dependencies:
```bash
cd scrapers
pip install -r requirements.txt
```

## Questions?

As a data engineer, you probably have questions about:

- **Database optimization**: Add indexes, materialized views, etc.
- **ETL pipelines**: Use Airflow, Prefect, or simple cron?
- **Data validation**: Add great_expectations or similar
- **Monitoring**: Set up error tracking and data quality checks

Feel free to customize this to your workflow. The codebase is designed to be hackable!

---

**Ready to launch?** Follow the README.md for deployment instructions.
