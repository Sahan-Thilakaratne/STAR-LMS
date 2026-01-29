import { Component, OnInit } from '@angular/core';
import { CategoryService } from 'src/app/Services/Category.service';
import { CoursesService } from 'src/app/Services/Courses.service';
import { EnrollmentService } from 'src/app/Services/Enrollment.service';
import Swal from 'sweetalert2';
import { environment } from 'src/environments/environment.prod';
import { ActivatedRoute } from '@angular/router';
import { Router } from '@angular/router';
import { AuthenticationService } from 'src/app/core/services/auth.service';
import { LectureService } from 'src/app/Services/Lecture.service';

@Component({
  selector: 'app-course-details',
  templateUrl: './course-details.component.html',
  styleUrls: ['./course-details.component.css']
})
export class CourseDetailComponent implements OnInit {
  
  
  courseId!: number;
  courseName! : string;
  courseDes! : string;
  userId! : number;
  completed: number = 0;
  isEnrolled: boolean= false;
  lectureCount!: number;

  constructor(
    private authenticationService: AuthenticationService,
    private coursesService: CoursesService,
    private enrollmentService:EnrollmentService,
    private route: ActivatedRoute,
    private router: Router,
    private lectureService: LectureService,
  ) {}

  private pdfUrl: string = environment.apiUrl + "uploads/pdfs/";

  ngOnInit(): void {
    this.coursesService.assignToken();
    this.courseId = Number(this.route.snapshot.paramMap.get('courseId'));
    this.fetchCourseDetails(this.courseId);
    this.fetchCurrentUserInfo();
    this.checkLectureCount(this.courseId);
  }

  fetchCurrentUserInfo():void{
    let user = this.authenticationService.getCurrentUser();
    this.userId = user.userId;

    this.checkUserEnrollment(this.courseId,this.userId);
  }




  fetchCourseDetails(courseId: Number): void {
      this.coursesService.getCourseDetailByCourseId(courseId).subscribe({
        next: (response: any[]) => {
          if (response && response.length > 0) {
            this.courseName = response[0].course_name;
            this.courseDes = response[0].description;
          } else {
            console.error('No course found for the given ID');
          }
        },
        error: (error) => {
          console.error('Error fetching course:', error);
          Swal.fire({
            title: 'Error',
            text: 'Failed to load course details. Please try again later.',
            icon: 'error',
            confirmButtonText: 'OK',
            confirmButtonColor: '#f27474',
          });
        },
      });
    }

    enrollToCourse(): void {
      this.enrollmentService.insertEnrollment(this.userId, this.courseId, this.completed).subscribe({
        next: (response) => {
          // console.log('Enrolled successfully:', response);
          this.checkUserEnrollment(this.courseId,this.userId);
          Swal.fire({
            icon: 'success',
            title: 'Successful ',
            text: 'Successfully Enrolled to course',
          });
        },
        error: (error) => {
          console.error('Error enrolling:', error);
          Swal.fire({
            title: 'Error',
            text: 'Failed to enroll course. Please try again later.',
            icon: 'error',
            confirmButtonText: 'OK',
            confirmButtonColor: '#f27474',
          });
        },
      });
    }

     checkUserEnrollment(courseId: number, userId: number): void {
        this.enrollmentService.checkUserEnrollment(userId,courseId).subscribe({
          next: (response: any[]) => {
            if (response && response.length > 0) {
              if(response[0].EnrollmentCount > 0)
              this.isEnrolled = true;
            // console.log('istrue', this.isEnrolled);
            } else {
              console.error('enrollment found for the given ID');

            }
          },
          error: (error) => {
            console.error('Error check enrollment:', error);
            Swal.fire({
              title: 'Error',
              text: 'Failed to load enrollment details. Please try again later.',
              icon: 'error',
              confirmButtonText: 'OK',
              confirmButtonColor: '#f27474',
            });
          },
        });
      }

    onEnrollClick(): void {
      this.enrollToCourse();
    }

    onClickNavigate(): void {
    console.log("course-details.component.ts: ",this.courseId);

      if(this.lectureCount > 0){
        this.router.navigate(['/lecture', this.courseId]);
      }else{
        Swal.fire({
          title: 'Error',
          text: 'No lectures Found for this course',
          icon: 'error',
          confirmButtonText: 'OK',
          confirmButtonColor: '#f27474',
        });
      }
      
      
    }


    checkLectureCount(courseId: Number): void {
      this.lectureService.getLectureCountByCourseId(courseId).subscribe({
        next: (response: any[]) => {
          if (response && response.length > 0) {
            this.lectureCount = response[0]?.ActiveLectureCount || 0;
          } else {
            console.error('No lecture count found for the given ID');
          }
        },
        error: (error) => {
          console.error('Error fetching lecture count:', error);
          Swal.fire({
            title: 'Error',
            text: 'Failed to load lecture count. Please try again later.',
            icon: 'error',
            confirmButtonText: 'OK',
            confirmButtonColor: '#f27474',
          });
        },
      });
    }




}
