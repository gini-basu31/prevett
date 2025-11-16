"""
Seed the database with sample companies
Run this first to populate your PreVett database with test data
"""
import os
from datetime import datetime, timedelta
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv()

url = os.getenv('NEXT_PUBLIC_SUPABASE_URL')
key = os.getenv('NEXT_PUBLIC_SUPABASE_ANON_KEY')
supabase: Client = create_client(url, key)

def slugify(text):
    """Convert text to URL-friendly slug"""
    return text.lower().replace(' ', '-').replace(',', '').replace('.', '')

def seed_companies():
    """Seed sample companies"""
    companies = [
        {
            'name': 'Aether Labs',
            'slug': 'aether-labs',
            'description': 'Quantum computing platform for enterprise applications',
            'website': 'https://aetherlabs.example.com',
            'industry': 'Quantum Computing',
            'founded_year': 2020,
            'headquarters': 'San Francisco, CA',
            'employee_count': 145
        },
        {
            'name': 'NeuralFox',
            'slug': 'neuralfox',
            'description': 'AI-powered analytics and machine learning platform',
            'website': 'https://neuralfox.example.com',
            'industry': 'Artificial Intelligence',
            'founded_year': 2019,
            'headquarters': 'New York, NY',
            'employee_count': 230
        },
        {
            'name': 'BytePeak',
            'slug': 'bytepeak',
            'description': 'Cloud infrastructure and developer tools',
            'website': 'https://bytepeak.example.com',
            'industry': 'Cloud Infrastructure',
            'founded_year': 2018,
            'headquarters': 'Seattle, WA',
            'employee_count': 180
        },
        {
            'name': 'FinMate',
            'slug': 'finmate',
            'description': 'Modern banking and financial services platform',
            'website': 'https://finmate.example.com',
            'industry': 'Fintech',
            'founded_year': 2021,
            'headquarters': 'Austin, TX',
            'employee_count': 95
        },
        {
            'name': 'Orbitly',
            'slug': 'orbitly',
            'description': 'Next-generation project management and collaboration tools',
            'website': 'https://orbitly.example.com',
            'industry': 'SaaS',
            'founded_year': 2020,
            'headquarters': 'Boston, MA',
            'employee_count': 125
        }
    ]

    print("Seeding companies...")
    for company in companies:
        try:
            result = supabase.table('companies').insert(company).execute()
            print(f"✅ Added {company['name']}")
        except Exception as e:
            print(f"❌ Error adding {company['name']}: {e}")

    return companies

