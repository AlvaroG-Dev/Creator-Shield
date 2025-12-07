-- Add usage tracking for daily and monthly limits
-- This migration adds tables to track scan usage and Google API quota usage

-- 1. Create table to track daily usage per user
CREATE TABLE IF NOT EXISTS daily_usage (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    usage_date DATE NOT NULL DEFAULT CURRENT_DATE,
    scan_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    UNIQUE(user_id, usage_date)
);

-- 2. Create table to track monthly usage per user
CREATE TABLE IF NOT EXISTS monthly_usage (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    usage_month DATE NOT NULL, -- First day of the month
    scan_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    UNIQUE(user_id, usage_month)
);

-- 3. Create table to track Google API quota usage (global, not per user)
CREATE TABLE IF NOT EXISTS api_quota_usage (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    model_name TEXT NOT NULL, -- e.g., 'gemini-2.5-flash', 'gemini-2.5-flash-lite'
    quota_date DATE NOT NULL DEFAULT CURRENT_DATE,
    requests_count INTEGER NOT NULL DEFAULT 0,
    tokens_count BIGINT NOT NULL DEFAULT 0,
    last_error TEXT,
    last_error_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    UNIQUE(model_name, quota_date)
);

-- 4. Enable Row Level Security
ALTER TABLE daily_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE monthly_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_quota_usage ENABLE ROW LEVEL SECURITY;

-- 5. Create RLS Policies for daily_usage
CREATE POLICY "Users can view own daily usage"
    ON daily_usage FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own daily usage"
    ON daily_usage FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own daily usage"
    ON daily_usage FOR UPDATE
    USING (auth.uid() = user_id);

-- 6. Create RLS Policies for monthly_usage
CREATE POLICY "Users can view own monthly usage"
    ON monthly_usage FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own monthly usage"
    ON monthly_usage FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own monthly usage"
    ON monthly_usage FOR UPDATE
    USING (auth.uid() = user_id);

-- 7. Create RLS Policies for api_quota_usage (read-only for all authenticated users)
CREATE POLICY "Authenticated users can view API quota usage"
    ON api_quota_usage FOR SELECT
    TO authenticated
    USING (true);

-- Only service role can insert/update api_quota_usage
CREATE POLICY "Service role can manage API quota usage"
    ON api_quota_usage FOR ALL
    USING (auth.role() = 'service_role');

-- 8. Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_daily_usage_user_date ON daily_usage(user_id, usage_date DESC);
CREATE INDEX IF NOT EXISTS idx_monthly_usage_user_month ON monthly_usage(user_id, usage_month DESC);
CREATE INDEX IF NOT EXISTS idx_api_quota_model_date ON api_quota_usage(model_name, quota_date DESC);

-- 9. Add model_used field to scans table to track which model was used
ALTER TABLE scans ADD COLUMN IF NOT EXISTS model_used TEXT DEFAULT 'gemini-2.5-flash';

COMMENT ON TABLE daily_usage IS 'Tracks daily scan usage per user for rate limiting';
COMMENT ON TABLE monthly_usage IS 'Tracks monthly scan usage per user for rate limiting';
COMMENT ON TABLE api_quota_usage IS 'Tracks Google API quota usage to prevent hitting rate limits';
COMMENT ON COLUMN scans.model_used IS 'Which Gemini model was used for this scan';
