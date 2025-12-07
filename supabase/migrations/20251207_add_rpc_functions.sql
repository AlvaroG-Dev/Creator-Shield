-- Create efficient RPC functions for incrementing usage counters
-- This provides atomic operations for better performance and concurrency

-- Function to increment daily usage
CREATE OR REPLACE FUNCTION increment_daily_usage(
    p_user_id UUID,
    p_usage_date DATE
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    INSERT INTO daily_usage (user_id, usage_date, scan_count, created_at, updated_at)
    VALUES (p_user_id, p_usage_date, 1, now(), now())
    ON CONFLICT (user_id, usage_date)
    DO UPDATE SET
        scan_count = daily_usage.scan_count + 1,
        updated_at = now();
END;
$$;

-- Function to increment monthly usage
CREATE OR REPLACE FUNCTION increment_monthly_usage(
    p_user_id UUID,
    p_usage_month DATE
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    INSERT INTO monthly_usage (user_id, usage_month, scan_count, created_at, updated_at)
    VALUES (p_user_id, p_usage_month, 1, now(), now())
    ON CONFLICT (user_id, usage_month)
    DO UPDATE SET
        scan_count = monthly_usage.scan_count + 1,
        updated_at = now();
END;
$$;

-- Function to increment API quota usage
CREATE OR REPLACE FUNCTION increment_api_quota(
    p_model_name TEXT,
    p_quota_date DATE,
    p_tokens BIGINT DEFAULT 0
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    INSERT INTO api_quota_usage (model_name, quota_date, requests_count, tokens_count, created_at, updated_at)
    VALUES (p_model_name, p_quota_date, 1, p_tokens, now(), now())
    ON CONFLICT (model_name, quota_date)
    DO UPDATE SET
        requests_count = api_quota_usage.requests_count + 1,
        tokens_count = api_quota_usage.tokens_count + p_tokens,
        updated_at = now();
END;
$$;

COMMENT ON FUNCTION increment_daily_usage IS 'Atomically increments daily usage counter for a user';
COMMENT ON FUNCTION increment_monthly_usage IS 'Atomically increments monthly usage counter for a user';
COMMENT ON FUNCTION increment_api_quota IS 'Atomically increments API quota usage tracking';