def seed_funding_rounds():
    """Seed funding rounds for companies"""
    # Get companies
    companies = supabase.table('companies').select('*').execute()
    company_map = {c['slug']: c['id'] for c in companies.data}

    funding_data = {
        'aether-labs': [
            {'round_type': 'Seed', 'amount_usd': 5000000, 'valuation_usd': 20000000, 'announced_date': '2020-06-15', 'lead_investor': 'Sequoia Capital'},
            {'round_type': 'Series A', 'amount_usd': 25000000, 'valuation_usd': 120000000, 'announced_date': '2022-03-20', 'lead_investor': 'Andreessen Horowitz'},
            {'round_type': 'Series B', 'amount_usd': 50000000, 'valuation_usd': 300000000, 'announced_date': '2024-01-10', 'lead_investor': 'Accel'}
        ],
        'neuralfox': [
            {'round_type': 'Seed', 'amount_usd': 8000000, 'valuation_usd': 30000000, 'announced_date': '2019-09-01', 'lead_investor': 'Y Combinator'},
            {'round_type': 'Series A', 'amount_usd': 30000000, 'valuation_usd': 150000000, 'announced_date': '2021-05-15', 'lead_investor': 'Greylock Partners'},
            {'round_type': 'Series B', 'amount_usd': 75000000, 'valuation_usd': 450000000, 'announced_date': '2023-08-22', 'lead_investor': 'Tiger Global'}
        ],
        'bytepeak': [
            {'round_type': 'Seed', 'amount_usd': 3000000, 'valuation_usd': 15000000, 'announced_date': '2018-11-12', 'lead_investor': 'First Round Capital'},
            {'round_type': 'Series A', 'amount_usd': 18000000, 'valuation_usd': 80000000, 'announced_date': '2020-07-08', 'lead_investor': 'Benchmark'},
            {'round_type': 'Series B', 'amount_usd': 40000000, 'valuation_usd': 200000000, 'announced_date': '2022-12-05', 'lead_investor': 'Lightspeed Venture Partners'}
        ],
        'finmate': [
            {'round_type': 'Seed', 'amount_usd': 12000000, 'valuation_usd': 40000000, 'announced_date': '2021-02-28', 'lead_investor': 'Ribbit Capital'},
            {'round_type': 'Series A', 'amount_usd': 45000000, 'valuation_usd': 200000000, 'announced_date': '2023-06-14', 'lead_investor': 'QED Investors'}
        ],
        'orbitly': [
            {'round_type': 'Seed', 'amount_usd': 6000000, 'valuation_usd': 25000000, 'announced_date': '2020-10-20', 'lead_investor': 'Founders Fund'},
            {'round_type': 'Series A', 'amount_usd': 35000000, 'valuation_usd': 180000000, 'announced_date': '2022-09-30', 'lead_investor': 'Index Ventures'},
            {'round_type': 'Series B', 'amount_usd': 60000000, 'valuation_usd': 400000000, 'announced_date': '2024-05-18', 'lead_investor': 'Insight Partners'}
        ]
    }

    print("\nSeeding funding rounds...")
    for slug, rounds in funding_data.items():
        company_id = company_map.get(slug)
        if not company_id:
            continue

        for round_data in rounds:
            try:
                round_data['company_id'] = company_id
                supabase.table('funding_rounds').insert(round_data).execute()
                print(f"✅ Added {round_data['round_type']} for {slug}")
            except Exception as e:
                print(f"❌ Error: {e}")

def seed_headcount_history():
    """Seed headcount history for the past 12 months"""
    companies = supabase.table('companies').select('*').execute()

    print("\nSeeding headcount history...")
    for company in companies.data:
        # Generate 12 months of data
        for i in range(12):
            month_ago = datetime.now() - timedelta(days=30 * i)

            # Different growth patterns per company
            if company['slug'] == 'aether-labs':
                count = 145 - (i * 3)  # Steady growth
            elif company['slug'] == 'neuralfox':
                count = 230 - (i * 5)  # Strong growth
            elif company['slug'] == 'bytepeak':
                count = 180 + (i * 2) if i < 6 else 180 + (6 * 2) - ((i - 6) * 8)  # Growth then layoffs
            elif company['slug'] == 'finmate':
                count = 95 - (i * 2)  # Moderate growth
            else:  # orbitly
                count = 125 - (i * 4)  # Good growth

            try:
                supabase.table('headcount_history').insert({
                    'company_id': company['id'],
                    'employee_count': max(count, 10),
                    'recorded_date': month_ago.strftime('%Y-%m-%d'),
                    'source': 'linkedin'
                }).execute()
            except Exception as e:
                pass  # Likely duplicate, skip

        print(f"✅ Added headcount history for {company['name']}")

def seed_sentiment_data():
    """Seed sentiment data"""
    companies = supabase.table('companies').select('*').execute()

    sentiment_data_map = {
        'aether-labs': {'positive': 65, 'neutral': 25, 'negative': 10, 'rating': 4.2},
        'neuralfox': {'positive': 75, 'neutral': 20, 'negative': 5, 'rating': 4.5},
        'bytepeak': {'positive': 40, 'neutral': 35, 'negative': 25, 'rating': 3.5},
        'finmate': {'positive': 70, 'neutral': 22, 'negative': 8, 'rating': 4.3},
        'orbitly': {'positive': 80, 'neutral': 15, 'negative': 5, 'rating': 4.6}
    }

    print("\nSeeding sentiment data...")
    for company in companies.data:
        sentiment = sentiment_data_map.get(company['slug'])
        if not sentiment:
            continue

        try:
            supabase.table('sentiment_data').insert({
                'company_id': company['id'],
                'source': 'glassdoor',
                'overall_rating': sentiment['rating'],
                'positive_percentage': sentiment['positive'],
                'neutral_percentage': sentiment['neutral'],
                'negative_percentage': sentiment['negative'],
                'total_reviews': 150,
                'recorded_date': datetime.now().strftime('%Y-%m-%d')
            }).execute()
            print(f"✅ Added sentiment for {company['name']}")
        except Exception as e:
            print(f"❌ Error: {e}")

