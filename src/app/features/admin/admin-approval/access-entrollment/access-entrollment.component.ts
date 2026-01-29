import { Component, Inject, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Stats } from 'fs';
import { AdminApprovalService } from 'src/app/Services/admin-approval.service';
import { CoursesService } from 'src/app/Services/Courses.service';
import { EnrollmentService } from 'src/app/Services/Enrollment.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-access-entrollment',
  templateUrl: './access-entrollment.component.html',
  styleUrls: ['./access-entrollment.component.css']
})
export class AccessEntrollmentComponent implements OnInit {

  roleForm!: FormGroup;
  menuNames: string[] = [];
  roleId: number=0;
  roleName = '';
  searchQuery: string = '';
  userID:number=0;

  constructor(
    public dialogRef: MatDialogRef<AccessEntrollmentComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private enrollapi :EnrollmentService,
    private courseApi:CoursesService
  ) { 

  }

  ngOnInit(): void {
    this.courseApi.assignToken();
    this.getAllCourses();
    this.getEnrolledCoursesByUserId(this.data.user_id);
  }

  allCourses:any[]=[];
  async getAllCourses(){
    this.courseApi.getallactivecourses().subscribe({
      next: (res) => {
        //console.log("res:", res)
        this.allCourses = res;
        //console.log("active courses:",this.allCourses)
      },
      error: (err) => {
        console.error("Error fetching user's courses", err);
        Swal.fire('Error', "There was an issue fetching user's course enrollment", 'error');
      }
    });
  }

  enrolledcourses:any[]=[];
  getEnrolledCoursesByUserId(userID:number){
    this.courseApi.getEnrolledCoursesByUserId(userID).subscribe(res=>{
      this.enrolledcourses=res;
      //console.log(this.enrolledcourses)
      this.updateCourseStatus();
    })
  }

  updateCourseStatus() {
    if (this.allCourses.length > 0) {
        this.allCourses.forEach(course => {
            const enrolled = this.enrolledcourses.find(enrolledCourse => enrolledCourse.course_id === course.course_id);
            course.status = enrolled;
            course.disabled = enrolled; 
        });
    }
}

toggleEnrollment(course: any) {

  if (course.disabled) return;
  this.enrollapi.insertEnrollment(this.data.user_id,course.course_id,0).subscribe({
    next: () => {
      course.Status = true;
      course.disabled = true; // Disable switch after enabling
      
    },
    error: (err) => {
      console.error('Error enrolling course', err);
      Swal.fire('Error', 'Failed to enroll in course', 'error');
    }
  });
  }

  onClose(){
    this.dialogRef.close();
  }

  onSubmit(){
    Swal.fire('Success', 'Courses enrolled successfully', 'success');
    this.onClose();
  }

  get filteredData(): any[] {
    const query = this.searchQuery.toLowerCase();
    return this.allCourses.filter(cs =>
      cs.course_name.toLowerCase().includes(query)
    );
  }
}
