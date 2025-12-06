'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function deleteScan(scanId: string, fileUrl: string) {
    const supabase = await createClient()

    try {
        // 1. Delete file from Storage (if exists)
        if (fileUrl) {
            const { error: storageError } = await supabase.storage
                .from('uploads')
                .remove([fileUrl])

            if (storageError) {
                console.error('Error deleting file from storage:', storageError)
                // Continue to delete record even if storage fails (orphan cleanup)
            }
        }

        // 2. Delete record from Database
        // Note: scan_issues should be set to ON DELETE CASCADE in SQL, 
        // but if not, we might need to delete them first. 
        // Assuming standard Supabase cascade or manual cleanup:

        const { error: dbError } = await supabase
            .from('scans')
            .delete()
            .eq('id', scanId)

        if (dbError) throw new Error(`Database delete failed: ${dbError.message}`)

        revalidatePath('/dashboard/content')
        return { success: true }

    } catch (error: any) {
        console.error('Delete failed:', error)
        return { success: false, error: error.message }
    }
}
