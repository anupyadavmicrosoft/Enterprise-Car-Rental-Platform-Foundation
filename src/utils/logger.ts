type LogLevel = 'info' | 'warn' | 'error' | 'debug';

class EnterpriseLogger {
  private log(level: LogLevel, message: string, data?: unknown) {
    const timestamp = new Date().toISOString();
    const formattedMessage = `[${timestamp}] [${level.toUpperCase()}] ${message}`;

    switch (level) {
      case 'info':
        console.info(formattedMessage, data !== undefined ? data : '');
        break;
      case 'warn':
        console.warn(formattedMessage, data !== undefined ? data : '');
        break;
      case 'error':
        console.error(formattedMessage, data !== undefined ? data : '');
        break;
      case 'debug':
        if (process.env.NODE_ENV !== 'production') {
          console.debug(formattedMessage, data !== undefined ? data : '');
        }
        break;
    }
  }

  public info(message: string, data?: unknown) {
    this.log('info', message, data);
  }

  public warn(message: string, data?: unknown) {
    this.log('warn', message, data);
  }

  public error(message: string, data?: unknown) {
    this.log('error', message, data);
  }

  public debug(message: string, data?: unknown) {
    this.log('debug', message, data);
  }
}

export const logger = new EnterpriseLogger();
