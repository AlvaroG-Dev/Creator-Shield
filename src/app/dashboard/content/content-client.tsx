'use client'

import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import styles from './content.module.css'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
// Import Server Action for deleting
import { deleteScan } from '@/app/actions/delete'

interface ScanData {
    id: string
    name: string
    date: string
    status: 'clean' | 'warning' | 'critical' | 'processing'
    score: number | null
    duration: string
    size: string
    file_url?: string // Added optional file_url
}

interface Props {
    initialScans: ScanData[]
}

export default function ContentClient({ initialScans }: Props) {
    const [filter, setFilter] = useState<'all' | 'critical' | 'warning' | 'clean'>('all')
    const [search, setSearch] = useState('')
    const router = useRouter()
    const supabase = createClient()

    const filteredData = initialScans.filter(item => {
        const matchesFilter = filter === 'all' || item.status === filter
        const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase())
        return matchesFilter && matchesSearch
    })

    const handleLogout = async () => {
        await supabase.auth.signOut()
        router.push('/')
    }

    const handleDelete = async (id: string, fileUrl?: string) => {
        if (!confirm('Are you sure you want to delete this scan? This cannot be undone.')) return

        // If fileUrl is missing, pass empty string, the action handles it.
        const result = await deleteScan(id, fileUrl || '')

        if (result.success) {
            router.refresh()
        } else {
            alert('Failed to delete: ' + result.error)
        }
    }

    return (
        <div className={styles.layout}>
            <aside className={styles.sidebar}>
                <Link href="/" className={styles.logo}>
                    Creator<span className="text-gradient">Shield</span>
                </Link>

                <nav>
                    <Link href="/dashboard" className={styles.navItem}>
                        <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
                        Dashboard
                    </Link>
                    <Link href="/dashboard/content" className={`${styles.navItem} ${styles.navItemActive}`}>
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
                <div className={styles.header}>
                    <h1>My Content Library</h1>
                    <Link href="/dashboard" className="btn btn-primary">
                        <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" style={{ marginRight: '0.5rem' }}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                        Upload New
                    </Link>
                </div>

                <div className={styles.controls}>
                    <div style={{ position: 'relative', flex: 1 }}>
                        <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                        <input
                            type="text"
                            placeholder="Search files..."
                            className={styles.searchBar}
                            style={{ paddingLeft: '3rem' }}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                            className={`${styles.filterBtn} ${filter === 'all' ? styles.filterBtnActive : ''}`}
                            onClick={() => setFilter('all')}
                        >
                            All
                        </button>
                        <button
                            className={`${styles.filterBtn} ${filter === 'critical' ? styles.filterBtnActive : ''}`}
                            onClick={() => setFilter('critical')}
                        >
                            Critical
                        </button>
                        <button
                            className={`${styles.filterBtn} ${filter === 'warning' ? styles.filterBtnActive : ''}`}
                            onClick={() => setFilter('warning')}
                        >
                            Warning
                        </button>
                        <button
                            className={`${styles.filterBtn} ${filter === 'clean' ? styles.filterBtnActive : ''}`}
                            onClick={() => setFilter('clean')}
                        >
                            Clean
                        </button>
                    </div>
                </div>

                <div className={styles.tableContainer}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>File Name</th>
                                <th>Date</th>
                                <th>Status</th>
                                <th>Score</th>
                                <th>Duration</th>
                                <th>Size</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredData.map((item) => (
                                <tr key={item.id}>
                                    <td style={{ fontWeight: 500 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                            <span style={{ fontSize: '1.25rem', opacity: 0.8 }}>{item.name.endsWith('.mp3') ? '🎵' : '🎬'}</span>
                                            {item.name}
                                        </div>
                                    </td>
                                    <td style={{ color: 'var(--text-secondary)' }}>{item.date}</td>
                                    <td>
                                        <span className={`
                      ${styles.statusBadge} 
                      ${item.status === 'clean' ? styles.statusSuccess : ''}
                      ${item.status === 'warning' ? styles.statusWarning : ''}
                      ${item.status === 'critical' ? styles.statusCritical : ''}
                      ${item.status === 'processing' ? styles.statusProcessing : ''}
                    `}>
                                            {item.status === 'clean' && '✓ Clean'}
                                            {item.status === 'warning' && '⚠️ Warning'}
                                            {item.status === 'critical' && '! Critical'}
                                            {item.status === 'processing' && '⟳ Processing'}
                                        </span>
                                    </td>
                                    <td>
                                        {item.score !== null ? (
                                            <span className={`
                        ${styles.score}
                        ${item.score >= 95 ? styles.scoreGood : ''}
                        ${item.score < 95 && item.score >= 80 ? styles.scoreHigh : ''}
                        ${item.score < 80 ? styles.scoreLow : ''}
                      `}>
                                                {item.score}
                                            </span>
                                        ) : (
                                            <span style={{ color: 'var(--text-secondary)' }}>-</span>
                                        )}
                                    </td>
                                    <td style={{ color: 'var(--text-secondary)', fontFamily: 'monospace' }}>{item.duration}</td>
                                    <td style={{ color: 'var(--text-secondary)' }}>{item.size}</td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <Link href={`/dashboard/report/${item.id}`}>
                                                <button className={styles.actionBtn} title="View Report">
                                                    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                                </button>
                                            </Link>
                                            <button className={styles.actionBtn} title="Download">
                                                <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                                            </button>
                                            <button
                                                className={styles.actionBtn}
                                                title="Delete"
                                                style={{ color: '#ef4444' }}
                                                onClick={() => handleDelete(item.id, item.file_url)}
                                            >
                                                <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {filteredData.length === 0 && (
                        <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                            {initialScans.length === 0
                                ? 'No scans yet. Upload your first video to get started!'
                                : 'No files found matching your filters.'}
                        </div>
                    )}
                </div>
            </main>
        </div>
    )
}
