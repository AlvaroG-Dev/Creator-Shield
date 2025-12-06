'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import Stripe from 'stripe'
import { createClient } from '@/utils/supabase/server'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: '2025-11-17.clover', // Use latest or what is installed, usually standard
})

export async function createCheckoutSession(priceId: string) {
    const supabase = await createClient()
    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        throw new Error('User not authenticated')
    }

    const origin = (await headers()).get('origin')

    const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
            {
                price: priceId,
                quantity: 1,
            },
        ],
        mode: 'subscription',
        success_url: `${origin}/dashboard/settings?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/dashboard/settings`,
        client_reference_id: user.id,
        customer_email: user.email,
        metadata: {
            userId: user.id,
        },
    })

    if (session.url) {
        redirect(session.url)
    }
}
