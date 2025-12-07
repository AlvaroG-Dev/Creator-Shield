'use server'

import { createClient } from '@/utils/supabase/server'
import fs from 'fs'
import path from 'path'
import os from 'os'
import { render } from '@react-email/render'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { GoogleAIFileManager } from '@google/generative-ai/server'
import { checkScanLimit, incrementScanUsage } from './limits'
import { checkApiQuota, incrementApiQuota, logApiError, getModelForUser } from './api-quota'
import { Resend } from 'resend'
import { ScanCompleteEmail } from '@/emails/ScanCompleteEmail'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)
const fileManager = new GoogleAIFileManager(process.env.GEMINI_API_KEY!)
const resend = new Resend(process.env.RESEND_API_KEY)

export async function analyzeContent(scanId: string, filePath: string) {
    const supabase = await createClient()

    // 0. Enforce User Limits
    const limitCheck = await checkScanLimit()
    if (!limitCheck.allowed) {
        await supabase.from('scans').update({ status: 'failed' }).eq('id', scanId)
        return { success: false, error: limitCheck.reason }
    }

    // 0.1. Check API Quota
    const modelName = await getModelForUser()
    const quotaCheck = await checkApiQuota(modelName)
    if (!quotaCheck.allowed) {
        await supabase.from('scans').update({ status: 'failed' }).eq('id', scanId)
        return {
            success: false,
            error: `⚠️ Service temporarily unavailable: ${quotaCheck.reason}\n\nOur AI service has reached its daily processing limit. This is a temporary limitation that will reset in a few hours. We apologize for the inconvenience!`
        }
    }

    try {
        // 1. Download file from Supabase
        const { data: fileData, error: downloadError } = await supabase.storage
            .from('uploads')
            .download(filePath)

        if (downloadError) throw new Error(`Download failed: ${downloadError.message}`)

        // 2. Save to temp file (Gemini needs a file path)
        const tempFilePath = path.join(os.tmpdir(), `scan_${scanId}_${Date.now()}.${filePath.split('.').pop()}`)
        const fileBuffer = Buffer.from(await fileData.arrayBuffer())
        await fs.promises.writeFile(tempFilePath, fileBuffer)

        // 3. Upload to Gemini
        console.log('Uploading to Gemini...')
        const uploadResult = await fileManager.uploadFile(tempFilePath, {
            mimeType: fileData.type,
            displayName: `Scan ${scanId}`,
        })

        // 4. Wait for processing (if video)
        let file = await fileManager.getFile(uploadResult.file.name)
        while (file.state === 'PROCESSING') {
            await new Promise((resolve) => setTimeout(resolve, 2000))
            file = await fileManager.getFile(uploadResult.file.name)
        }

        if (file.state === 'FAILED') throw new Error('Gemini file processing failed')

        // 5. Analyze with Gemini
        console.log(`Analyzing with Gemini (${modelName})...`)
        // Use JSON mode to force structured output
        const model = genAI.getGenerativeModel({
            model: modelName,
            generationConfig: { responseMimeType: "application/json" }
        })

        const prompt = `
      Act as a legal compliance assistant for video content creators.
      Your goal is to help them identify potential issues, not to be excessively punitive.

      **Task: Perform visual text recognition (OCR) and audio analysis.**
      Identify and flag issues in these categories:
      1. **Suspicious Links**: URL shorteners or links that look spammy or lead to unverified sites. (Category: "banned_symbol")
      2. **Financial Promotion**: Apps or sites related to trading, crypto, or betting. These usually require a "Financial Advice" disclaimer. (Category: "ad_disclosure")
      3. **Brand Visibility**: Prominent logos that might need blurring (e.g., on laptops, shirts). (Category: "ad_disclosure")
      4. **Copyright**: Commercial music or segments from movies/TV. (Category: "copyright")
      5. **Restricted Content**: Hate speech, nudity, or dangerous acts. (Category: "banned_symbol")

      **Scoring Rubric (Balanced):**
      - **Start with 100.**
      - **-20 Points (Critical):** Dangerous content, hate speech, or blatantly scammy URLs. Severity: "critical"
      - **-10 Points (Major):** Valid but strictly regulated topics (e.g., trading apps without disclaimer, copyrighted music). Severity: "warning"
      - **-5 Points (Minor):** Minor issues like visible brand logos, missing soft ad disclosures. Severity: "info"
      - *Note: Don't deduct multiple times for the exact same issue appearing in consecutive frames. Group them.*

      Return result as strict JSON:
      {
        "score": number (0-100),
        "issues": [
          {
            "timestamp_start": number,
            "severity": "critical" | "warning" | "info",
            "category": "copyright" | "ad_disclosure" | "banned_symbol" | "privacy" | "other",
            "description": "Clear description (e.g. 'Trading app visible on screen without disclaimer', 'Commercial song detected')",
            "ai_suggestion": "Helpful fix (e.g. 'Add a disclaimer', 'Blur this area')"
          }
        ]
      }
    `

        const result = await model.generateContent([
            { fileData: { mimeType: uploadResult.file.mimeType, fileUri: uploadResult.file.uri } },
            { text: prompt }
        ])

        const responseText = result.response.text()

        // Track API usage
        const tokensUsed = result.response.usageMetadata?.totalTokenCount || 0
        await incrementApiQuota(modelName, tokensUsed)

        // Robust JSON extraction: Find the first '{' and last '}'
        const jsonMatch = responseText.match(/\{[\s\S]*\}/);
        const jsonStr = jsonMatch ? jsonMatch[0] : responseText;

        let analysis;
        try {
            analysis = JSON.parse(jsonStr)
        } catch (e) {
            console.error("Failed to parse JSON:", responseText)
            throw new Error("AI returned invalid JSON format")
        }

        // 6. Save results to Supabase
        await supabase.from('scans').update({
            status: 'completed',
            compliance_score: analysis.score,
            duration_seconds: 900, // Mock duration for now, or get from metadata
            model_used: modelName
        }).eq('id', scanId)

        // 6.1. Increment usage counters
        await incrementScanUsage()

        if (analysis.issues.length > 0) {
            const validSeverities = ['critical', 'warning', 'info'];
            const issuesToInsert = analysis.issues.map((issue: any) => ({
                scan_id: scanId,
                timestamp_start: issue.timestamp_start,
                // Fallback to 'info' if severity is invalid
                severity: validSeverities.includes(issue.severity) ? issue.severity : 'info',
                category: issue.category,
                description: issue.description,
                ai_suggestion: issue.ai_suggestion
            }))

            const { error: insertError } = await supabase.from('scan_issues').insert(issuesToInsert)

            if (insertError) {
                console.error("Error inserting issues into DB:", insertError)
                // We don't throw here to avoid failing the whole scan if just issues fail
            }
        }

        // 7. Send Email Notification (only if user has enabled email alerts)
        const { data: { user } } = await supabase.auth.getUser()
        if (user && user.email) {
            // Get profile with email_alerts preference
            const { data: profile } = await supabase
                .from('profiles')
                .select('full_name, email_alerts')
                .eq('id', user.id)
                .single()

            // Only send email if user has email alerts enabled
            if (profile?.email_alerts !== false) {
                const userName = profile?.full_name || 'Creator'

                // Get scan details to get the actual filename
                const { data: scanData } = await supabase
                    .from('scans')
                    .select('file_name')
                    .eq('id', scanId)
                    .single()

                const videoName = scanData?.file_name || 'Your video'

                try {
                    const emailHtml = await render(ScanCompleteEmail({
                        userName,
                        videoName,
                        scanId,
                        score: analysis.score
                    }))

                    // We don't await this to keep response fast
                    resend.emails.send({
                        from: 'CreatorShield <onboarding@resend.dev>', // Test domain for Resend
                        to: user.email,
                        subject: `Analysis Complete: ${videoName}`,
                        html: emailHtml,
                    }).catch(e => console.error('Failed to send email:', e))
                } catch (renderError) {
                    console.error('Failed to render email:', renderError)
                }
            }
        }

        // Cleanup
        await fs.promises.unlink(tempFilePath)
        // await fileManager.deleteFile(uploadResult.file.name) // Optional: keep for a bit or delete

        return { success: true, scanId }

    } catch (error: any) {
        console.error('Analysis failed:', error)

        // Log API errors for quota tracking
        if (error.message?.includes('quota') || error.message?.includes('rate limit') || error.status === 429) {
            await logApiError(modelName, error.message)
        }

        await supabase.from('scans').update({ status: 'failed' }).eq('id', scanId)
        return { success: false, error: error.message }
    }
}
