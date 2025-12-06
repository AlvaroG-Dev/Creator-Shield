'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/utils/supabase/client'
import styles from './report.module.css'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { fixIssue } from '@/app/actions/fix'

interface ScanIssue {
    id: string
    timestamp_start: number
    severity: 'critical' | 'warning' | 'info'
    category: string
    description: string
    ai_suggestion: string
}

interface ScanDetails {
    id: string
    file_name: string
    compliance_score: number
    file_url: string
    status: string
    duration_seconds: number
}

export default function ReportPage() {
    const { id } = useParams()
    const router = useRouter()
    const [scan, setScan] = useState<ScanDetails | null>(null)
    const [issues, setIssues] = useState<ScanIssue[]>([])
    const [loading, setLoading] = useState(true)
    const [videoUrl, setVideoUrl] = useState<string | null>(null)
    const [profile, setProfile] = useState<any>(null)

    // Modal State
    const [selectedIssue, setSelectedIssue] = useState<ScanIssue | null>(null)
    const [isFixing, setIsFixing] = useState(false)

    const videoRef = useRef<HTMLVideoElement>(null)
    const supabase = createClient()

    const handleSeek = (seconds: number) => {
        if (videoRef.current) {
            videoRef.current.currentTime = seconds
            videoRef.current.play()
            videoRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' })
        }
    }

    const getPointsForSeverity = (severity: string) => {
        switch (severity) {
            case 'critical': return 20
            case 'warning': return 10
            default: return 5
        }
    }

    const handleApplyFix = async () => {
        if (!selectedIssue) return
        setIsFixing(true)

        // Simulate processing time
        await new Promise(r => setTimeout(r, 1500))

        const result = await fixIssue(selectedIssue.id)

        if (result.success) {
            // Remove locally
            setIssues(prev => prev.filter(i => i.id !== selectedIssue.id))

            // Update score locally based on severity
            if (scan) {
                const pointsRestored = getPointsForSeverity(selectedIssue.severity)
                const newScore = Math.min(100, scan.compliance_score + pointsRestored)

                setScan({
                    ...scan,
                    compliance_score: newScore
                })

                // Persist new score to DB
                await supabase.from('scans').update({ compliance_score: newScore }).eq('id', scan.id)
            }
            setSelectedIssue(null)
            router.refresh()
        } else {
            alert('Failed to apply fix: ' + result.error)
        }
        setIsFixing(false)
    }

    const handleIgnore = async (issue: ScanIssue) => {
        if (!confirm('Are you sure you want to ignore this issue? It will be removed from your report.')) return

        // Call the server action to remove from DB (using fixIssue for now as it deletes)
        const result = await fixIssue(issue.id)

        if (result.success) {
            // Remove locally
            setIssues(prev => prev.filter(i => i.id !== issue.id))

            // Update score locally & Persist
            if (scan) {
                const pointsRestored = getPointsForSeverity(issue.severity)
                const newScore = Math.min(100, scan.compliance_score + pointsRestored)

                setScan({
                    ...scan,
                    compliance_score: newScore
                })

                // Persist new score to DB
                await supabase.from('scans').update({ compliance_score: newScore }).eq('id', scan.id)
            }
            router.refresh()
        } else {
            alert('Failed to ignore issue: ' + result.error)
        }
    }

    useEffect(() => {
        const fetchReport = async () => {
            if (!id) return

            // Fetch user profile
            const { data: { user } } = await supabase.auth.getUser()
            if (user) {
                const { data: profileData } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', user.id)
                    .single()
                setProfile(profileData)
            }

            // Fetch scan details
            const { data: scanData } = await supabase
                .from('scans')
                .select('*')
                .eq('id', id)
                .single()

            if (scanData) {
                setScan(scanData)

                // Generate Signed URL for playback
                if (scanData.file_url) {
                    const { data: signedData, error } = await supabase
                        .storage
                        .from('uploads')
                        .createSignedUrl(scanData.file_url, 3600) // Valid for 1 hour

                    if (signedData) {
                        setVideoUrl(signedData.signedUrl)
                    } else if (error) {
                        console.error('Error getting signed URL:', error)
                    }
                }
            }

            // Fetch issues
            const { data: issuesData } = await supabase
                .from('scan_issues')
                .select('*')
                .eq('scan_id', id)
                .order('timestamp_start', { ascending: true })

            if (issuesData) setIssues(issuesData)
            setLoading(false)
        }

        fetchReport()
    }, [id])

    if (loading) return <div className="flex items-center justify-center h-screen text-white">Loading report...</div>
    if (!scan) return <div className="flex items-center justify-center h-screen text-white">Report not found</div>

    const getScoreColor = (score: number) => {
        if (score >= 90) return '#22c55e'
        if (score >= 80) return '#eab308'
        return '#ef4444'
    }

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60)
        const secs = Math.floor(seconds % 60)
        return `${mins}:${secs.toString().padStart(2, '0')}`
    }

    return (
        <div className={styles.layout}>
            <main className={styles.mainContent}>
                <header className={styles.header}>
                    <div>
                        <Link href="/dashboard" className={styles.backLink}>
                            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                            Back to Dashboard
                        </Link>
                        <h1 className={styles.title}>
                            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" style={{ opacity: 0.7 }}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                            {scan.file_name}
                        </h1>
                    </div>
                    <div className={styles.headerActions}>
                        <button
                            className="btn btn-secondary"
                            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', opacity: profile?.subscription_tier === 'pro' ? 1 : 0.5 }}
                            onClick={() => {
                                if (profile?.subscription_tier !== 'pro') {
                                    alert('Exporting to PDF is a Pro feature. Please upgrade to access this.')
                                } else {
                                    alert('PDF Export starting... (Demo)')
                                }
                            }}
                        >
                            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                            Export PDF {profile?.subscription_tier !== 'pro' && '🔒'}
                        </button>
                        <button className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>
                            Share Report
                        </button>
                    </div>
                </header>

                <div className={styles.scrollableArea}>
                    <div className={styles.videoContainer}>
                        {videoUrl ? (
                            <video
                                ref={videoRef}
                                src={videoUrl}
                                controls
                                style={{ width: '100%', height: '100%', objectFit: 'contain', maxHeight: '600px' }}
                            >
                                Your browser does not support the video tag.
                            </video>
                        ) : (
                            <div className={styles.videoPlaceholder}>
                                <div className={styles.spinner}></div>
                                <p>Loading video...</p>
                            </div>
                        )}
                    </div>

                    <div className={styles.timelineSection}>
                        <div className={styles.timelineLabel}>Compliance Timeline</div>
                        <div className={styles.timelineTrack}>
                            {issues.map((issue) => (
                                <div
                                    key={issue.id}
                                    className={styles.timelineMarker}
                                    style={{
                                        left: `${(issue.timestamp_start / (scan.duration_seconds || 900)) * 100}%`,
                                        backgroundColor: issue.severity === 'critical' ? '#ef4444' : '#eab308'
                                    }}
                                    title={`Jump to ${formatTime(issue.timestamp_start)}: ${issue.description}`}
                                    onClick={() => handleSeek(issue.timestamp_start)}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </main>

            <aside className={styles.sidebar}>
                <div className={styles.scoreCard}>
                    <div className={styles.scoreCircleContainer}>
                        <svg width="140" height="140" viewBox="0 0 140 140">
                            <circle cx="70" cy="70" r="60" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                            <circle
                                cx="70" cy="70" r="60"
                                fill="none"
                                stroke={getScoreColor(scan.compliance_score)}
                                strokeWidth="8"
                                strokeDasharray="377"
                                strokeDashoffset={377 - (377 * scan.compliance_score) / 100}
                                strokeLinecap="round"
                                transform="rotate(-90 70 70)"
                            />
                        </svg>
                        <div style={{ position: 'absolute', textAlign: 'center' }}>
                            <div className={styles.scoreValue} style={{ color: getScoreColor(scan.compliance_score) }}>{scan.compliance_score}</div>
                        </div>
                    </div>
                    <div className={styles.scoreLabel}>Compliance Score</div>
                </div>

                <div className={styles.issuesList}>
                    <div className={styles.issuesListHeader}>
                        <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Detected Issues</h3>
                        <span style={{ background: 'rgba(255,255,255,0.1)', padding: '2px 8px', borderRadius: '12px', fontSize: '0.75rem' }}>{issues.length}</span>
                    </div>

                    {issues.length === 0 ? (
                        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>No issues found!</div>
                    ) : (
                        issues.map((issue) => (
                            <div
                                key={issue.id}
                                className={styles.issueItem}
                                style={{ '--issue-color': issue.severity === 'critical' ? '#ef4444' : '#eab308', cursor: 'pointer' } as React.CSSProperties}
                                onClick={() => handleSeek(issue.timestamp_start)}
                            >
                                <div className={styles.issueHeader}>
                                    <div className={styles.issueType}>
                                        {issue.category}
                                    </div>
                                    <span className={styles.issueTime}>{formatTime(issue.timestamp_start)}</span>
                                </div>
                                <p className={styles.issueDesc}>{issue.description}</p>
                                <div className={styles.issueActions}>
                                    <button
                                        className={`${styles.actionBtn} ${styles.primaryAction}`}
                                        style={{ opacity: profile?.subscription_tier === 'pro' ? 1 : 0.5 }}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (profile?.subscription_tier !== 'pro') {
                                                alert('AI Fixes are only available for Pro users.')
                                            } else {
                                                setSelectedIssue(issue)
                                            }
                                        }}
                                    >
                                        Fix with AI  {profile?.subscription_tier !== 'pro' && '🔒'}
                                    </button>
                                    <button
                                        className={styles.actionBtn}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleIgnore(issue);
                                        }}
                                    >
                                        Ignore
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </aside>

            {/* Fix Modal */}
            {selectedIssue && (
                <div style={{
                    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(5px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100
                }}>
                    <div className="glass-panel" style={{ width: '500px', padding: '2rem', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)' }}>
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            ✨ AI Fix Suggestion
                        </h3>

                        <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Issue</div>
                            <p>{selectedIssue.description}</p>
                        </div>

                        <div style={{ marginBottom: '2rem' }}>
                            <div style={{ fontSize: '0.85rem', color: '#818cf8', marginBottom: '0.5rem', textTransform: 'uppercase', fontWeight: 600 }}>Recommended Action</div>
                            <p style={{ fontSize: '1.1rem', lineHeight: 1.5 }}>{selectedIssue.ai_suggestion}</p>
                        </div>

                        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                            <button
                                className="btn btn-secondary"
                                onClick={() => setSelectedIssue(null)}
                                disabled={isFixing}
                            >
                                Cancel
                            </button>
                            <button
                                className="btn btn-primary"
                                onClick={handleApplyFix}
                                disabled={isFixing}
                                style={{ minWidth: '140px' }}
                            >
                                {isFixing ? 'Applying Fix...' : 'Apply Fix'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}