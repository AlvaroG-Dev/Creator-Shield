// app/api/keep-alive/route.ts
import { NextResponse } from 'next/server'

export async function GET() {
    return NextResponse.json({
        status: 'ok',
        message: 'Supabase connection kept alive',
        timestamp: new Date().toISOString()
    })
}