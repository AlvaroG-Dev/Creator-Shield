'use client'

import React from 'react'
import Link from 'next/link'
import { createCheckoutSession } from '@/app/actions/stripe' // Make sure this action handles strict parameters or adapts
import styles from './upgrade-modal.module.css'

interface UpgradeModalProps {
    isOpen: boolean
    onClose: () => void
    reason?: string
}

export function UpgradeModal({ isOpen, onClose, reason }: UpgradeModalProps) {
    if (!isOpen) return null

    const handleUpgrade = async () => {
        try {
            await createCheckoutSession('price_1Sb1vcQxQgRWi9fDzRmzcI5V') // Verify price ID
        } catch (err: any) {
            alert('Error: ' + err.message)
        }
    }

    return (
        <div className={styles.modalOverlay} onClick={onClose}>
            <div className={styles.modal} onClick={e => e.stopPropagation()}>
                <button className={styles.closeParams} onClick={onClose}>✕</button>

                <div className={styles.iconWrapper}>
                    💎
                </div>

                <h2 className={styles.title}>Unlock Unlimited Scanning</h2>

                <p className={styles.description}>
                    {reason || "You've reached the limits of your free plan."} <br />
                    Upgrade to Pro to analyze unlimited videos and get priority checks.
                </p>

                <div className={styles.actions}>
                    <button onClick={handleUpgrade} className="btn btn-primary" style={{ width: '100%' }}>
                        Upgrade for $20/mo
                    </button>
                    <button onClick={onClose} className="btn btn-secondary" style={{ width: '100%' }}>
                        Maybe Later
                    </button>
                </div>
            </div>
        </div>
    )
}
