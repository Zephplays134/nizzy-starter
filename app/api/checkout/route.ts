import { auth } from '@/auth'
import { db } from '@/lib/db'
import { stripe } from '@/lib/stripe'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  try {
    // Keyless mode: no Stripe key means this fork runs fully free and checkout
    // is disabled, with a clear answer instead of a 500.
    if (!stripe) {
      return new NextResponse(
        JSON.stringify({
          error:
            'Payments are disabled: this fork runs fully free with no STRIPE_API_KEY set. Add one to enable checkout.'
        }),
        { status: 503, headers: { 'Content-Type': 'application/json' } }
      )
    }

    const user = await auth()

    if (!user || !user.user.id) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    const userSubscription = await db.userSubscription.findUnique({
      where: {
        userId: user.user.id
      }
    })

    if (userSubscription && userSubscription.stripeCustomerId) {
      const stripeSession = await stripe.billingPortal.sessions.create({
        customer: userSubscription.stripeCustomerId,
        return_url: process.env.APP_URL
      })

      return new NextResponse(JSON.stringify({ url: stripeSession.url }))
    }

    const stripeSession = await stripe.checkout.sessions.create({
      success_url: process.env.APP_URL,
      cancel_url: process.env.APP_URL,
      payment_method_types: ['card'],

      mode: 'subscription',
      billing_address_collection: 'auto',
      customer_email: user?.user.email!,

      line_items: [
        {
          price_data: {
            currency: 'USD',
            product_data: {
              name: 'Your SaaS Subscription Name',
              description: 'Saas Subscription Description'
            },
            // cost (change this to the price of your product)
            unit_amount: 899,
            recurring: {
              interval: 'month'
            }
          },
          quantity: 1
        }
      ],
      metadata: {
        userId: user.user.id
      }
    })
    return new NextResponse(JSON.stringify({ url: stripeSession.url }))
  } catch (error) {
    console.log('[STRIPE_GET]', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}
