export const databaseConfig = {
  maxConnections: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
  enableLogging: process.env.NODE_ENV === 'development',
};
