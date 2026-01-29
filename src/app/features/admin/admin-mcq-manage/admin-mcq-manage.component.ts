import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AdminMcqManageService } from "../../../Services/admin-mcq-manage.service";

@Component({
  selector: 'app-admin-mcq-manage',
  templateUrl: './admin-mcq-manage.component.html',
  styleUrls: ['./admin-mcq-manage.component.css']
})
export class AdminMcqManageComponent implements OnInit {
  mcqForm!: FormGroup;
  courseId!: number;
  isSubmitting = false;

  constructor(
      private fb: FormBuilder,
      private mcqService: AdminMcqManageService,
      public dialogRef: MatDialogRef<AdminMcqManageComponent>,
      @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit(): void {
    this.courseId = this.data.courseId;

    this.mcqForm = this.fb.group({
      mcq: ['', [Validators.required, Validators.minLength(10)]],
      answer1: ['', Validators.required],
      answer1_correct: [false],
      answer2: ['', Validators.required],
      answer2_correct: [false],
      answer3: ['', Validators.required],
      answer3_correct: [false],
      answer4: ['', Validators.required],
      answer4_correct: [false],
      answer5: ['', Validators.required],
      answer5_correct: [false]
    }, { validators: this.atLeastOneCorrectAnswerValidator });
  }

  atLeastOneCorrectAnswerValidator(group: FormGroup): { [key: string]: any } | null {
    const hasCorrect = ['answer1_correct', 'answer2_correct', 'answer3_correct', 'answer4_correct', 'answer5_correct']
        .some(key => group.get(key)?.value === true);
    return hasCorrect ? null : { noCorrectAnswer: true };
  }

  submitMcq(): void {
    this.mcqForm.markAllAsTouched();
    if (this.mcqForm.invalid) return;

    this.isSubmitting = true;

    const payload = {
      course_id: this.courseId,
      ...this.mcqForm.value
    };

    this.mcqService.addMcq(payload).subscribe({
      next: (res) => {
        alert("MCQ added successfully!");
        this.isSubmitting = false;
        this.dialogRef.close(true); // Close and notify success
      },
      error: (err) => {
        console.error("Error:", err);
        alert("Failed to add MCQ.");
        this.isSubmitting = false;
      }
    });
  }

  isFieldInvalid(field: string): boolean {
    const ctrl = this.mcqForm.get(field);
    return !!(ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched));
  }

  getFieldError(field: string): string {
    const ctrl = this.mcqForm.get(field);
    if (!ctrl || !ctrl.errors) return '';
    if (ctrl.errors['required']) return `${field} is required`;
    if (ctrl.errors['minlength']) return `${field} must be at least ${ctrl.errors['minlength'].requiredLength} characters`;
    return '';
  }
}
