'use server'

import { createClient } from '@/utils/supabase/server'

export interface LimitCheckResult {
    allowed: boolean
    reason?: string
    isPro?: boolean
    currentDailyUsage?: number
    maxDailyLimit?: number
    currentMonthlyUsage?: number
    maxMonthlyLimit?: number
}

export interface StorageCheckResult {
    allowed: boolean
    reason?: string
    currentStorage: number
    maxStorage: number
    isPro: boolean
}

// Storage limits in bytes (adjusted for Supabase Free tier - 1GB total)
const FREE_STORAGE_LIMIT = 100 * 1024 * 1024 // 100 MB total
const PRO_STORAGE_LIMIT = 500 * 1024 * 1024 // 500 MB total

// File size limits per upload (Supabase restriction)
const FREE_MAX_FILE_SIZE = 50 * 1024 * 1024 // 50 MB per file (Supabase Free limit)
const PRO_MAX_FILE_SIZE = 200 * 1024 * 1024 // 200 MB per file (reasonable for video analysis)

// Scan limits
const FREE_DAILY_LIMIT = 1
const FREE_MONTHLY_LIMIT = 10
const PRO_DAILY_LIMIT = 10
const PRO_MONTHLY_LIMIT = 50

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
    const dailyLimit = isPro ? PRO_DAILY_LIMIT : FREE_DAILY_LIMIT
    const monthlyLimit = isPro ? PRO_MONTHLY_LIMIT : FREE_MONTHLY_LIMIT

    // 3. Check daily usage
    const today = new Date().toISOString().split('T')[0] // YYYY-MM-DD format

    const { data: dailyUsage } = await supabase
        .from('daily_usage')
        .select('scan_count')
        .eq('user_id', user.id)
        .eq('usage_date', today)
        .single()

    const currentDailyUsage = dailyUsage?.scan_count || 0

    if (currentDailyUsage >= dailyLimit) {
        return {
            allowed: false,
            reason: `Daily limit reached! You can scan ${dailyLimit} video${dailyLimit > 1 ? 's' : ''} per day on the ${isPro ? 'Pro' : 'Free'} plan.`,
            isPro,
            currentDailyUsage,
            maxDailyLimit: dailyLimit,
            currentMonthlyUsage: 0,
            maxMonthlyLimit: monthlyLimit
        }
    }

    // 4. Check monthly usage
    const now = new Date()
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0]

    const { data: monthlyUsage } = await supabase
        .from('monthly_usage')
        .select('scan_count')
        .eq('user_id', user.id)
        .eq('usage_month', firstDayOfMonth)
        .single()

    const currentMonthlyUsage = monthlyUsage?.scan_count || 0

    if (currentMonthlyUsage >= monthlyLimit) {
        return {
            allowed: false,
            reason: `Monthly limit reached! You can scan ${monthlyLimit} videos per month on the ${isPro ? 'Pro' : 'Free'} plan.`,
            isPro,
            currentDailyUsage,
            maxDailyLimit: dailyLimit,
            currentMonthlyUsage,
            maxMonthlyLimit: monthlyLimit
        }
    }

    return {
        allowed: true,
        isPro,
        currentDailyUsage,
        maxDailyLimit: dailyLimit,
        currentMonthlyUsage,
        maxMonthlyLimit: monthlyLimit
    }
}

/**
 * Increment usage counters after successful scan
 */
export async function incrementScanUsage(): Promise<void> {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const today = new Date().toISOString().split('T')[0]
    const now = new Date()
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0]

    // Increment daily usage
    const { error: dailyError } = await supabase.rpc('increment_daily_usage', {
        p_user_id: user.id,
        p_usage_date: today
    })

    if (dailyError) {
        // If RPC doesn't exist, use upsert
        const { data: existingDaily } = await supabase
            .from('daily_usage')
            .select('scan_count')
            .eq('user_id', user.id)
            .eq('usage_date', today)
            .single()

        await supabase
            .from('daily_usage')
            .upsert(
                {
                    user_id: user.id,
                    usage_date: today,
                    scan_count: (existingDaily?.scan_count || 0) + 1,
                    updated_at: new Date().toISOString()
                },
                {
                    onConflict: 'user_id,usage_date'
                }
            )
    }

    // Increment monthly usage
    const { error: monthlyError } = await supabase.rpc('increment_monthly_usage', {
        p_user_id: user.id,
        p_usage_month: firstDayOfMonth
    })

    if (monthlyError) {
        // If RPC doesn't exist, use upsert
        const { data: existingMonthly } = await supabase
            .from('monthly_usage')
            .select('scan_count')
            .eq('user_id', user.id)
            .eq('usage_month', firstDayOfMonth)
            .single()

        await supabase
            .from('monthly_usage')
            .upsert(
                {
                    user_id: user.id,
                    usage_month: firstDayOfMonth,
                    scan_count: (existingMonthly?.scan_count || 0) + 1,
                    updated_at: new Date().toISOString()
                },
                {
                    onConflict: 'user_id,usage_month'
                }
            )
    }
}

