import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

export enum LogLevel {
    ERROR = 0,
    WARN = 1,
    INFO = 2,
    DEBUG = 3
}

export interface LogEntry {
    timestamp: Date;
    level: LogLevel;
    message: string;
    data?: any;
    source?: string;
    userId?: string;
    sessionId?: string;
}

@Injectable({
    providedIn: 'root'
})
export class LoggerService {
    private logLevel: LogLevel = environment.production ? LogLevel.WARN : LogLevel.DEBUG;
    private logs: LogEntry[] = [];
    private maxLogEntries = 1000;

    constructor() {
        this.generateSessionId();
    }

    private sessionId = this.generateSessionId();

    private generateSessionId(): string {
        return Math.random().toString(36).substring(2, 15);
    }

    error(message: string, data?: any, source?: string): void {
        this.log(LogLevel.ERROR, message, data, source);
    }

    warn(message: string, data?: any, source?: string): void {
        this.log(LogLevel.WARN, message, data, source);
    }

    info(message: string, data?: any, source?: string): void {
        this.log(LogLevel.INFO, message, data, source);
    }

    debug(message: string, data?: any, source?: string): void {
        this.log(LogLevel.DEBUG, message, data, source);
    }

    private log(level: LogLevel, message: string, data?: any, source?: string): void {
        if (level <= this.logLevel) {
            const logEntry: LogEntry = {
                timestamp: new Date(),
                level,
                message,
                data,
                source,
                sessionId: this.sessionId
            };

            // Store in memory
            this.logs.push(logEntry);
            if (this.logs.length > this.maxLogEntries) {
                this.logs.shift();
            }

            // Console output with formatting
            this.outputToConsole(logEntry);

            // Send critical errors to server
            if (level === LogLevel.ERROR) {
                this.sendToServer(logEntry);
            }
        }
    }

    private outputToConsole(entry: LogEntry): void {
        const timestamp = entry.timestamp.toISOString();
        const levelStr = LogLevel[entry.level];
        const prefix = `[${timestamp}] [${levelStr}] [${entry.source || 'Unknown'}]`;

        switch (entry.level) {
            case LogLevel.ERROR:
                console.error(prefix, entry.message, entry.data || '');
                break;
            case LogLevel.WARN:
                console.warn(prefix, entry.message, entry.data || '');
                break;
            case LogLevel.INFO:
                console.info(prefix, entry.message, entry.data || '');
                break;
            case LogLevel.DEBUG:
                console.debug(prefix, entry.message, entry.data || '');
                break;
        }
    }

    private sendToServer(logEntry: LogEntry): void {
        // Implementation for sending logs to your backend
        // This is optional but recommended for production
        if (environment.production) {
            // Send to your logging endpoint
            fetch('/api/logs', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(logEntry)
            }).catch(err => console.error('Failed to send log to server:', err));
        }
    }

    getLogs(): LogEntry[] {
        return [...this.logs];
    }

    clearLogs(): void {
        this.logs = [];
    }
}