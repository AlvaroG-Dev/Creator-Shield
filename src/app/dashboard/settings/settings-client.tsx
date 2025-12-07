'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import styles from './settings.module.css'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { createCheckoutSession } from '@/app/actions/stripe'
import { StorageDisplay } from '@/components/ui/StorageDisplay'
import { UsageStatsCard } from '@/components/ui/UsageStatsCard'

interface Props {
    user: any
    profile: any
    usageStats: {
        isPro: boolean
        daily: { current: number; limit: number }
        monthly: { current: number; limit: number }
    } | null
    storageUsage: {
        currentStorage: number
        maxStorage: number
        percentage: number
        currentFormatted: string
        maxFormatted: string
        isPro: boolean
    } | null
}

export default function SettingsClient({ user, profile, usageStats, storageUsage }: Props) {
    const [fullName, setFullName] = useState(profile?.full_name || '')
    const [emailAlerts, setEmailAlerts] = useState(profile?.email_alerts ?? true)
    const [weeklyDigest, setWeeklyDigest] = useState(profile?.weekly_digest ?? false)
    const [theme, setTheme] = useState(profile?.theme || 'system')
    const [loading, setLoading] = useState(false)
    const router = useRouter()
    const searchParams = useSearchParams()
    const supabase = createClient()

    const handleToggle = async (field: string, value: boolean) => {
        if (field === 'email_alerts') setEmailAlerts(value)
        if (field === 'weekly_digest') setWeeklyDigest(value)

        const { error } = await supabase
            .from('profiles')
            .update({ [field]: value })
            .eq('id', user.id)

        if (error) {
            console.error('Error updating settings:', error)
            alert('Failed to save settings')
            // Revert on error
            if (field === 'email_alerts') setEmailAlerts(!value)
            if (field === 'weekly_digest') setWeeklyDigest(!value)
        }
    }

    const handleThemeChange = async (newTheme: string) => {
        setTheme(newTheme)
        const { error } = await supabase
            .from('profiles')
            .update({ theme: newTheme })
            .eq('id', user.id)

        if (error) {
            console.error('Error updating theme:', error)
            alert('Failed to save theme')
        }
    }

    useEffect(() => {
        if (searchParams.get('session_id')) {
            // Wait a moment for webhook to process
            const timer = setTimeout(() => {
                router.refresh()
            }, 1000)
            return () => clearTimeout(timer)
        }

        if (searchParams.get('auto_upgrade') === 'true' && profile?.subscription_tier !== 'pro') {
            // Auto-trigger upgrade flow
            const initiateUpgrade = async () => {
                try {
                    await createCheckoutSession('price_1Sb1vcQxQgRWi9fDzRmzcI5V')
                } catch (err: any) {
                    alert('Error initiating checkout: ' + err.message)
                }
            }
            initiateUpgrade()
        }
    }, [searchParams, router, profile])

    const handleLogout = async () => {
        await supabase.auth.signOut()
        router.push('/')
    }

    const handleUpdateProfile = async () => {
        setLoading(true)
        const { error } = await supabase
            .from('profiles')
            .update({ full_name: fullName })
            .eq('id', user.id)

        setLoading(false)
        if (error) {
            alert('Error updating profile: ' + error.message)
        } else {
            alert('Profile updated successfully!')
            router.refresh()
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
                    <Link href="/dashboard/content" className={styles.navItem}>
                        <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9a2 2 0 00-2 2v5a2 2 0 01-2 2z" /></svg>
                        My Content
                    </Link>
                    <Link href="/dashboard/settings" className={`${styles.navItem} ${styles.navItemActive}`}>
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
                    <h1>Settings</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>Manage your account and preferences</p>
                </div>

                <div className={styles.section}>
                    <div className={styles.sectionTitle}>
                        <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                        Profile Information
                    </div>

                    <div className={styles.formGroup}>
                        <label>Email Address</label>
                        <input className={styles.input} type="email" value={user.email} disabled />
                        <small style={{ display: 'block', marginTop: '0.5rem', color: 'var(--text-secondary)' }}>
                            Email cannot be changed securely at this time.
                        </small>
                    </div>

                    <div className={styles.formGroup}>
                        <label>Full Name</label>
                        <input
                            className={styles.input}
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Enter your name"
                        />
                    </div>

                    <button className={styles.saveBtn} onClick={handleUpdateProfile} disabled={loading}>
                        {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>

                <div className={styles.section}>
                    <div className={styles.sectionTitle}>
                        <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
                        Subscription & Billing
                    </div>
                    <div style={{ padding: '1rem', background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.2)', borderRadius: '12px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <h4 style={{ color: '#818cf8', marginBottom: '0.25rem' }}>
                                    Current Plan: {profile?.subscription_tier === 'pro' ? 'Pro' : 'Free'}
                                </h4>
                                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                                    {profile?.subscription_tier === 'pro'
                                        ? 'You have access to all premium features.'
                                        : 'You are on the basic plan.'}
                                </p>
                            </div>
                            {profile?.subscription_tier !== 'pro' ? (
                                <button
                                    className="btn btn-secondary"
                                    style={{ fontSize: '0.9rem' }}
                                    onClick={async () => {
                                        try {
                                            // TODO: Replace with your actual Stripe Price ID
                                            await createCheckoutSession('price_1Sb1vcQxQgRWi9fDzRmzcI5V')
                                        } catch (err: any) {
                                            alert('Error initiating checkout: ' + err.message)
                                        }
                                    }}
                                >
                                    Upgrade to Pro
                                </button>
                            ) : (
                                <button className="btn btn-secondary" style={{ fontSize: '0.9rem', opacity: 0.5, cursor: 'default' }}>Active</button>
                            )}
                        </div>
                    </div>


                    {/* Usage Limits Section */}
                    {usageStats && (
                        <div style={{ marginTop: '1.5rem' }}>
                            <UsageStatsCard usageStats={usageStats} />
                        </div>
                    )}

                    <StorageDisplay />
                </div>

                <div className={styles.section}>
                    <div className={styles.sectionTitle}>
                        <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                        Notifications
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <div>
                            <h4 style={{ fontWeight: 500, marginBottom: '0.25rem' }}>Email Alerts</h4>
                            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Receive emails when scans are completed.</p>
                        </div>
                        <label className={styles.toggleSwitch}>
                            <input
                                type="checkbox"
                                checked={emailAlerts}
                                onChange={(e) => handleToggle('email_alerts', e.target.checked)}
                            />
                            <span className={styles.slider}></span>
                        </label>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <h4 style={{ fontWeight: 500, marginBottom: '0.25rem' }}>Weekly Digest</h4>
                            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Get a summary of your compliance status every week.</p>
                        </div>
                        <label className={styles.toggleSwitch}>
                            <input
                                type="checkbox"
                                checked={weeklyDigest}
                                onChange={(e) => handleToggle('weekly_digest', e.target.checked)}
                            />
                            <span className={styles.slider}></span>
                        </label>
                    </div>
                </div>

                <div className={styles.section}>
                    <div className={styles.sectionTitle}>
                        <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" /></svg>
                        Appearance
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <h4 style={{ fontWeight: 500, marginBottom: '0.25rem' }}>Theme</h4>
                            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Select your preferred interface theme.</p>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem', background: 'rgba(0,0,0,0.2)', padding: '0.25rem', borderRadius: '8px' }}>
                            {['dark', 'light', 'system'].map((t) => (
                                <button
                                    key={t}
                                    className={theme === t ? styles.themeBtnActive : styles.themeBtn}
                                    onClick={() => handleThemeChange(t)}
                                    style={{ textTransform: 'capitalize' }}
                                >
                                    {t}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className={styles.section} style={{ borderColor: 'rgba(239, 68, 68, 0.3)' }}>
                    <div className={styles.sectionTitle} style={{ color: '#ef4444' }}>
                        <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                        Danger Zone
                    </div>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem', fontSize: '0.9rem' }}>
                        Once you delete your account, there is no going back. Please be certain.
                    </p>
                    <button className="btn" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.2)', width: '100%', justifyContent: 'center' }}>
                        Delete Account
                    </button>
                </div>
            </main>
        </div>
    )
}
