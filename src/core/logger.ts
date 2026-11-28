export type LogLevel = "debug" | "info" | "warn" | "error";

export interface LogEntry {
  at: number;
  level: LogLevel;
  event: string;
  details?: Record<string, string | number | boolean | null>;
}

const MAX_ENTRIES = 500;

export class Logger {
  readonly #entries: LogEntry[] = [];

  constructor(private readonly now: () => number = Date.now) {}

  log(level: LogLevel, event: string, details?: LogEntry["details"]): void {
    const entry: LogEntry = {
      at: this.now(),
      level,
      event,
      ...(details ? { details: { ...details } } : {}),
    };
    this.#entries.push(entry);
    if (this.#entries.length > MAX_ENTRIES) this.#entries.shift();
  }

  debug(event: string, details?: LogEntry["details"]): void {
    this.log("debug", event, details);
  }

  info(event: string, details?: LogEntry["details"]): void {
    this.log("info", event, details);
  }

  warn(event: string, details?: LogEntry["details"]): void {
    this.log("warn", event, details);
  }

  error(event: string, details?: LogEntry["details"]): void {
    this.log("error", event, details);
  }

  export(): LogEntry[] {
    return this.#entries.map((entry) => ({
      ...entry,
      details: entry.details && { ...entry.details },
    }));
  }
}

export const logger = new Logger();
