import Stripe from 'stripe'

// Keyless mode: payments are optional in this fork. Without STRIPE_API_KEY the
// app runs fully free and checkout answers that payments are disabled instead
// of crashing.
export const stripe = process.env.STRIPE_API_KEY
  ? new Stripe(process.env.STRIPE_API_KEY, {
      apiVersion: '2023-10-16',
      typescript: true
    })
  : null
