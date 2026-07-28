export const securityConfig = {
  bcryptSaltRounds: 12,
  corsOrigins: [process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'],
  rateLimiting: {
    windowMs: 15 * 60 * 1000, // 15 Minutes
    maxRequests: 100,
  },
  cspHeaders: {
    'default-src': ["'self'"],
    'script-src': ["'self'", "'unsafe-inline'", "'unsafe-eval'", "https://js.stripe.com", "https://maps.googleapis.com"],
    'style-src': ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
    'img-src': ["'self'", "data:", "blob:", "https://*.supabase.co", "https://images.unsplash.com"],
  },
};
