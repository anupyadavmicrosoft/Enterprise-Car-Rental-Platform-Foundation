export const SYSTEM_CONFIG = {
  APP_NAME: 'Enterprise Car Rental Platform',
  TAX_RATE_PERCENTAGE: 10, // 10% VAT / Sales Tax
  DEFAULT_CURRENCY: 'USD',
  CURRENCY_SYMBOL: '$',
  DEFAULT_PAGINATION_LIMIT: 10,
  MAX_PAGINATION_LIMIT: 100,
  TOKEN_EXPIRATION_SECONDS: 86400, // 24 Hours
  MAX_FILE_UPLOAD_SIZE_MB: 5,
  SUPPORTED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp'],
} as const;
