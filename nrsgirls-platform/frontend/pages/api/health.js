/**
 * Health Check Endpoint
 *
 * Returns the health status of the application.
 * Used by monitoring services, load balancers, and deployment checks.
 */

export default function handler(req, res) {
  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || '0.1.0',
    environment: process.env.NODE_ENV || 'development',
    stripe: {
      configured: !!(process.env.STRIPE_SECRET_KEY &&
                     process.env.STRIPE_SECRET_KEY !== 'sk_test_your_stripe_secret_key_here'),
    },
  };

  res.status(200).json(health);
}
