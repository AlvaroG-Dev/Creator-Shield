import { createClient } from '@/utils/supabase/server'
import DashboardClient from '@/app/dashboard/dashboard-client'

export default async function Dashboard() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return null // Middleware should handle this
    }

    // Get or create user profile
    let { data: profile } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', user.id)
        .single()

    // If profile doesn't exist, create it
    if (!profile) {
        const { data: newProfile } = await supabase
            .from('profiles')
            .insert({
                id: user.id,
                full_name: user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0],
                avatar_url: user.user_metadata?.avatar_url
            })
            .select('full_name')
            .single()

        profile = newProfile
    }

    // Get recent scans
    const { data: recentScans } = await supabase
        .from('scans')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(3)

    const userName = profile?.full_name || user.email?.split('@')[0] || 'User'

    // Fetch usage stats
    const { getUsageStats } = await import('@/app/actions/limits')
    const usageStats = await getUsageStats()

    return <DashboardClient userName={userName} userId={user.id} recentScans={recentScans || []} usageStats={usageStats} />
}
