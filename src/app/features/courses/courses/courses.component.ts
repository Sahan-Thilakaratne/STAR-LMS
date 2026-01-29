import { Component, OnInit } from '@angular/core';
import { CategoryService } from 'src/app/Services/Category.service';
import { CoursesService } from 'src/app/Services/Courses.service';
import { LectureService } from 'src/app/Services/Lecture.service';
import { EnrollmentService } from 'src/app/Services/Enrollment.service';
import Swal from 'sweetalert2';
import { environment } from 'src/environments/environment.prod';
import { ActivatedRoute } from '@angular/router';
import { Router } from '@angular/router';

@Component({
  selector: 'app-courses',
  templateUrl: './courses.component.html',
  styleUrls: ['./courses.component.css']
})
export class CoursesComponent implements OnInit {
  public cards: { 
    image: string; 
    title: string;
    courseId: number; 
    description: string;
    lectureCount: number;
    userCount: number;
  }[] = [];
  
  categoryId!: number;

  searchQuery: string = '';
  categoryName: string = '';

  constructor(
    private categoryService: CategoryService,
    private coursesService: CoursesService,
    private lectureService:LectureService,
    private enrollmentService : EnrollmentService,
    private route: ActivatedRoute,
    private router: Router,
  ) {}

  private uploadUrl: string = environment.apiUrl + "uploads/courses/";

  ngOnInit(): void {
    this.categoryService.assignToken();
    this.categoryId = Number(this.route.snapshot.paramMap.get('categoryId'));
    this.fetchCategoryName(this.categoryId);
    this.fetchCourses(this.categoryId); 
    
  }

  fetchCategoryName(categoryId: Number): void {
    this.categoryService.getCategoryById(categoryId).subscribe({
      next: (response: any) => {
        // console.log("Category response:", response);
  
        if (response && response.category_name) {
          this.categoryName = response.category_name;
        } else {
          console.error("No category found for the given ID", categoryId);
          this.categoryName = "Unknown Category";
        }
      },
      error: (error) => {
        console.error("Error fetching category:", error);
        Swal.fire({
          title: "Error",
          text: "Failed to load category details. Please try again later.",
          icon: "error",
          confirmButtonText: "OK",
          confirmButtonColor: "#f27474",
        });
        this.categoryName = "Error Loading Category";
      },
    });
  }

  fetchCourses(categoryId: Number): void {
    this.coursesService.getAllCoursesByCatId(categoryId).subscribe({
      next: (data: any[]) => {
        // Map each course into a Promise to fetch lectureCount and userCount
        const coursePromises = data.map((course) => {
          return new Promise<{
            image: string;
            title: string;
            description: string;
            courseId: number;
            lectureCount: number;
            userCount: number;
          }>((resolve) => {
            // Initialize course object
            const courseData = {
              image: this.uploadUrl + course.image_url,
              title: course.course_name,
              description: course.description,
              courseId: course.course_id,
              lectureCount: 0,
              userCount: 0,
            };
  
            // Fetch lectureCount
            this.lectureService.getLectureCountByCourseId(course.course_id).subscribe({
              next: (lectureResponse) => {
                courseData.lectureCount = lectureResponse[0]?.ActiveLectureCount || 0;
  
                // Fetch userCount after lectureCount
                this.enrollmentService.getEnrolledUserCountByCourseId(course.course_id).subscribe({
                  next: (userResponse) => {
                    courseData.userCount = userResponse[0]?.UniqueUserCount || 0;
                    resolve(courseData);
                  },
                  error: (error) => {
                    console.error('Error fetching user count:', error);
                    resolve(courseData); // Resolve with existing data
                  },
                });
              },
              error: (error) => {
                console.error('Error fetching lecture count:', error);
                // Fetch userCount even if lectureCount fails
                this.enrollmentService.getEnrolledUserCountByCourseId(course.course_id).subscribe({
                  next: (userResponse) => {
                    courseData.userCount = userResponse[0]?.UniqueUserCount || 0;
                    resolve(courseData);
                  },
                  error: (error) => {
                    console.error('Error fetching user count:', error);
                    resolve(courseData); // Resolve with existing data
                  },
                });
              },
            });
          });
        });
  
        // Wait for all promises to resolve and update cards
        Promise.all(coursePromises).then((updatedCourses) => {
          this.cards = updatedCourses;
          // console.log('Updated Cards:', this.cards);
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

  get filteredCards(): { image: string; title: string; courseId: number; description: string; lectureCount: number; userCount: number;}[] {
    const query = this.searchQuery.toLowerCase();
    return this.cards.filter(card =>
      card.title.toLowerCase().includes(query)
    );
  }

  onCardClick(courseId: number): void {
    this.router.navigate(['/CourseDetail', courseId]);
  }



}

