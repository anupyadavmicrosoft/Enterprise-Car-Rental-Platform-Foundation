import { logger } from '../utils/logger';

/**
 * Abstract Base Service Class providing shared logging & validation utilities
 */
export abstract class BaseService {
  protected loggerName: string;

  constructor(serviceName: string) {
    this.loggerName = serviceName;
  }

  protected logInfo(message: string, data?: unknown): void {
    logger.info(`[${this.loggerName}] ${message}`, data);
  }

  protected logError(message: string, error?: unknown): void {
    logger.error(`[${this.loggerName}] ${message}`, error);
  }
}