/**
 * Get current usage stats
 */
export async function getUsageStats() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null

    const { data: profile } = await supabase
        .from('profiles')
        .select('subscription_tier')
        .eq('id', user.id)
        .single()

    if (!profile) return null

    const isPro = profile.subscription_tier === 'pro'
    const today = new Date().toISOString().split('T')[0]
    const now = new Date()
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0]

    const { data: dailyUsage } = await supabase
        .from('daily_usage')
        .select('scan_count')
        .eq('user_id', user.id)
        .eq('usage_date', today)
        .single()

    const { data: monthlyUsage } = await supabase
        .from('monthly_usage')
        .select('scan_count')
        .eq('user_id', user.id)
        .eq('usage_month', firstDayOfMonth)
        .single()

    return {
        isPro,
        daily: {
            current: dailyUsage?.scan_count || 0,
            limit: isPro ? PRO_DAILY_LIMIT : FREE_DAILY_LIMIT
        },
        monthly: {
            current: monthlyUsage?.scan_count || 0,
            limit: isPro ? PRO_MONTHLY_LIMIT : FREE_MONTHLY_LIMIT
        }
    }
}

/**
 * Check if user has enough storage space to upload a new file
 * @param fileSize Size of the file to upload in bytes
 */
export async function checkStorageLimit(fileSize: number): Promise<StorageCheckResult> {
    const supabase = await createClient()

    // 1. Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
        return {
            allowed: false,
            reason: 'Please log in to upload videos.',
            currentStorage: 0,
            maxStorage: 0,
            isPro: false
        }
    }

    // 2. Get profile for subscription tier
    const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('subscription_tier')
        .eq('id', user.id)
        .single()

    if (profileError) {
        console.error('Error fetching profile:', profileError)
        return {
            allowed: false,
            reason: 'Could not verify subscription status.',
            currentStorage: 0,
            maxStorage: 0,
            isPro: false
        }
    }

    const isPro = profile.subscription_tier === 'pro'
    const storageLimit = isPro ? PRO_STORAGE_LIMIT : FREE_STORAGE_LIMIT
    const maxFileSize = isPro ? PRO_MAX_FILE_SIZE : FREE_MAX_FILE_SIZE

    // 2.5. Check individual file size limit (Supabase restriction)
    if (fileSize > maxFileSize) {
        const fileSizeMB = (fileSize / (1024 * 1024)).toFixed(2)
        const maxSizeMB = (maxFileSize / (1024 * 1024)).toFixed(0)

        return {
            allowed: false,
            reason: `File too large! This file is ${fileSizeMB} MB. ${isPro ? 'Pro' : 'Free'} plan allows max ${maxSizeMB} MB per file.`,
            currentStorage: 0,
            maxStorage: storageLimit,
            isPro
        }
    }

    // 3. Calculate current storage usage
    const { data: scans, error: scansError } = await supabase
        .from('scans')
        .select('file_size')
        .eq('user_id', user.id)

    if (scansError) {
        console.error('Error fetching scans:', scansError)
        return {
            allowed: false,
            reason: 'Could not verify storage usage.',
            currentStorage: 0,
            maxStorage: storageLimit,
            isPro
        }
    }

    const currentStorage = scans.reduce((total, scan) => total + (scan.file_size || 0), 0)
    const newTotal = currentStorage + fileSize

    if (newTotal > storageLimit) {
        const currentMB = (currentStorage / (1024 * 1024)).toFixed(2)
        const limitMB = isPro ? '10 GB' : '100 MB'
        const fileSizeMB = (fileSize / (1024 * 1024)).toFixed(2)

        return {
            allowed: false,
            reason: `Storage limit exceeded! You're using ${currentMB} MB and this file is ${fileSizeMB} MB. ${isPro ? 'Pro' : 'Free'} plan limit is ${limitMB}.`,
            currentStorage,
            maxStorage: storageLimit,
            isPro
        }
    }

    return {
        allowed: true,
        reason: undefined,
        currentStorage,
        maxStorage: storageLimit,
        isPro
    }
}

/**
 * Get formatted storage usage information
 */
export async function getStorageUsage() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null

    const { data: profile } = await supabase
        .from('profiles')
        .select('subscription_tier')
        .eq('id', user.id)
        .single()

    if (!profile) return null

    const isPro = profile.subscription_tier === 'pro'
    const storageLimit = isPro ? PRO_STORAGE_LIMIT : FREE_STORAGE_LIMIT

    const { data: scans } = await supabase
        .from('scans')
        .select('file_size')
        .eq('user_id', user.id)

    const currentStorage = scans?.reduce((total, scan) => total + (scan.file_size || 0), 0) || 0

    return {
        currentStorage,
        maxStorage: storageLimit,
        percentage: (currentStorage / storageLimit) * 100,
        currentFormatted: formatBytes(currentStorage),
        maxFormatted: formatBytes(storageLimit),
        isPro
    }
}

function formatBytes(bytes: number): string {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
}
