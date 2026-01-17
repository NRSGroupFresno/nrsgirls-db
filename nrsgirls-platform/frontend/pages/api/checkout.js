import Stripe from 'stripe';

/**
 * Stripe Checkout API Route
 * 
 * Creates a Stripe Checkout session for subscription purchases.
 * 
 * Required Environment Variables:
 * - STRIPE_SECRET_KEY: Your Stripe secret key (starts with sk_test_ or sk_live_)
 * 
 * Setup Instructions:
 * 1. Create a .env.local file in the frontend/nextjs directory
 * 2. Add: STRIPE_SECRET_KEY=sk_test_your_key_here
 * 3. For production, set this in Vercel/Render environment variables
 * 
 * Testing:
 * - Use test mode keys from https://dashboard.stripe.com/test/apikeys
 * - Test card: 4242 4242 4242 4242, any future expiry, any CVC
 */

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Validate environment variable
  const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeSecretKey || stripeSecretKey === 'sk_test_your_stripe_secret_key_here') {
    // Demo mode - return a mock session for demonstration
    console.log('Running in demo mode - Stripe not configured');
    return res.status(200).json({
      sessionId: 'demo_session_' + Date.now(),
      url: null,
      demo: true,
      message: 'Demo mode: Stripe is not configured. Set STRIPE_SECRET_KEY to enable payments.',
    });
  }

  // Validate request body
  const { priceId } = req.body;
  if (!priceId || typeof priceId !== 'string') {
    return res.status(400).json({
      error: 'Missing or invalid priceId in request body',
    });
  }

  try {
    // Initialize Stripe with secret key
    const stripe = new Stripe(stripeSecretKey, {
      apiVersion: '2023-10-16',
    });

    // Create Checkout Session
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: `${req.headers.origin || 'http://localhost:3000'}/account?success=true`,
      cancel_url: `${req.headers.origin || 'http://localhost:3000'}/pricing?canceled=true`,
    });

    // Return session ID to client
    return res.status(200).json({
      sessionId: session.id,
      url: session.url,
    });
  } catch (error) {
    console.error('Stripe checkout error:', error);
    return res.status(500).json({
      error: error.message || 'Failed to create checkout session',
    });
  }
}