def seed_risk_flags():
    """Seed risk flags"""
    companies = supabase.table('companies').select('*').execute()
    company_map = {c['slug']: c['id'] for c in companies.data}

    risk_flags = [
        {
            'company_id': company_map['bytepeak'],
            'flag_type': 'layoff',
            'severity': 'high',
            'title': 'Recent Layoffs Reported',
            'description': '15% of workforce affected in Q2 2024',
            'detected_date': (datetime.now() - timedelta(days=60)).strftime('%Y-%m-%d'),
            'is_active': True
        },
        {
            'company_id': company_map['bytepeak'],
            'flag_type': 'leadership_change',
            'severity': 'medium',
            'title': 'CTO Departure',
            'description': 'Chief Technology Officer left after 4 years',
            'detected_date': (datetime.now() - timedelta(days=90)).strftime('%Y-%m-%d'),
            'is_active': True
        },
        {
            'company_id': company_map['aether-labs'],
            'flag_type': 'funding_gap',
            'severity': 'low',
            'title': 'Extended Time Since Last Funding',
            'description': 'No new funding rounds in 18 months',
            'detected_date': (datetime.now() - timedelta(days=30)).strftime('%Y-%m-%d'),
            'is_active': True
        }
    ]

    print("\nSeeding risk flags...")
    for flag in risk_flags:
        try:
            supabase.table('risk_flags').insert(flag).execute()
            print(f"✅ Added risk flag: {flag['title']}")
        except Exception as e:
            print(f"❌ Error: {e}")

def seed_prevett_scores():
    """Calculate and seed PreVett scores"""
    companies = supabase.table('companies').select('*').execute()

    scores = {
        'aether-labs': {'score': 84, 'funding': 85, 'headcount': 88, 'sentiment': 82, 'risk': 75},
        'neuralfox': {'score': 91, 'funding': 92, 'headcount': 90, 'sentiment': 95, 'risk': 88},
        'bytepeak': {'score': 58, 'funding': 70, 'headcount': 45, 'sentiment': 60, 'risk': 40},
        'finmate': {'score': 87, 'funding': 88, 'headcount': 85, 'sentiment': 90, 'risk': 85},
        'orbitly': {'score': 93, 'funding': 95, 'headcount': 92, 'sentiment': 95, 'risk': 90}
    }

    print("\nSeeding PreVett scores...")
    for company in companies.data:
        score_data = scores.get(company['slug'])
        if not score_data:
            continue

        try:
            supabase.table('prevett_scores').insert({
                'company_id': company['id'],
                'score': score_data['score'],
                'funding_score': score_data['funding'],
                'headcount_score': score_data['headcount'],
                'sentiment_score': score_data['sentiment'],
                'risk_score': score_data['risk'],
                'calculated_date': datetime.now().strftime('%Y-%m-%d')
            }).execute()
            print(f"✅ Added PreVett score for {company['name']}: {score_data['score']}/100")
        except Exception as e:
            print(f"❌ Error: {e}")

def main():
    """Run all seed functions"""
    print("=" * 50)
    print("PreVett Database Seeding")
    print("=" * 50)

    seed_companies()
    seed_funding_rounds()
    seed_headcount_history()
    seed_sentiment_data()
    seed_risk_flags()
    seed_prevett_scores()

    print("\n" + "=" * 50)
    print("✅ Seeding complete!")
    print("=" * 50)
    print("\nYou can now:")
    print("1. Run 'npm run dev' to start the development server")
    print("2. Visit http://localhost:3000")
    print("3. Search for: Aether Labs, NeuralFox, BytePeak, FinMate, or Orbitly")

if __name__ == '__main__':
    main()
