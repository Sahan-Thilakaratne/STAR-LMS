import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import { ExamService} from "../../../Services/Exam.service";
import { LoggerService } from '../../../core/services/logger.service';
import Swal from "sweetalert2";

@Component({
    selector: 'app-mcq-view',
    templateUrl: './exam-view.component.html',
    styleUrls: ['./exam-view.component.css']
})
export class ExamViewComponent implements OnInit {
    private readonly componentName = 'ExamViewComponent';

    courseId!: number;
    isLoading: boolean = true;

    mcqs: {
        mcqId: number;
        question: string;
        answers: {
            answerId: number;
            answerText: string;
            isCorrect: boolean;
        }[];
        selectedAnswerId?: number;
        isSubmitted?: boolean;
    }[] = [];

    constructor(
        private dialogRef: MatDialogRef<ExamViewComponent>,
        private examService: ExamService,
        private logger: LoggerService,
        @Inject(MAT_DIALOG_DATA) public data: { courseId: number }
    ) {
        this.courseId = data.courseId;
        this.logger.info('MCQ View Component initialized', { courseId: this.courseId }, this.componentName);
    }

    ngOnInit(): void {
        this.logger.debug('Component ngOnInit called', null, this.componentName);
        this.getMcqsWithAnswersByCourseId(this.courseId);
    }

    onAnswerSelect(event: any, mcq: any, questionIndex: number): void {
        this.logger.debug('Answer selected', {
            mcqId: mcq.mcqId,
            selectedAnswerId: event.value,
            questionIndex: questionIndex,
            question: mcq.question.substring(0, 50) + '...'
        }, this.componentName);
    }

    submitAnswer(mcq: any, questionIndex: number): void {
        if (!mcq.selectedAnswerId) {
            this.logger.warn('Submit attempted without selecting answer', {
                mcqId: mcq.mcqId,
                questionIndex
            }, this.componentName);
            return;
        }

        mcq.isSubmitted = true;

        const selectedAnswer = mcq.answers.find((ans: any) => ans.answerId === mcq.selectedAnswerId);
        const isCorrect = selectedAnswer?.isCorrect || false;

        this.logger.info('Answer submitted', {
            mcqId: mcq.mcqId,
            selectedAnswerId: mcq.selectedAnswerId,
            isCorrect: isCorrect,
            questionIndex: questionIndex
        }, this.componentName);
    }

    getAnswerClass(answer: any, selectedAnswerId: number | undefined): string {
        if (!selectedAnswerId) return '';

        if (answer.answerId === selectedAnswerId) {
            return answer.isCorrect ? 'correct' : 'selected-incorrect';
        }

        return answer.isCorrect ? 'correct' : '';
    }

    getAnswerIcon(answer: any, selectedAnswerId: number | undefined): string {
        if (!selectedAnswerId) return '';

        if (answer.answerId === selectedAnswerId) {
            return answer.isCorrect ? 'check_circle' : 'cancel';
        }

        return answer.isCorrect ? 'check_circle' : '';
    }

    getCompletedCount(): number {
        return this.mcqs.filter(mcq => mcq.isSubmitted).length;
    }

    retryLoading(): void {
        this.logger.info('Retrying MCQ load', { courseId: this.courseId }, this.componentName);
        this.getMcqsWithAnswersByCourseId(this.courseId);
    }

    showResults(): void {
        const totalQuestions = this.mcqs.length;

        const correctAnswers = this.mcqs.filter(mcq => {
            const selectedAnswer = mcq.answers.find(ans => ans.answerId === mcq.selectedAnswerId);
            return selectedAnswer?.isCorrect || false;
        }).length;

        const scorePercent = (correctAnswers / totalQuestions) * 100;
        const passed = scorePercent >= 60; // Set passing threshold here

        // Logging the result
        this.logger.info('Results viewed', {
            totalQuestions,
            correctAnswers,
            score: `${correctAnswers}/${totalQuestions}`,
            percentage: Math.round(scorePercent)
        }, this.componentName);

        // Show result popup
        Swal.fire({
            title: passed ? 'You Passed!' : 'You Failed',
            text: `You scored ${correctAnswers}/${totalQuestions} (${Math.round(scorePercent)}%)`,
            icon: passed ? 'success' : 'error',
            confirmButtonText: 'OK',
            confirmButtonColor: passed ? '#1abc9c' : '#e74c3c'
        }).then(() => {
            this.dialogRef.close({ passed }); // Return result to parent
        });
    }


    close(): void {
        const completedCount = this.getCompletedCount();

        this.logger.info('MCQ Dialog closed', {
            totalQuestions: this.mcqs.length,
            completedQuestions: completedCount,
            completionRate: this.mcqs.length > 0 ? Math.round((completedCount / this.mcqs.length) * 100) : 0
        }, this.componentName);

        this.dialogRef.close({
            completed: completedCount,
            total: this.mcqs.length
        });
    }

    getMcqsWithAnswersByCourseId(course_id: number): void {
        this.logger.info('Loading MCQs from new flat structure', { course_id }, this.componentName);
        this.isLoading = true;

        this.examService.getMcqsByCourse(course_id).subscribe({
            next: (response: any) => {
                let mcqData = response.data || response; // unwrapped flat array

                if (Array.isArray(mcqData) && mcqData.length > 0) {
                    this.mcqs = mcqData.map((mcq: any, index: number) => {
                        const answers = [];

                        for (let i = 1; i <= 5; i++) {
                            const answerText = mcq[`answer${i}`];
                            const isCorrect = mcq[`answer${i}_correct`] === true; // strict match

                            if (answerText !== null && answerText !== undefined) {
                                answers.push({
                                    answerId: i, // use index as ID for now
                                    answerText,
                                    isCorrect
                                });
                            }
                        }

                        return {
                            mcqId: mcq.mcqid,
                            question: mcq.mcq || 'Untitled question',
                            answers,
                            selectedAnswerId: undefined,
                            isSubmitted: false
                        };
                    });

                    this.logger.info('MCQs transformed successfully', {
                        transformedCount: this.mcqs.length
                    }, this.componentName);
                } else {
                    this.logger.warn('Empty or invalid MCQ data', { mcqData }, this.componentName);
                    this.mcqs = [];
                }

                this.isLoading = false;
            },
            error: (error) => {
                this.logger.error('Error fetching MCQs', { error }, this.componentName);
                this.isLoading = false;
                this.mcqs = [];
            }
        });
    }

}