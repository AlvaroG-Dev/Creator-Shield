'use client'

import { useState, useEffect, useCallback } from 'react'
import styles from './toast.module.css'

export type ToastType = 'success' | 'error' | 'warning'

export interface ToastMessage {
    id: string
    type: ToastType
    title: string
    message: string
}

interface ToastProps {
    toasts: ToastMessage[]
    removeToast: (id: string) => void
}

export function ToastContainer({ toasts, removeToast }: ToastProps) {
    if (toasts.length === 0) return null

    return (
        <div className={styles.toastContainer}>
            {toasts.map((toast) => (
                <div
                    key={toast.id}
                    className={`${styles.toast} ${toast.type === 'success' ? styles.toastSuccess :
                            toast.type === 'error' ? styles.toastError :
                                styles.toastWarning
                        }`}
                >
                    <div className={styles.toastIcon}>
                        {toast.type === 'success' && <div style={{ color: '#22c55e' }}>✓</div>}
                        {toast.type === 'error' && <div style={{ color: '#ef4444' }}>✕</div>}
                        {toast.type === 'warning' && <div style={{ color: '#eab308' }}>!</div>}
                    </div>
                    <div className={styles.toastContent}>
                        <div className={styles.toastTitle}>{toast.title}</div>
                        <div className={styles.toastMessage}>{toast.message}</div>
                    </div>
                    <button onClick={() => removeToast(toast.id)} className={styles.toastClose}>
                        ✕
                    </button>
                </div>
            ))}
        </div>
    )
}

// Hook to manage toasts
export function useToast() {
    const [toasts, setToasts] = useState<ToastMessage[]>([])

    const addToast = useCallback((type: ToastType, title: string, message: string) => {
        const id = Math.random().toString(36).substring(2, 9)
        const toast = { id, type, title, message }

        setToasts((prev) => [...prev, toast])

        // Auto remove
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id))
        }, 5000)
    }, [])

    const removeToast = useCallback((id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
    }, [])

    return { toasts, addToast, removeToast }
}
