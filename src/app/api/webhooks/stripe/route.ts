import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: '2025-11-17.clover',
})

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(req: Request) {
    const body = await req.text()
    const signature = (await headers()).get('stripe-signature') as string

    let event: Stripe.Event

    try {
        event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
    } catch (err: any) {
        return new NextResponse(`Webhook Error: ${err.message}`, { status: 400 })
    }

    const session = event.data.object as Stripe.Checkout.Session

    if (event.type === 'checkout.session.completed') {
        const userId = session.client_reference_id
        console.log('Webhook: Processing checkout.session.completed for user:', userId)

        if (!userId) {
            console.error('Webhook Error: No userId in session metadata')
            return new NextResponse('User ID not found in session', { status: 400 })
        }

        const updateData = {
            subscription_tier: 'pro',
            stripe_customer_id: session.customer as string,
            stripe_subscription_id: session.subscription as string
        }

        console.log('Webhook: Updating profile with:', updateData)

        // Update user subscription status
        const { error, data } = await supabase
            .from('profiles')
            .update(updateData)
            .eq('id', userId)
            .select()

        if (error) {
            console.error('Webhook Error updating profile:', error)
            return new NextResponse('Error updating profile: ' + error.message, { status: 500 })
        }

        console.log('Webhook: Profile updated successfully:', data)
    }

    return new NextResponse('ok', { status: 200 })
}
