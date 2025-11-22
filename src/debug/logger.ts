/**
 * Debug Logger - Debug logging utilities
 */

export class Logger {
  private enabled: boolean;

  constructor(enabled: boolean = false) {
    this.enabled = enabled;
  }

  log(message: string, ...args: any[]): void {
    if (this.enabled) {
      console.log(`[DOM Classifier] ${message}`, ...args);
    }
  }

  error(message: string, ...args: any[]): void {
    if (this.enabled) {
      console.error(`[DOM Classifier] ${message}`, ...args);
    }
  }

  warn(message: string, ...args: any[]): void {
    if (this.enabled) {
      console.warn(`[DOM Classifier] ${message}`, ...args);
    }
  }

  debug(message: string, ...args: any[]): void {
    if (this.enabled) {
      console.debug(`[DOM Classifier] ${message}`, ...args);
    }
  }
}

