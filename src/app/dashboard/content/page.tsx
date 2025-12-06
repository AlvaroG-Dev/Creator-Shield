import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'
import ContentClient from '@/app/dashboard/content/content-client'

export default async function ContentPage() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return null // Middleware should handle this
    }

    // Fetch user's scans from database
    const { data: scans, error } = await supabase
        .from('scans')
        .select('*')
        .order('created_at', { ascending: false })

    const scanData = scans?.map(scan => {
        let derivedStatus: 'clean' | 'warning' | 'critical' | 'processing' = 'processing'

        if (scan.status === 'completed') {
            if (scan.compliance_score >= 90) derivedStatus = 'clean'
            else if (scan.compliance_score >= 80) derivedStatus = 'warning'
            else derivedStatus = 'critical'
        } else if (scan.status === 'failed') {
            // Treat failed as critical or add a new status.
            // For now let's map it to processing or critical.
            // Actually, let's keep it simple. If it's failed, maybe show critical?
            // User asked for 'completed, pending...'.
            // Let's stick to the interface types for now, maybe mapping failed to critical is safest to get user attention.
            derivedStatus = 'critical'
        } else {
            derivedStatus = 'processing'
        }

        return {
            id: scan.id,
            name: scan.file_name,
            date: new Date(scan.created_at).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            }),
            status: derivedStatus,
            score: scan.compliance_score,
            duration: formatDuration(scan.duration_seconds),
            size: formatFileSize(scan.file_size),
            file_url: scan.file_url
        }
    }) || []

    return <ContentClient initialScans={scanData} />
}

function formatDuration(seconds: number | null): string {
    if (!seconds) return '-'
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60

    if (hours > 0) {
        return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`
}

function formatFileSize(bytes: number | null): string {
    if (!bytes) return '-'
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
    return (bytes / (1024 * 1024 * 1024)).toFixed(1) + ' GB'
}
