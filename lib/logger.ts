type LogLevel = "info" | "warn" | "error" | "debug";

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  data?: unknown;
}

function log(level: LogLevel, message: string, data?: unknown) {
  const entry: LogEntry = {
    level,
    message,
    timestamp: new Date().toISOString(),
    data,
  };

  const prefix = `[SENTINEL][${entry.timestamp}][${level.toUpperCase()}]`;

  if (level === "error") {
    console.error(`${prefix} ${message}`, data || "");
  } else if (level === "warn") {
    console.warn(`${prefix} ${message}`, data || "");
  } else {
    console.log(`${prefix} ${message}`, data || "");
  }

  return entry;
}

export const logger = {
  info: (message: string, data?: unknown) => log("info", message, data),
  warn: (message: string, data?: unknown) => log("warn", message, data),
  error: (message: string, data?: unknown) => log("error", message, data),
  debug: (message: string, data?: unknown) => log("debug", message, data),
};
