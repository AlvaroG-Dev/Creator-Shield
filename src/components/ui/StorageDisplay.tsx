'use client'

import { useEffect, useState } from 'react'
import { getStorageUsage } from '@/app/actions/limits'
import styles from './storage-display.module.css'

interface StorageInfo {
    currentStorage: number
    maxStorage: number
    percentage: number
    currentFormatted: string
    maxFormatted: string
    isPro: boolean
}

export function StorageDisplay() {
    const [storage, setStorage] = useState<StorageInfo | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function loadStorage() {
            const data = await getStorageUsage()
            setStorage(data)
            setLoading(false)
        }
        loadStorage()
    }, [])

    if (loading) {
        return (
            <div className={styles.container}>
                <div className={styles.loading}>Loading storage info...</div>
            </div>
        )
    }

    if (!storage) return null

    const isNearLimit = storage.percentage > 80
    const isAtLimit = storage.percentage >= 100

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h3>Storage Usage</h3>
                <span className={styles.badge}>
                    {storage.isPro ? 'Pro Plan' : 'Free Plan'}
                </span>
            </div>

            <div className={styles.stats}>
                <div className={styles.statItem}>
                    <span className={styles.statLabel}>Used</span>
                    <span className={styles.statValue}>{storage.currentFormatted}</span>
                </div>
                <div className={styles.statItem}>
                    <span className={styles.statLabel}>Total</span>
                    <span className={styles.statValue}>{storage.maxFormatted}</span>
                </div>
            </div>

            <div className={styles.progressContainer}>
                <div className={styles.progressBar}>
                    <div
                        className={`${styles.progressFill} ${isAtLimit ? styles.progressDanger :
                                isNearLimit ? styles.progressWarning :
                                    styles.progressNormal
                            }`}
                        style={{ width: `${Math.min(storage.percentage, 100)}%` }}
                    />
                </div>
                <span className={styles.percentage}>
                    {storage.percentage.toFixed(1)}% used
                </span>
            </div>

            {isNearLimit && !storage.isPro && (
                <div className={styles.warning}>
                    ⚠️ You're running low on storage. Upgrade to Pro for 10 GB!
                </div>
            )}
        </div>
    )
}
