# Database Migration Instructions

## New Usage Tracking & API Quota System

### Migrations to Run

You need to run the following SQL migrations in your Supabase dashboard:

1. **20251207_add_usage_tracking.sql** - Creates tables for tracking user usage (daily/monthly) and API quotas
2. **20251207_add_rpc_functions.sql** - Creates PostgreSQL functions for atomic counter increments

### How to Run Migrations

#### Option 1: Supabase Dashboard (Recommended)

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Create a new query
4. Copy and paste the contents of each migration file in order:
   - First: `supabase/migrations/20251207_add_usage_tracking.sql`
   - Second: `supabase/migrations/20251207_add_rpc_functions.sql`
5. Click **Run** for each migration

#### Option 2: Supabase CLI (If installed)

```bash
npx supabase db push
```

### What These Migrations Do

1. **Usage Tracking Tables**:
   - `daily_usage` - Tracks scans per user per day
   - `monthly_usage` - Tracks scans per user per month
   - `api_quota_usage` - Tracks Google API usage globally to prevent hitting rate limits

2. **RPC Functions**:
   - `increment_daily_usage()` - Atomically increments daily counters
   - `increment_monthly_usage()` - Atomically increments monthly counters
   - `increment_api_quota()` - Atomically increments API usage counters

3. **Schema Updates**:
   - Adds `model_used` column to `scans` table to track which Gemini model was used

### New Limits by Plan

**Free Plan:**
- 1 scan per day
- 10 scans per month
- Uses `gemini-2.5-flash-lite` model
- 100 MB storage
- 50 MB max file size

**Pro Plan:**
- 10 scans per day
- 50 scans per month
- Uses `gemini-2.5-flash` model (higher quality)
- 500 MB storage
- 200 MB max file size

### API Quota Monitoring

The system now automatically monitors Google Gemini API usage to prevent hitting rate limits:
- Tracks requests per day
- Tracks tokens used
- Logs API errors
- Shows warnings when approaching limits
- Automatically displays user-friendly messages when quota is exhausted
