import { Component, OnInit } from '@angular/core';
import { CategoryService } from 'src/app/Services/Category.service';
import { CoursesService } from 'src/app/Services/Courses.service';
import { LectureService } from 'src/app/Services/Lecture.service';
import { EnrollmentService } from 'src/app/Services/Enrollment.service';
import Swal from 'sweetalert2';
import { environment } from 'src/environments/environment.prod';
import { Router } from '@angular/router';
import { AuthenticationService } from 'src/app/core/services/auth.service';
import { forkJoin, Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Component({
  selector: 'app-enrolled-courses',
  templateUrl: './enrolled-courses.component.html',
  styleUrls: ['./enrolled-courses.component.css']
})
export class EnrolledCoursesComponent implements OnInit {
  public cards: { 
    image: string; 
    title: string;
    courseId: number; 
    description: string;
    lectureCount: number;
    userCount: number;
    isCompleted: boolean;
  }[] = [];
  
  categoryId!: number;
  userId!: number;
  searchQuery: string = '';
  categoryName: string = '';



  constructor(
    private authenticationService: AuthenticationService,
    private categoryService: CategoryService,
    private coursesService: CoursesService,
    private lectureService:LectureService,
    private enrollmentService : EnrollmentService,
    private router: Router,
  ) {}

  private uploadUrl: string = environment.apiUrl + "uploads/courses/";

  ngOnInit(): void {
    this.categoryService.assignToken();
    this.fetchCurrentUserInfo() 
    
  }

  fetchCurrentUserInfo():void{
    let user = this.authenticationService.getCurrentUser();
    this.userId = user.userId;
    this.fetchCourses(this.userId);
  }

  private getLectureCount(courseId: number): Observable<number> {
    return this.lectureService.getLectureCountByCourseId(courseId).pipe(
      map((response) => response[0]?.ActiveLectureCount || 0)
    );
  }
  
  /** Fetch User Enrollment Count */
  private getUserEnrollmentCount(courseId: number): Observable<number> {
    return this.enrollmentService.getEnrolledUserCountByCourseId(courseId).pipe(
      map((response) => response[0]?.UniqueUserCount || 0)
    );
  }
  
  /** Fetch Enrollment Details */
  private getEnrollmentDetails(userId: number, courseId: number): Observable<boolean> {
    return this.enrollmentService.getEnrollmentDetailsByUserAndCourse(userId, courseId).pipe(
      map((response) => response[0]?.completed || false)
    );
  }


  fetchCourses(userId: number): void {
    this.coursesService.getEnrolledCoursesByUserId(userId).subscribe({
      next: (courses: any[]) => {
        const courseRequests = courses.map((course) => {
          return forkJoin({
            lectureCount: this.getLectureCount(course.course_id),
            userCount: this.getUserEnrollmentCount(course.course_id),
            isCompleted: this.getEnrollmentDetails(userId, course.course_id),
          }).pipe(
            map(({ lectureCount, userCount, isCompleted }) => ({
              image: this.uploadUrl + course.image_url,
              title: course.course_name,
              description: course.description,
              courseId: course.course_id,
              lectureCount,
              userCount,
              isCompleted,
            }))
          );
        });
  
        
        forkJoin(courseRequests).subscribe({
          next: (updatedCourses) => {
            this.cards = updatedCourses;
            // console.log('Updated Cards:', this.cards);
          },
          error: (error) => {
            console.error('Error fetching course details:', error);
            Swal.fire({
              title: 'Error',
              text: 'Failed to load course details. Please try again later.',
              icon: 'error',
              confirmButtonText: 'OK',
              confirmButtonColor: '#f27474',
            });
          }
        });
      },
      error: (error) => {
        console.error('Error fetching courses:', error);
        Swal.fire({
          title: 'Error',
          text: 'Failed to load courses. Please try again later.',
          icon: 'error',
          confirmButtonText: 'OK',
          confirmButtonColor: '#f27474',
        });
      },
    });
  }

  get filteredCards(): { image: string; title: string; courseId: number; description: string; lectureCount: number; userCount: number; isCompleted:boolean;}[] {
    const query = this.searchQuery.toLowerCase();
    return this.cards.filter(card =>
      card.title.toLowerCase().includes(query)
    );
  }

  onCardClick(courseId: number): void {
    this.router.navigate(['/CourseDetail', courseId]);
  }



}

