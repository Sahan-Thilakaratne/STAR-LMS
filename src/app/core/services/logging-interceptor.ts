import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpResponse, HttpErrorResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { LoggerService } from './logger.service';

@Injectable()
export class LoggingInterceptor implements HttpInterceptor {
    constructor(private logger: LoggerService) {}

    intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        const startTime = Date.now();

        this.logger.debug('HTTP Request started', {
            method: req.method,
            url: req.url,
            headers: this.sanitizeHeaders(req.headers)
        }, 'HttpInterceptor');

        return next.handle(req).pipe(
            tap(
                event => {
                    if (event instanceof HttpResponse) {
                        const executionTime = Date.now() - startTime;
                        this.logger.info('HTTP Request completed', {
                            method: req.method,
                            url: req.url,
                            status: event.status,
                            executionTime: `${executionTime}ms`
                        }, 'HttpInterceptor');
                    }
                },
                error => {
                    if (error instanceof HttpErrorResponse) {
                        const executionTime = Date.now() - startTime;
                        this.logger.error('HTTP Request failed', {
                            method: req.method,
                            url: req.url,
                            status: error.status,
                            error: error.message,
                            executionTime: `${executionTime}ms`
                        }, 'HttpInterceptor');
                    }
                }
            )
        );
    }

    private sanitizeHeaders(headers: any): any {
        const sanitized: any = {};
        headers.keys().forEach((key: string) => {
            if (key.toLowerCase().includes('authorization')) {
                sanitized[key] = '[REDACTED]';
            } else {
                sanitized[key] = headers.get(key);
            }
        });
        return sanitized;
    }
}