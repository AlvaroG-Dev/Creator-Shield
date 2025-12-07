'use server'

import { createClient } from '@/utils/supabase/server'

// Gemini API Rate Limits (Free Tier)
// Source: https://ai.google.dev/gemini-api/docs/rate-limits

const MODEL_LIMITS = {
    'gemini-2.5-flash': {
        requestsPerMinute: 10,
        requestsPerDay: 1500,
        tokensPerMinute: 1000000,
    },
    'gemini-2.5-flash-lite': {
        requestsPerMinute: 15, // Usually higher for lite models
        requestsPerDay: 2000,
        tokensPerMinute: 1500000,
    }
} as const

type ModelName = keyof typeof MODEL_LIMITS

export interface QuotaStatus {
    allowed: boolean
    reason?: string
    currentRequests: number
    maxRequests: number
    modelName: string
}

/**
 * Check if we can make a request to the specified model without hitting rate limits
 */
export async function checkApiQuota(modelName: ModelName): Promise<QuotaStatus> {
    const supabase = await createClient()
    const today = new Date().toISOString().split('T')[0]

    // Get today's usage for this model
    const { data: quota } = await supabase
        .from('api_quota_usage')
        .select('requests_count, last_error, last_error_at')
        .eq('model_name', modelName)
        .eq('quota_date', today)
        .single()

    const currentRequests = quota?.requests_count || 0
    const limits = MODEL_LIMITS[modelName]

    // Check if we're close to the daily limit (90% threshold)
    const threshold = limits.requestsPerDay * 0.9

    if (currentRequests >= limits.requestsPerDay) {
        return {
            allowed: false,
            reason: `Daily quota exceeded for ${modelName}. The API has processed ${currentRequests}/${limits.requestsPerDay} requests today. Please try again tomorrow.`,
            currentRequests,
            maxRequests: limits.requestsPerDay,
            modelName
        }
    }

    if (currentRequests >= threshold) {
        console.warn(`⚠️ Approaching daily limit for ${modelName}: ${currentRequests}/${limits.requestsPerDay}`)
    }

    // Check for recent errors
    if (quota?.last_error && quota?.last_error_at) {
        const errorTime = new Date(quota.last_error_at).getTime()
        const now = Date.now()
        const minutesSinceError = (now - errorTime) / 60000

        // If error was within last 5 minutes, be cautious
        if (minutesSinceError < 5) {
            console.warn(`Recent API error for ${modelName}: ${quota.last_error}`)
        }
    }

    return {
        allowed: true,
        currentRequests,
        maxRequests: limits.requestsPerDay,
        modelName
    }
}

/**
 * Increment the API quota usage counter
 */
export async function incrementApiQuota(modelName: ModelName, tokensUsed: number = 0): Promise<void> {
    const supabase = await createClient()
    const today = new Date().toISOString().split('T')[0]

    try {
        // Try to use RPC function first for atomic increment
        const { error } = await supabase.rpc('increment_api_quota', {
            p_model_name: modelName,
            p_quota_date: today,
            p_tokens: tokensUsed
        })

        if (error) {
            // Fallback to upsert if RPC doesn't exist
            const { data: existing } = await supabase
                .from('api_quota_usage')
                .select('requests_count, tokens_count')
                .eq('model_name', modelName)
                .eq('quota_date', today)
                .single()

            await supabase
                .from('api_quota_usage')
                .upsert({
                    model_name: modelName,
                    quota_date: today,
                    requests_count: (existing?.requests_count || 0) + 1,
                    tokens_count: (existing?.tokens_count || 0) + tokensUsed,
                    updated_at: new Date().toISOString()
                }, {
                    onConflict: 'model_name,quota_date'
                })
        }
    } catch (error) {
        console.error('Error incrementing API quota:', error)
    }
}

/**
 * Log an API error
 */
export async function logApiError(modelName: ModelName, errorMessage: string): Promise<void> {
    const supabase = await createClient()
    const today = new Date().toISOString().split('T')[0]

    try {
        const { data: existing } = await supabase
            .from('api_quota_usage')
            .select('requests_count, tokens_count')
            .eq('model_name', modelName)
            .eq('quota_date', today)
            .single()

        await supabase
            .from('api_quota_usage')
            .upsert({
                model_name: modelName,
                quota_date: today,
                requests_count: existing?.requests_count || 0,
                tokens_count: existing?.tokens_count || 0,
                last_error: errorMessage,
                last_error_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            }, {
                onConflict: 'model_name,quota_date'
            })
    } catch (error) {
        console.error('Error logging API error:', error)
    }
}

/**
 * Get API quota usage stats for display
 */
export async function getApiQuotaStats() {
    const supabase = await createClient()
    const today = new Date().toISOString().split('T')[0]

    const { data: quotas } = await supabase
        .from('api_quota_usage')
        .select('*')
        .eq('quota_date', today)

    const stats = Object.keys(MODEL_LIMITS).map(modelName => {
        const quota = quotas?.find(q => q.model_name === modelName)
        const limits = MODEL_LIMITS[modelName as ModelName]

        return {
            modelName,
            requestsUsed: quota?.requests_count || 0,
            requestsLimit: limits.requestsPerDay,
            percentage: ((quota?.requests_count || 0) / limits.requestsPerDay) * 100,
            tokensUsed: quota?.tokens_count || 0,
            tokensLimit: limits.tokensPerMinute,
            lastError: quota?.last_error,
            lastErrorAt: quota?.last_error_at
        }
    })

    return stats
}

/**
 * Determine which model to use based on user's plan
 */
export async function getModelForUser(): Promise<ModelName> {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return 'gemini-2.5-flash-lite' // Default for non-authenticated

    const { data: profile } = await supabase
        .from('profiles')
        .select('subscription_tier')
        .eq('id', user.id)
        .single()

    const isPro = profile?.subscription_tier === 'pro'

    return isPro ? 'gemini-2.5-flash' : 'gemini-2.5-flash-lite'
}
