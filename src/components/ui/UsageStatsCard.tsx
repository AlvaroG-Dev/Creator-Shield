'use client'

interface UsageStatsCardProps {
    usageStats: {
        isPro: boolean
        daily: { current: number; limit: number }
        monthly: { current: number; limit: number }
    }
    compact?: boolean
}

export function UsageStatsCard({ usageStats, compact = false }: UsageStatsCardProps) {
    const dailyPercentage = Math.min((usageStats.daily.current / usageStats.daily.limit) * 100, 100)
    const monthlyPercentage = Math.min((usageStats.monthly.current / usageStats.monthly.limit) * 100, 100)

    const dailyRemaining = usageStats.daily.limit - usageStats.daily.current
    const monthlyRemaining = usageStats.monthly.limit - usageStats.monthly.current

    const getDailyColor = () => {
        if (dailyPercentage >= 100) return { bg: 'rgba(239, 68, 68, 0.1)', border: 'rgba(239, 68, 68, 0.2)', text: '#ef4444', gradient: 'linear-gradient(90deg, #ef4444, #dc2626)' }
        if (dailyPercentage >= 80) return { bg: 'rgba(234, 179, 8, 0.1)', border: 'rgba(234, 179, 8, 0.2)', text: '#eab308', gradient: 'linear-gradient(90deg, #eab308, #ca8a04)' }
        return { bg: 'rgba(16, 185, 129, 0.1)', border: 'rgba(16, 185, 129, 0.2)', text: '#10b981', gradient: 'linear-gradient(90deg, #10b981, #059669)' }
    }

    const getMonthlyColor = () => {
        if (monthlyPercentage >= 100) return { bg: 'rgba(239, 68, 68, 0.1)', border: 'rgba(239, 68, 68, 0.2)', text: '#ef4444', gradient: 'linear-gradient(90deg, #ef4444, #dc2626)' }
        if (monthlyPercentage >= 80) return { bg: 'rgba(234, 179, 8, 0.1)', border: 'rgba(234, 179, 8, 0.2)', text: '#eab308', gradient: 'linear-gradient(90deg, #eab308, #ca8a04)' }
        return { bg: 'rgba(99, 102, 241, 0.1)', border: 'rgba(99, 102, 241, 0.2)', text: '#818cf8', gradient: 'linear-gradient(90deg, #6366f1, #8b5cf6)' }
    }

    const dailyColors = getDailyColor()
    const monthlyColors = getMonthlyColor()

    if (compact) {
        return (
            <div style={{
                display: 'flex',
                gap: '1rem',
                padding: '1rem',
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
                borderRadius: '12px',
                backdropFilter: 'blur(10px)',
            }}>
                {/* Daily Compact */}
                <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            Today
                        </span>
                        <span style={{ fontSize: '0.875rem', fontWeight: 700, color: dailyColors.text }}>
                            {dailyRemaining > 0 ? `${dailyRemaining} left` : 'Limit reached'}
                        </span>
                    </div>
                    <div style={{
                        height: '4px',
                        background: 'rgba(255, 255, 255, 0.05)',
                        borderRadius: '2px',
                        overflow: 'hidden',
                        position: 'relative'
                    }}>
                        <div style={{
                            width: `${dailyPercentage}%`,
                            height: '100%',
                            background: dailyColors.gradient,
                            borderRadius: '2px',
                            transition: 'width 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
                            boxShadow: `0 0 8px ${dailyColors.text}40`
                        }} />
                    </div>
                </div>

                {/* Monthly Compact */}
                <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            This Month
                        </span>
                        <span style={{ fontSize: '0.875rem', fontWeight: 700, color: monthlyColors.text }}>
                            {monthlyRemaining > 0 ? `${monthlyRemaining} left` : 'Limit reached'}
                        </span>
                    </div>
                    <div style={{
                        height: '4px',
                        background: 'rgba(255, 255, 255, 0.05)',
                        borderRadius: '2px',
                        overflow: 'hidden',
                        position: 'relative'
                    }}>
                        <div style={{
                            width: `${monthlyPercentage}%`,
                            height: '100%',
                            background: monthlyColors.gradient,
                            borderRadius: '2px',
                            transition: 'width 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
                            boxShadow: `0 0 8px ${monthlyColors.text}40`
                        }} />
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div style={{
            background: 'rgba(255, 255, 255, 0.02)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '16px',
            padding: '1.5rem',
            backdropFilter: 'blur(20px)',
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Decorative gradient overlay */}
            <div style={{
                position: 'absolute',
                top: 0,
                right: 0,
                width: '200px',
                height: '200px',
                background: 'radial-gradient(circle, rgba(99, 102, 241, 0.1) 0%, transparent 70%)',
                pointerEvents: 'none'
            }} />

            {/* Header */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '1.5rem',
                position: 'relative'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '10px',
                        background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.25rem',
                        boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)'
                    }}>
                        📊
                    </div>
                    <div>
                        <h3 style={{
                            fontSize: '1.1rem',
                            fontWeight: 700,
                            color: 'var(--text-primary)',
                            marginBottom: '0.125rem',
                            letterSpacing: '-0.01em'
                        }}>
                            Usage Limits
                        </h3>
                        <p style={{
                            fontSize: '0.8rem',
                            color: 'var(--text-secondary)',
                            fontWeight: 500
                        }}>
                            {usageStats.isPro ? (
                                <span style={{ color: '#818cf8' }}>✨ Pro Plan</span>
                            ) : (
                                <span>Free Plan</span>
                            )}
                        </p>
                    </div>
                </div>

                {!usageStats.isPro && (dailyRemaining <= 0 || monthlyRemaining <= 0) && (
                    <div style={{
                        padding: '0.5rem 1rem',
                        background: 'linear-gradient(135deg, rgba(251, 191, 36, 0.15), rgba(245, 158, 11, 0.15))',
                        border: '1px solid rgba(251, 191, 36, 0.3)',
                        borderRadius: '8px',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        color: '#fbbf24',
                        letterSpacing: '0.02em'
                    }}>
                        ⚡ Upgrade Available
                    </div>
                )}
            </div>

            {/* Daily Usage */}
            <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: 'var(--text-secondary)',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em'
                        }}>
                            Daily Scans
                        </span>
                        <div style={{
                            padding: '0.125rem 0.5rem',
                            background: dailyColors.bg,
                            border: `1px solid ${dailyColors.border}`,
                            borderRadius: '4px',
                            fontSize: '0.7rem',
                            fontWeight: 700,
                            color: dailyColors.text
                        }}>
                            {usageStats.daily.current}/{usageStats.daily.limit}
                        </div>
                    </div>
                    <span style={{
                        fontSize: '1.25rem',
                        fontWeight: 800,
                        color: dailyColors.text,
                        textShadow: `0 0 20px ${dailyColors.text}40`
                    }}>
                        {dailyRemaining > 0 ? dailyRemaining : '0'}
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, marginLeft: '0.25rem', color: 'var(--text-secondary)' }}>
                            remaining
                        </span>
                    </span>
                </div>
                <div style={{
                    height: '8px',
                    background: 'rgba(255, 255, 255, 0.05)',
                    borderRadius: '4px',
                    overflow: 'hidden',
                    position: 'relative',
                    boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.2)'
                }}>
                    <div style={{
                        width: `${dailyPercentage}%`,
                        height: '100%',
                        background: dailyColors.gradient,
                        borderRadius: '4px',
                        transition: 'width 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
                        boxShadow: `0 0 12px ${dailyColors.text}60`,
                        position: 'relative',
                        overflow: 'hidden'
                    }}>
                        <div style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent)',
                            animation: 'shimmer 2s infinite'
                        }} />
                    </div>
                </div>
            </div>

            {/* Monthly Usage */}
            <div>
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: 'var(--text-secondary)',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em'
                        }}>
                            Monthly Scans
                        </span>
                        <div style={{
                            padding: '0.125rem 0.5rem',
                            background: monthlyColors.bg,
                            border: `1px solid ${monthlyColors.border}`,
                            borderRadius: '4px',
                            fontSize: '0.7rem',
                            fontWeight: 700,
                            color: monthlyColors.text
                        }}>
                            {usageStats.monthly.current}/{usageStats.monthly.limit}
                        </div>
                    </div>
                    <span style={{
                        fontSize: '1.25rem',
                        fontWeight: 800,
                        color: monthlyColors.text,
                        textShadow: `0 0 20px ${monthlyColors.text}40`
                    }}>
                        {monthlyRemaining > 0 ? monthlyRemaining : '0'}
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, marginLeft: '0.25rem', color: 'var(--text-secondary)' }}>
                            remaining
                        </span>
                    </span>
                </div>
                <div style={{
                    height: '8px',
                    background: 'rgba(255, 255, 255, 0.05)',
                    borderRadius: '4px',
                    overflow: 'hidden',
                    position: 'relative',
                    boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.2)'
                }}>
                    <div style={{
                        width: `${monthlyPercentage}%`,
                        height: '100%',
                        background: monthlyColors.gradient,
                        borderRadius: '4px',
                        transition: 'width 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
                        boxShadow: `0 0 12px ${monthlyColors.text}60`,
                        position: 'relative',
                        overflow: 'hidden'
                    }}>
                        <div style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent)',
                            animation: 'shimmer 2s infinite'
                        }} />
                    </div>
                </div>
            </div>

            {/* Upgrade CTA for free users who reached limit */}
            {!usageStats.isPro && (dailyRemaining <= 0 || monthlyRemaining <= 0) && (
                <div style={{
                    marginTop: '1.5rem',
                    padding: '1rem',
                    background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(139, 92, 246, 0.1))',
                    border: '1px solid rgba(99, 102, 241, 0.2)',
                    borderRadius: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem'
                }}>
                    <div style={{ fontSize: '1.5rem' }}>🚀</div>
                    <div style={{ flex: 1 }}>
                        <p style={{ fontSize: '0.85rem', fontWeight: 600, color: '#818cf8', marginBottom: '0.25rem' }}>
                            Need more scans?
                        </p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                            Upgrade to Pro for 10 daily scans and 50 monthly scans
                        </p>
                    </div>
                </div>
            )}

            <style jsx>{`
                @keyframes shimmer {
                    0% { transform: translateX(-100%); }
                    100% { transform: translateX(100%); }
                }
            `}</style>
        </div>
    )
}
