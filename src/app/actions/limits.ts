'use server'

import { createClient } from '@/utils/supabase/server'

export interface LimitCheckResult {
    allowed: boolean
    reason?: string
    isPro?: boolean
    currentUsage?: number
    maxLimit?: number
}

export async function checkScanLimit(): Promise<LimitCheckResult> {
    const supabase = await createClient()

    // 1. Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
        return { allowed: false, reason: 'Please log in to scan videos.' }
    }

    // 2. Get profile for subscription tier
    const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('subscription_tier')
        .eq('id', user.id)
        .single()

    if (profileError) {
        console.error('Error fetching profile:', profileError)
        return { allowed: false, reason: 'Could not verify subscription status.' }
    }

    const isPro = profile.subscription_tier === 'pro'
    // Pro users have no limits
    if (isPro) {
        return { allowed: true, isPro: true }
    }

    // 3. Check usage for Free tier (Monthly)
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59).toISOString() // End of current month

    const { count, error: countError } = await supabase
        .from('scans')
        .select('*', { count: 'exact', head: true }) // head: true means we only want the count, not data
        .eq('user_id', user.id)
        .gte('created_at', startOfMonth)
        .lte('created_at', endOfMonth)

    if (countError) {
        console.error('Error counting scans:', countError)
        return { allowed: false, reason: 'Could not verify usage limits.' }
    }

    const usageCount = count || 0
    const FREE_LIMIT = 1

    if (usageCount >= FREE_LIMIT) {
        return {
            allowed: false,
            reason: `You have reached your limit of ${FREE_LIMIT} scan per month on the Free plan.`,
            isPro: false,
            currentUsage: usageCount,
            maxLimit: FREE_LIMIT
        }
    }

    return {
        allowed: true,
        isPro: false,
        currentUsage: usageCount,
        maxLimit: FREE_LIMIT
    }
}
