import type { ILogger } from "./ilogger";

class LogManager {
	private loggers: ILogger[] = [];

	public register(logger: ILogger): LogManager {
		this.loggers.push(logger);

		return this;
	}

	/** Drop every logger, so a plugin reload does not report each message twice. */
	public reset(): void {
		this.loggers = [];
	}

	logError(message: string) {
		this.loggers.forEach((logger) => logger.logError(message));
	}

	logWarning(message: string) {
		this.loggers.forEach((logger) => logger.logWarning(message));
	}

	logMessage(message: string) {
		this.loggers.forEach((logger) => logger.logMessage(message));
	}
}

export const log = new LogManager();
