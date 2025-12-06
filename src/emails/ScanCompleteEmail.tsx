import { Html, Body, Head, Heading, Hr, Container, Preview, Section, Text, Button } from '@react-email/components'
import * as React from 'react'

interface ScanCompleteEmailProps {
    userName: string
    videoName: string
    scanId: string
    score: number
}

export const ScanCompleteEmail = ({
    userName,
    videoName,
    scanId,
    score,
}: ScanCompleteEmailProps) => {
    const previewText = `Your scan for ${videoName} is complete!`

    return (
        <Html>
            <Head />
            <Preview>{previewText}</Preview>
            <Body style={main}>
                <Container style={container}>
                    <Heading style={h1}>Analysis Complete 🎉</Heading>
                    <Text style={text}>Hi {userName},</Text>
                    <Text style={text}>
                        We have finished analyzing your video <strong>{videoName}</strong>.
                    </Text>
                    <Section style={scoreSection}>
                        <Text style={scoreLabel}>Compliance Score</Text>
                        <Text style={{ ...scoreValue, color: score >= 90 ? '#22c55e' : score >= 80 ? '#eab308' : '#ef4444' }}>
                            {score}
                        </Text>
                    </Section>
                    <Text style={text}>
                        {score >= 90
                            ? 'Great job! Your video looks safe to publish.'
                            : 'We found some issues you might want to review before publishing.'}
                    </Text>
                    <Button
                        style={button}
                        href={`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard/report/${scanId}`}
                    >
                        View Full Report
                    </Button>
                    <Hr style={hr} />
                    <Text style={footer}>
                        CreatorShield Inc. • San Francisco, CA
                    </Text>
                </Container>
            </Body>
        </Html>
    )
}

const main = {
    backgroundColor: '#ffffff',
    fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Oxygen-Sans,Ubuntu,Cantarell,"Helvetica Neue",sans-serif',
}

const container = {
    margin: '0 auto',
    padding: '20px 0 48px',
    maxWidth: '560px',
}

const h1 = {
    fontSize: '24px',
    fontWeight: 'bold',
    margin: '40px 0',
    padding: '0',
    color: '#111',
    textAlign: 'center' as const,
}

const text = {
    color: '#333',
    fontSize: '16px',
    lineHeight: '26px',
}

const scoreSection = {
    textAlign: 'center' as const,
    margin: '32px 0',
    padding: '24px',
    backgroundColor: '#f9f9f9',
    borderRadius: '12px',
}

const scoreLabel = {
    fontSize: '14px',
    color: '#666',
    textTransform: 'uppercase' as const,
    fontWeight: 'bold',
    marginBottom: '8px',
}

const scoreValue = {
    fontSize: '48px',
    fontWeight: 'bold',
    margin: '0',
}

const button = {
    backgroundColor: '#6366f1',
    borderRadius: '6px',
    color: '#fff',
    fontSize: '16px',
    fontWeight: 'bold',
    textDecoration: 'none',
    textAlign: 'center' as const,
    display: 'block',
    padding: '12px',
    margin: '32px auto',
    width: '200px',
}

const hr = {
    borderColor: '#e6ebf1',
    margin: '20px 0',
}

const footer = {
    color: '#8898aa',
    fontSize: '12px',
    lineHeight: '16px',
    textAlign: 'center' as const,
}
