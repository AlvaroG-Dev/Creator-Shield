'use client'

import { useState, useCallback, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import styles from './dashboard.module.css'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
// Import Server Action
import { analyzeContent } from '@/app/actions/analyze'
import { checkScanLimit, checkStorageLimit } from '@/app/actions/limits'

// Components
import { ToastContainer, useToast } from '@/components/ui/Toast'
import { UpgradeModal } from '@/components/ui/UpgradeModal'
import { UsageStatsCard } from '@/components/ui/UsageStatsCard'

type ScanStatus = 'idle' | 'uploading' | 'analyzing' | 'complete'

interface AnalysisResult {
    fileName: string
    score: number
    scanId: string
}

interface Props {
    userName: string
    userId: string
    recentScans: any[]
    usageStats: {
        isPro: boolean
        daily: { current: number; limit: number }
        monthly: { current: number; limit: number }
    } | null
}

export default function DashboardClient({ userName, userId, recentScans, usageStats }: Props) {
    const [status, setStatus] = useState<ScanStatus>('idle')
    const [progress, setProgress] = useState(0)
    const [currentStep, setCurrentStep] = useState('')
    const [result, setResult] = useState<AnalysisResult | null>(null)
    const [isDragging, setIsDragging] = useState(false)

    // UI States
    const { toasts, addToast, removeToast } = useToast()
    const [showUpgradeModal, setShowUpgradeModal] = useState(false)
    const [upgradeReason, setUpgradeReason] = useState('')

    const router = useRouter()
    const supabase = createClient()

    // Handle analysis progress text cycling
    useEffect(() => {
        let progressInterval: NodeJS.Timeout
        let textInterval: NodeJS.Timeout

        if (status === 'analyzing') {
            setProgress(0)
            const steps = [
                'Initializing Gemini AI...',
                'Extracting frames and audio...',
                'Identifying text on screen (OCR)...',
                'Checking for banned symbols...',
                'Analyzing audio for copyright...',
                'Evaluating legal compliance...',
                'Generating final report...'
            ]
            let stepIndex = 0
            setCurrentStep(steps[0])

            // Fake progress that slows down
            progressInterval = setInterval(() => {
                setProgress(prev => {
                    if (prev >= 90) return 90
                    // Move faster at start, slower at end
                    const increment = Math.max(0.5, (90 - prev) / 20)
                    return prev + increment
                })
            }, 200)

            // Cycle text messages
            textInterval = setInterval(() => {
                stepIndex = (stepIndex + 1) % steps.length
                if (stepIndex < steps.length) {
                    setCurrentStep(steps[stepIndex])
                }
            }, 2500)
        }

        return () => {
            if (progressInterval) clearInterval(progressInterval)
            if (textInterval) clearInterval(textInterval)
        }
    }, [status])

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(true)
    }, [])

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(false)
    }, [])

    const startAnalysis = async (file: File) => {
        if (!file.type.startsWith('video/')) {
            addToast('error', 'Invalid File', 'Please upload a valid video file (MP4, MOV).')
            return
        }

        // Check Scan Limits before starting upload
        const limitCheck = await checkScanLimit()
        if (!limitCheck.allowed) {
            setUpgradeReason(limitCheck.reason || 'Limit reached')
            setShowUpgradeModal(true)
            return
        }

        // Check Storage Limits
        const storageCheck = await checkStorageLimit(file.size)
        if (!storageCheck.allowed) {
            setUpgradeReason(storageCheck.reason || 'Storage limit exceeded')
            setShowUpgradeModal(true)
            return
        }

        setStatus('uploading')
        setProgress(0)

        // 1. Create scan record
        const { data: scan, error } = await supabase
            .from('scans')
            .insert({
                user_id: userId,
                file_name: file.name,
                file_size: file.size,
                status: 'uploading'
            })
            .select()
            .single()

        if (error || !scan) {
            console.error('Error creating scan:', error)
            setStatus('idle')
            addToast('error', 'Database Error', 'Could not initialize scan. Please try again.')
            return
        }

        // 2. Upload File to Supabase with Progress (XHR)
        const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_')
        const filePath = `${userId}/${Date.now()}_${sanitizedFileName}`

        try {
            // Get Signed Upload URL to allow XHR upload
            const { data: uploadData, error: signError } = await supabase.storage
                .from('uploads')
                .createSignedUploadUrl(filePath)

            if (signError || !uploadData) throw signError

            // XHR Upload
            await new Promise<void>((resolve, reject) => {
                const xhr = new XMLHttpRequest()
                xhr.open('PUT', uploadData.signedUrl)
                xhr.setRequestHeader('Content-Type', file.type)

                xhr.upload.onprogress = (e) => {
                    if (e.lengthComputable) {
                        const percent = (e.loaded / e.total) * 100
                        setProgress(Math.round(percent))
                    }
                }

                xhr.onload = () => {
                    if (xhr.status >= 200 && xhr.status < 300) {
                        resolve()
                    } else {
                        reject(new Error(`Upload failed with status ${xhr.status}`))
                    }
                }

                xhr.onerror = () => reject(new Error('Network error during upload'))
                xhr.send(file)
            })

            // Update scan with file URL
            await supabase
                .from('scans')
                .update({ status: 'processing', file_url: filePath })
                .eq('id', scan.id)

            // 3. Trigger AI Analysis (Server Action)
            setStatus('analyzing')
            // Progress will be handled by useEffect

            const result = await analyzeContent(scan.id, filePath)

            if (!result.success) {
                throw new Error(result.error)
            }

            // Refresh data to show results
            router.refresh()

            // Fetch the final result
            const { data: finalScan } = await supabase
                .from('scans')
                .select('*')
                .eq('id', scan.id)
                .single()

            if (finalScan) {
                setResult({
                    fileName: file.name,
                    score: finalScan.compliance_score,
                    scanId: scan.id
                })
                setProgress(100)
                setStatus('complete')
                addToast('success', 'Analysis Complete', 'Your report is ready!')
            }

        } catch (err: any) {
            console.error('Process error:', err)
            await supabase.from('scans').update({ status: 'failed' }).eq('id', scan.id)
            setStatus('idle')

            // Show toast instead of alert
            addToast('error', 'Scan Failed', err.message || 'An unexpected error occurred.')
        }
    }

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(false)
        const files = e.dataTransfer.files
        if (files.length > 0) startAnalysis(files[0])
    }, [])

    const resetScan = () => {
        setStatus('idle')
        setResult(null)
        setProgress(0)
        router.refresh()
    }

    const handleLogout = async () => {
        await supabase.auth.signOut()
        router.push('/')
    }

    const formatDate = (dateString: string) => {
        const date = new Date(dateString)
        const now = new Date()
        const diffMs = now.getTime() - date.getTime()
        const diffMins = Math.floor(diffMs / 60000)
        const diffHours = Math.floor(diffMs / 3600000)
        const diffDays = Math.floor(diffMs / 86400000)

        if (diffMins < 60) return `${diffMins}m ago`
        if (diffHours < 24) return `${diffHours}h ago`
        if (diffDays === 1) return 'Yesterday'
        if (diffDays < 7) return `${diffDays}d ago`
        return date.toLocaleDateString()
    }

    return (
        <div className={styles.layout}>
            <ToastContainer toasts={toasts} removeToast={removeToast} />
            <UpgradeModal
                isOpen={showUpgradeModal}
                onClose={() => setShowUpgradeModal(false)}
                reason={upgradeReason}
            />

            <aside className={styles.sidebar}>
                <Link href="/" className={styles.logo}>
                    Creator<span className="text-gradient">Shield</span>
                </Link>

                <nav>
                    <Link href="/dashboard" className={`${styles.navItem} ${styles.navItemActive}`}>
                        <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
                        Dashboard
                    </Link>
                    <Link href="/dashboard/content" className={styles.navItem}>
                        <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9a2 2 0 00-2 2v5a2 2 0 01-2 2z" /></svg>
                        My Content
                    </Link>
                    <Link href="/dashboard/settings" className={styles.navItem}>
                        <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                        Settings
                    </Link>
                    <button onClick={handleLogout} className={styles.navItem} style={{ width: '100%', border: 'none', background: 'none', cursor: 'pointer', textAlign: 'left' }}>
                        <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                        Logout
                    </button>
                </nav>
            </aside>

            <main className={styles.main}>
                <header className={styles.header}>
                    <div style={{ flex: 1 }}>
                        <h1>Welcome back, {userName}</h1>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: '1rem' }}>
                            {recentScans.filter(s => s.status === 'completed' && s.compliance_score && s.compliance_score < 90).length > 0
                                ? `You have ${recentScans.filter(s => s.status === 'completed' && s.compliance_score && s.compliance_score < 90).length} pending alerts.`
                                : 'All your content is compliant!'}
                        </p>
                        {usageStats && (
                            <div style={{ maxWidth: '600px' }}>
                                <UsageStatsCard usageStats={usageStats} compact={true} />
                            </div>
                        )}
                    </div>
                    <button className="btn btn-primary" onClick={resetScan}>New Scan</button>
                </header>

                {status === 'idle' && (
                    <div
                        className={`${styles.uploadZone} ${isDragging ? styles.uploadZoneActive : ''}`}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                    >
                        <div style={{ fontSize: '3rem', marginBottom: '1.5rem', opacity: 0.8 }}>☁️</div>
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '0.75rem', fontWeight: 600 }}>Drop your video here</h3>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>Supports Video Files (MP4, MOV)</p>
                        <input
                            type="file"
                            accept="video/*"
                            style={{ display: 'none' }}
                            id="fileInput"
                            onChange={(e) => e.target.files?.[0] && startAnalysis(e.target.files[0])}
                        />
                        <label htmlFor="fileInput" className="btn btn-secondary" style={{ marginTop: '2rem', cursor: 'pointer', padding: '0.75rem 2rem' }}>
                            Browse Videos
                        </label>
                    </div>
                )}

                {(status === 'uploading' || status === 'analyzing') && (
                    <div className={`${styles.uploadZone} glass-panel`} style={{ borderStyle: 'solid', borderColor: 'rgba(99, 102, 241, 0.3)' }}>
                        <div className={styles.progressContainer}>
                            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', fontWeight: 600 }}>
                                {status === 'uploading' ? 'Uploading File...' : 'Analyzing Content...'}
                            </h3>
                            <div className={styles.progressBar}>
                                <div
                                    className={styles.progressFill}
                                    style={{ width: `${progress}%` }}
                                ></div>
                            </div>
                            <div className={styles.analysisStep} style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>
                                {status === 'uploading' ? (
                                    <span>{progress}% complete</span>
                                ) : (
                                    <span className="animate-pulse">
                                        ✨ {currentStep}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {status === 'complete' && result && (
                    <div className="animate-fade-in">
                        <div className="glass-panel" style={{ padding: '4rem', textAlign: 'center', marginBottom: '3rem', border: '1px solid var(--border-highlight)', borderRadius: '24px' }}>
                            <div style={{ fontSize: '4rem', marginBottom: '1.5rem' }}>🎉</div>
                            <h2 style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '1rem', letterSpacing: '-0.02em' }}>Analysis Complete!</h2>
                            <p style={{ color: 'var(--text-secondary)', marginBottom: '2.5rem', maxWidth: '500px', margin: '0 auto 2.5rem', fontSize: '1.1rem', lineHeight: '1.6' }}>
                                We've finished scanning <strong>{result.fileName}</strong>.
                                {result.score >= 90 ? ' Everything looks good!' : ' We found a few things you should look at.'}
                            </p>
                            <Link href={`/dashboard/report/${result.scanId}`} className="btn btn-primary" style={{ padding: '1rem 3rem', fontSize: '1.1rem' }}>
                                View Full Report
                            </Link>
                        </div>
                    </div>
                )}

                <h2 className={styles.sectionTitle}>
                    <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    Recent Scans
                </h2>

                {recentScans.length === 0 ? (
                    <div className={styles.emptyState}>
                        No scans yet. Upload your first video to get started!
                    </div>
                ) : (
                    recentScans.map((scan) => (
                        <div key={scan.id} className={styles.reportCard}>
                            <div className={`${styles.statusIcon} ${scan.compliance_score && scan.compliance_score < 80 ? styles.statusError :
                                scan.compliance_score && scan.compliance_score < 90 ? styles.statusWarning :
                                    styles.statusSuccess
                                }`}>
                                {scan.compliance_score && scan.compliance_score < 80 ?
                                    <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> :
                                    scan.compliance_score && scan.compliance_score < 90 ?
                                        <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg> :
                                        <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                }
                            </div>
                            <div style={{ flex: 1 }}>
                                <h4 style={{ fontWeight: 600, fontSize: '1.1rem', marginBottom: '0.25rem' }}>{scan.file_name}</h4>
                                <p className={styles.meta}>
                                    Scanned {formatDate(scan.created_at)}
                                    {scan.compliance_score && scan.compliance_score < 90 && ' • Issues Found'}
                                    {scan.compliance_score && scan.compliance_score >= 90 && ' • All Clear'}
                                </p>
                            </div>
                            <Link href={`/dashboard/report/${scan.id}`}>
                                <button className="btn btn-secondary" style={{ fontSize: '0.9rem', padding: '0.6rem 1.2rem' }}>
                                    View Report
                                </button>
                            </Link>
                        </div>
                    ))
                )}

            </main>
        </div>
    )
}
