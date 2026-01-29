import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { LectureService } from 'src/app/Services/Lecture.service';
import Swal from 'sweetalert2';
import { TransactionService } from 'src/app/Services/Transaction.service';
import { AuthenticationService } from 'src/app/core/services/auth.service';
import { EnrollmentService } from 'src/app/Services/Enrollment.service';
import { forkJoin } from 'rxjs';
import {MatDialog} from "@angular/material/dialog";
import {ExamViewComponent} from "../mcq/exam-view.copmponent";


@Component({
    selector: 'app-lecture-view',
    templateUrl: './lecture-view.component.html',
    styleUrls: ['./lecture-view.component.css']
})
export class LectureViewComponent implements OnInit {
    @ViewChild('topPage', { static: false }) topPage!: ElementRef;

    courseId!: number;
    userId!: number;
    enrollmentId!: number;

    modules: { lectureId: number; title: string; videoUrl: string; pdf: string; description: string; completed: boolean }[] = [];
    mcqs: any[] = [];
    currentModuleIndex: number = 0;

    isLoading: boolean = true;
    isSidebarCollapsed: boolean = false;
    isCompleted: boolean = false;
    isMobileView: boolean = false;
    isDownloadingPdf: boolean = false;
    examPassed: boolean = false;
    examAttempted: boolean = false;

    private pdfUrl: string = "https://kms.star.lk:8443/" + "uploads/pdfs/";

    constructor(
        private route: ActivatedRoute,
        private lectureService: LectureService,
        private transactionService: TransactionService,
        private authenticationService: AuthenticationService,
        private enrollmentService: EnrollmentService,
        private dialog: MatDialog
    ) {}

    ngOnInit(): void {
        this.courseId = +this.route.snapshot.paramMap.get('courseId')!;

        if (!this.courseId) {
            console.error('Invalid courseId from route.');
            return;
        }

        this.isMobileView = window.innerWidth <= 768;
        this.isSidebarCollapsed = this.isMobileView;

        const user = this.authenticationService.getCurrentUser();
        this.userId = user.userId;

        forkJoin({
            lectures: this.lectureService.getLecturesByCourseId(this.courseId),
            enrollment: this.enrollmentService.getEnrollmentDetailsByUserAndCourse(this.userId, this.courseId),
            completed: this.transactionService.getCompletedLecture(this.userId, this.courseId)
        }).subscribe({
            next: ({ lectures, enrollment, completed }) => {
                if (lectures && Array.isArray(lectures)) {
                    this.modules = lectures.map((material, index) => ({
                        lectureId: material.lecture_id,
                        title: material.title || `Module ${index + 1}`,
                        videoUrl: material.video_url || '',
                        pdf: material.pdf_url ? this.pdfUrl + material.pdf_url : '',
                        description: material.description || 'No description available.',
                        completed: completed.some((t: any) => t.lecture_id === material.lecture_id)
                    }));
                }

                if (enrollment && enrollment.length > 0) {
                    this.enrollmentId = enrollment[0].enrollment_id;
                    this.isCompleted = enrollment[0].completed;

                    console.log('[INIT] Course completion status:', this.isCompleted);
                }

                this.isLoading = false;
            },
            error: (err) => {
                console.error('Error loading data:', err);
                this.isLoading = false;
            }
        });

        this.fetchCurrentUserInfo();
    }

    fetchCurrentUserInfo(): void {
        const user = this.authenticationService.getCurrentUser();
        this.userId = user.userId;
        this.fetchEnrollmentDetails();
        this.getLecturesByCourseId(this.courseId);

        this.enrollmentService.getEnrollmentDetailsByUserAndCourse(this.userId, this.courseId).subscribe({
            next: (response: any[]) => {
                if (response && response.length > 0) {
                    this.enrollmentId = response[0].enrollment_id;
                    this.isCompleted = response[0].completed;
                } else {
                    console.error('No enrollment found for the given user and course.');
                }
            },
            error: (error) => {
                console.error('Error fetching enrollment details:', error);
            }
        });
    }

    fetchEnrollmentDetails(): void {
        this.enrollmentService.getEnrollmentDetailsByUserAndCourse(this.userId, this.courseId).subscribe({
            next: (response: any[]) => {
                if (response && response.length > 0) {
                    this.enrollmentId = response[0].enrollment_id;
                    this.isCompleted = response[0].completed;
                } else {
                    console.error('No enrollment found for the given user and course.');
                }
            },
            error: (error) => {
                console.error('Error fetching enrollment details:', error);
                Swal.fire({
                    title: 'Error',
                    text: 'Failed to load enrollment details. Please try again later.',
                    icon: 'error',
                    confirmButtonText: 'OK',
                    confirmButtonColor: '#f27474',
                });
            }
        });
    }

