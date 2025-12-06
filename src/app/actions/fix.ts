'use server'

import { createClient } from '@/utils/supabase/server'
import { createClient as createAdminClient } from '@supabase/supabase-js'
import { revalidatePath } from 'next/cache'

export async function fixIssue(issueId: string) {
    const supabase = await createClient()

    try {
        // 1. Authenticate User
        const { data: { user }, error: authError } = await supabase.auth.getUser()
        if (authError || !user) {
            return { success: false, error: 'User not authenticated' }
        }

        // 2. Verify Ownership (Scan Issue -> Scan -> User)
        const { data: issue, error: issueError } = await supabase
            .from('scan_issues')
            .select('scan_id')
            .eq('id', issueId)
            .single()

        if (issueError || !issue) {
            return { success: false, error: 'Issue not found or access denied' }
        }

        const { data: scan, error: scanError } = await supabase
            .from('scans')
            .select('user_id')
            .eq('id', issue.scan_id)
            .single()

        if (scanError || !scan) {
            return { success: false, error: 'Scan not found' }
        }

        if (scan.user_id !== user.id) {
            return { success: false, error: 'Unauthorized: You do not own this scan' }
        }

        // 3. Perform Delete (Try Admin if Key exists, else User Client)
        let deleteError = null

        const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

        if (serviceRoleKey) {
            console.log('Using Service Role Key for deletion to bypass RLS...')
            const adminSupabase = createAdminClient(
                process.env.NEXT_PUBLIC_SUPABASE_URL!,
                serviceRoleKey,
                {
                    auth: {
                        autoRefreshToken: false,
                        persistSession: false
                    }
                }
            )
            const result = await adminSupabase
                .from('scan_issues')
                .delete()
                .eq('id', issueId)

            deleteError = result.error
        } else {
            console.warn('SUPABASE_SERVICE_ROLE_KEY missing. Attempting delete with user permissions (RLS may block this).')
            const result = await supabase
                .from('scan_issues')
                .delete()
                .eq('id', issueId)

            deleteError = result.error
        }

        if (deleteError) {
            console.error('Delete failed:', deleteError)
            return { success: false, error: deleteError.message }
        }

        return { success: true }
    } catch (error: any) {
        console.error('Fix failed (Exception):', error)
        return { success: false, error: error.message }
    }
}
