import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'CreatorShield | AI Legal Compliance for Creators',
  description: 'Protect your content with AI-powered copyright and compliance analysis.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