    getLecturesByCourseId(courseId: number): void {
        this.isLoading = true;
        this.lectureService.getLecturesByCourseId(courseId).subscribe({
            next: (response: any) => {
                if (response && Array.isArray(response)) {
                    this.modules = response.map((material, index) => ({
                        lectureId: material.lecture_id,
                        title: material.title || `Module ${index + 1}`,
                        videoUrl: material.video_url || '',
                        pdf: material.pdf_url ? this.pdfUrl + material.pdf_url : '',
                        description: material.description || 'No description available.',
                        completed: false
                    }));
                    this.getCompleteLecture();
                }
                this.isLoading = false;
            },
            error: (error) => {
                console.error('Error fetching course materials:', error);
                this.isLoading = false;
            }
        });
    }

    getCompleteLecture(): void {
        this.transactionService.getCompletedLecture(this.userId, this.courseId).subscribe({
            next: (response: any) => {
                if (response && Array.isArray(response)) {
                    const completedLectureIds = response.map((transaction: any) => transaction.lecture_id);
                    this.modules.forEach((module) => {
                        if (completedLectureIds.includes(module.lectureId)) {
                            module.completed = true;
                        }
                    });
                }
            },
            error: (error) => {
                console.error('Error fetching completed lectures:', error);
            }
        });
    }

    // Check if all lectures are completed
    areAllLecturesCompleted(): boolean {
        return this.modules.length > 0 && this.modules.every(module => module.completed);
    }

    // Check if course can be completed (all lectures + exam passed)
    canCompleteCourse(): boolean {
        return this.areAllLecturesCompleted() && this.examPassed;
    }

    downloadPdf(): void {
        if (this.isDownloadingPdf) return;
        this.isDownloadingPdf = true;

        if (!this.modules[this.currentModuleIndex]) {
            this.isDownloadingPdf = false;
            Swal.fire({
                title: 'Error',
                text: 'No lecture selected or available!',
                icon: 'error',
                confirmButtonText: 'OK',
                confirmButtonColor: '#f27474',
            });
            return;
        }

        const pdfUrl = this.modules[this.currentModuleIndex].pdf;

        if (!pdfUrl) {
            this.isDownloadingPdf = false;
            Swal.fire({
                title: 'Error',
                text: 'PDF not available for download!',
                icon: 'error',
                confirmButtonText: 'OK',
                confirmButtonColor: '#f27474',
            });
            return;
        }

        fetch(pdfUrl)
            .then(response => response.blob())
            .then(blob => {
                const blobUrl = window.URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = blobUrl;
                link.setAttribute('download', 'LectureNotes.pdf');
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                window.URL.revokeObjectURL(blobUrl);
                this.isDownloadingPdf = false;
            })
            .catch(error => {
                this.isDownloadingPdf = false;
                console.error('Error downloading PDF:', error);
                Swal.fire({
                    title: 'Error',
                    text: 'Failed to download PDF. Please try again later.',
                    icon: 'error',
                    confirmButtonText: 'OK',
                    confirmButtonColor: '#f27474',
                });
            });
    }

    toggleSidebar(): void {
        this.isSidebarCollapsed = !this.isSidebarCollapsed;
    }

    markAsComplete(lectureId: number): void {
        if (!lectureId) {
            console.error('Invalid lectureId:', lectureId);
            return;
        }
        if (this.modules[this.currentModuleIndex]) {
            this.modules[this.currentModuleIndex].completed = true;
            Swal.fire({
                title: 'Lecture Completed',
                text: 'Moving to the next module...',
                icon: 'success',
                timer: 1200,
                showConfirmButton: false
            });
            if (this.currentModuleIndex < this.modules.length - 1) {
                this.currentModuleIndex++;
            }
        }
        this.insertCompleteLecture(lectureId);
    }

    insertCompleteLecture(lectureId: number): void {
        this.transactionService.insertCompleteLecture(this.userId, this.courseId, lectureId).subscribe({
            next: (response) => {
                Swal.fire({
                    icon: 'success',
                    title: 'Successful',
                    text: 'Lecture marked as complete!',
                }).then(() => {
                    this.scrollToTop();
                });
            },
            error: (error) => {
                console.error('Failed to mark lecture as complete:', error);
                Swal.fire({
                    title: 'Error',
                    text: 'Failed to mark lecture as complete. Please try again later.',
                    icon: 'error',
                    confirmButtonText: 'OK',
                    confirmButtonColor: '#f27474',
                });
            }
        });
    }

    goToNextLecture(): void {
        if (this.currentModuleIndex < this.modules.length - 1) {
            this.currentModuleIndex++;
            this.scrollToTop();
        }
    }

