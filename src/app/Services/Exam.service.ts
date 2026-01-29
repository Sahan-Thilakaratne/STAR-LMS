import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import axios from 'axios';
import { environment } from "../../environments/environment.prod";
import { AuthenticationService } from "../core/services/auth.service";
import { NotificationService } from "../core/services/notification.service";
import { LoggerService } from "../core/services/logger.service";

@Injectable({
    providedIn: 'root'
})
export class ExamService {
    private baseUrl: string = environment.apiUrl + "api/v1/mcq";
    private readonly serviceName = 'ExamService';
    private token: string = "";

    constructor(
        private authService: AuthenticationService,
        private notification: NotificationService,
        private logger: LoggerService
    ) {
        this.logger.info('Exam Service initialized', { baseUrl: this.baseUrl }, this.serviceName);
    }

    private assignToken(): string {
        try {
            const user = this.authService.getCurrentUser();
            this.token = user.token;
            this.logger.debug('Token assigned', { userId: user.id }, this.serviceName);
            return this.token;
        } catch (error) {
            this.logger.error('Failed to assign token', error, this.serviceName);
            throw error;
        }
    }

    getMcqsByCourse(course_id: number): Observable<any> {
        this.logger.info('Fetching MCQs by course', { course_id }, this.serviceName);

        return new Observable((observer) => {
            const startTime = Date.now();

            if (!this.token) {
                this.token = this.assignToken();
            }

            const headers = {
                Authorization: `bearer ${this.token}`,
                'Content-Type': 'application/json'
            };

            const fullUrl = `${this.baseUrl}/getallmcqsbycid`;

            this.logger.debug('Sending POST request for MCQs by course', {
                url: fullUrl,
                payload: { course_id },
                headers: { Authorization: '[REDACTED]' }
            }, this.serviceName);

            axios.post(fullUrl, { course_id }, { headers })
                .then(response => {
                    const executionTime = Date.now() - startTime;

                    this.logger.info('MCQs fetched successfully', {
                        responseDataLength: response.data?.length || 0,
                        executionTime: `${executionTime}ms`
                    }, this.serviceName);

                    observer.next(response.data);
                    observer.complete();
                })
                .catch(error => {
                    const executionTime = Date.now() - startTime;

                    this.logger.error('Failed to fetch MCQs', {
                        error: error.message,
                        status: error.response?.status,
                        executionTime: `${executionTime}ms`
                    }, this.serviceName);

                    this.notification.openSnackBar(
                        error.response?.data?.message || "Failed to load MCQs."
                    );

                    observer.error(error);
                });
        });
    }


    getMcqById(mcqId: number): Observable<any> {
        this.logger.info('Fetching MCQ by ID', { mcqId }, this.serviceName);

        return new Observable((observer) => {
            const startTime = Date.now();

            if (!this.token) {
                this.token = this.assignToken();
            }

            const headers = {
                Authorization: `bearer ${this.token}`
            };

            const fullUrl = `${this.baseUrl}/${mcqId}`;

            this.logger.debug('Sending GET request for MCQ', {
                url: fullUrl,
                mcqId,
                headers: { Authorization: '[REDACTED]' }
            }, this.serviceName);

            axios.get(fullUrl, { headers })
                .then(response => {
                    const executionTime = Date.now() - startTime;

                    this.logger.info('MCQ fetched successfully', {
                        response,
                        executionTime: `${executionTime}ms`
                    }, this.serviceName);

                    observer.next(response.data);
                    observer.complete();
                })
                .catch(error => {
                    const executionTime = Date.now() - startTime;

                    this.logger.error('Failed to fetch MCQ', {
                        error: error.message,
                        status: error.response?.status,
                        executionTime: `${executionTime}ms`
                    }, this.serviceName);

                    this.notification.openSnackBar(
                        error.response?.data?.message || "Failed to load MCQ."
                    );

                    observer.error(error);
                });
        });
    }

    isConfigured(): boolean {
        return !!(this.baseUrl && this.token);
    }

    getConfigStatus(): { hasBaseUrl: boolean, hasToken: boolean, baseUrl: string } {
        return {
            hasBaseUrl: !!this.baseUrl,
            hasToken: !!this.token,
            baseUrl: this.baseUrl
        };
    }
}
