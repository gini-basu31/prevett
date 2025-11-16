"""Configuration for scrapers"""
import os
from dotenv import load_dotenv

load_dotenv()

SUPABASE_URL = os.getenv('NEXT_PUBLIC_SUPABASE_URL')
SUPABASE_KEY = os.getenv('NEXT_PUBLIC_SUPABASE_ANON_KEY')

# Scraping settings
USER_AGENT = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
REQUEST_TIMEOUT = 10
REQUEST_DELAY = 2  # Seconds between requests to be polite

# Data sources
LAYOFFS_FYI_URL = 'https://layoffs.fyi'
CRUNCHBASE_URL = 'https://www.crunchbase.com'