    completeCourse(lectureId: number): void {
        // Check if the current lecture is completed; if not, mark it first
        if (!this.modules[this.currentModuleIndex].completed) {
            this.markAsComplete(lectureId); // This will update backend and UI
        }

        // Now check if all lectures are completed
        if (!this.areAllLecturesCompleted()) {
            Swal.fire({
                title: 'Cannot Complete Course',
                text: 'You must complete all lectures before completing the course.',
                icon: 'warning',
                confirmButtonText: 'OK',
                confirmButtonColor: '#f27474',
            });
            return;
        }

        // Check if exam is passed
        if (!this.examPassed) {
            Swal.fire({
                title: 'Exam Required',
                text: 'You must pass the exam before completing the course. Please take the exam first.',
                icon: 'warning',
                confirmButtonText: 'OK',
                confirmButtonColor: '#f27474',
            });
            return;
        }

        // Now mark the course complete
        if (!this.isCompleted) {
            this.updateCompleteStatus(); // update course complete
        }

        Swal.fire({
            title: 'Congratulations!',
            text: 'You have successfully completed the entire course!',
            icon: 'success',
            confirmButtonText: 'OK',
            confirmButtonColor: '#1C768E',
        });
    }

    selectModule(index: number): void {
        if (index > 0 && !this.modules[index - 1].completed) {
            Swal.fire({
                title: 'Access Denied',
                text: 'You must complete the previous module before accessing this one.',
                icon: 'warning',
                confirmButtonText: 'OK',
                confirmButtonColor: '#5f1616',
            });
            return;
        }
        this.currentModuleIndex = index;
        this.scrollToTop();
    }

    updateCompleteStatus(): void {
        this.enrollmentService.updateCompleteStatus(this.enrollmentId).subscribe({
            next: (response) => {
                this.isCompleted = true;
                Swal.fire({
                    icon: 'success',
                    title: 'Course Completed!',
                    text: 'Congratulations! You have successfully completed this course.',
                });
            },
            error: (error) => {
                console.error('Failed to mark course as complete:', error);
                Swal.fire({
                    title: 'Error',
                    text: 'Failed to mark course as complete. Please try again later.',
                    icon: 'error',
                    confirmButtonText: 'OK',
                    confirmButtonColor: '#169a7c',
                });
            }
        });
    }

    scrollToTop(): void {
        if (this.topPage) {
            this.topPage.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    // startExam(): void {
    //     // Check if all lectures are completed before allowing exam
    //     if (!this.areAllLecturesCompleted()) {
    //         Swal.fire({
    //             title: 'Complete All Lectures First',
    //             text: 'You must complete all lectures before taking the exam.',
    //             icon: 'warning',
    //             confirmButtonText: 'OK',
    //             confirmButtonColor: '#f27474',
    //         });
    //         return;
    //     }

    //     const dialogRef = this.dialog.open(ExamViewComponent, {
    //         width: '600px',
    //         disableClose: true,
    //         data: { courseId: this.courseId }
    //     });

    //     dialogRef.afterClosed().subscribe(result => {
    //         this.examAttempted = true;

    //         if (result?.passed) {
    //             this.examPassed = true;
    //             Swal.fire({
    //                 icon: 'success',
    //                 title: 'Exam Passed!',
    //                 text: 'Congratulations! You can now complete the course.',
    //                 confirmButtonText: 'OK',
    //                 confirmButtonColor: '#1C768E',
    //             });
    //         } else {
    //             this.examPassed = false;
    //             Swal.fire({
    //                 icon: 'error',
    //                 title: 'Exam Not Passed',
    //                 text: 'Please study more and try again to complete the course.',
    //                 confirmButtonText: 'Try Again',
    //                 confirmButtonColor: '#f27474',
    //             });
    //         }
    //     });
    // }

    startExam(): void {
    // If on the last lecture, make sure it's marked complete
    if (this.currentModuleIndex === this.modules.length - 1) {
        const uncompletedLectures = this.modules.filter(m => !m.completed);

        // Automatically mark all uncompleted lectures as complete
        uncompletedLectures.forEach((lecture) => {
            lecture.completed = true;
            this.insertCompleteLecture(lecture.lectureId);
        });

        Swal.fire({
            title: 'Lectures Auto-Completed',
            text: 'All lectures have been marked as complete. Starting exam...',
            icon: 'info',
            timer: 1500,
            showConfirmButton: false
        });
    }

    // Now check if all lectures are completed before allowing exam
    if (!this.areAllLecturesCompleted()) {
        Swal.fire({
            title: 'Complete All Lectures First',
            text: 'You must complete all lectures before taking the exam.',
            icon: 'warning',
            confirmButtonText: 'OK',
            confirmButtonColor: '#f27474',
        });
        return;
    }

    const dialogRef = this.dialog.open(ExamViewComponent, {
        width: '600px',
        disableClose: true,
        data: { courseId: this.courseId }
    });

    dialogRef.afterClosed().subscribe(result => {
        this.examAttempted = true;

        if (result?.passed) {
            this.examPassed = true;
            Swal.fire({
                icon: 'success',
                title: 'Exam Passed!',
                text: 'Congratulations! You can now complete the course.',
                confirmButtonText: 'OK',
                confirmButtonColor: '#1C768E',
            });
        } else {
            this.examPassed = false;
            Swal.fire({
                icon: 'error',
                title: 'Exam Not Passed',
                text: 'Please study more and try again to complete the course.',
                confirmButtonText: 'Try Again',
                confirmButtonColor: '#f27474',
            });
        }
    });
}

}