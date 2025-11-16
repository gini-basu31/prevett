"""
Scraper for layoff data from layoffs.fyi
This is a basic template - you'll need to adapt based on the actual site structure
"""
import requests
from bs4 import BeautifulSoup
import time
from datetime import datetime
import os
from supabase import create_client
from dotenv import load_dotenv
import config

load_dotenv()

supabase = create_client(config.SUPABASE_URL, config.SUPABASE_KEY)

def scrape_layoffs():
    """
    Scrape recent layoffs from layoffs.fyi
    Note: This is a template - adjust selectors based on actual site structure
    """
    headers = {'User-Agent': config.USER_AGENT}

    try:
        # Note: layoffs.fyi may require different approach (API, CSV download, etc.)
        # This is a template structure
        response = requests.get(config.LAYOFFS_FYI_URL, headers=headers, timeout=config.REQUEST_TIMEOUT)
        response.raise_for_status()

        soup = BeautifulSoup(response.content, 'html.parser')

        # TODO: Adjust these selectors based on actual site structure
        layoff_entries = soup.find_all('div', class_='layoff-entry')  # Placeholder

        for entry in layoff_entries:
            try:
                company_name = entry.find('span', class_='company').text.strip()
                employees_affected = int(entry.find('span', class_='count').text.strip())
                date_str = entry.find('span', class_='date').text.strip()

                # Find matching company in our database
                companies = supabase.table('companies').select('id').ilike('name', f'%{company_name}%').execute()

                if companies.data:
                    company_id = companies.data[0]['id']

                    # Insert layoff event
                    supabase.table('layoff_events').insert({
                        'company_id': company_id,
                        'employees_affected': employees_affected,
                        'announced_date': date_str,
                        'source_url': config.LAYOFFS_FYI_URL
                    }).execute()

                    print(f"✅ Added layoff event for {company_name}")

                    # Create risk flag
                    supabase.table('risk_flags').insert({
                        'company_id': company_id,
                        'flag_type': 'layoff',
                        'severity': 'high' if employees_affected > 50 else 'medium',
                        'title': f'Layoff Event: {employees_affected} employees',
                        'description': f'Layoff reported on {date_str}',
                        'detected_date': datetime.now().strftime('%Y-%m-%d'),
                        'source_url': config.LAYOFFS_FYI_URL,
                        'is_active': True
                    }).execute()

                time.sleep(config.REQUEST_DELAY)

            except Exception as e:
                print(f"Error processing entry: {e}")
                continue

    except Exception as e:
        print(f"Error scraping layoffs: {e}")

if __name__ == '__main__':
    print("Scraping layoffs data...")
    scrape_layoffs()
    print("Done!")
