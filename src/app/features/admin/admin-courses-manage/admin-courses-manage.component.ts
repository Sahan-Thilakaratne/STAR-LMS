import { Component, OnInit } from '@angular/core';
import { AdminCourseManagementService } from 'src/app/Services/admin-course-management.service';
import { environment } from 'src/environments/environment.prod';
import Swal from 'sweetalert2';
import { MatDialog } from '@angular/material/dialog';
import { AdminCoursesEditComponent } from '../admin-courses-edit/admin-courses-edit.component';
import { AdminCourseInsertionComponent } from '../admin-course-insertion/admin-course-insertion.component';
import { Router } from '@angular/router';

@Component({
  selector: 'app-admin-courses-manage',
  templateUrl: './admin-courses-manage.component.html',
  styleUrls: ['./admin-courses-manage.component.css']
})
export class AdminCoursesManageComponent implements OnInit {

  constructor(
    private api:AdminCourseManagementService,
    public dialog:MatDialog,
    private router:Router
  ) { }

  courseData: any[] = [];
  public uploadUrl: string = environment.apiUrl + "uploads/courses/";
  selectedCourse:any = {};

  searchQuery: string = '';

  ngOnInit(): void {
    this.api.assignToken();
    this.getAllCourseWithUsersAndCategories();

  }

  updateCourse(course:any){

    this.openCourseDialogBox(course)

  }

  addNewCourse(){
    this.openAddNewCourseDialogBox();
  }

  changeStatus(course:any, status:number){
    
    if(course?.course_id){

      // copying the code to avoid any references
      const crs = {...course};
      crs.Status = status;

      this.api.updateCourseStatus(crs).subscribe({
        next: (result) => {
          this.getAllCourseWithUsersAndCategories();
        },
        error: (err) => {
          Swal.fire('Error', 'unable to change the status', 'error');
        }
      })

    }

  }

  openCourseDialogBox(course:any){
    let dialogRef;
    dialogRef = this.dialog.open(AdminCoursesEditComponent,{data:course});

    dialogRef.afterClosed().subscribe(
      (result)=>{
        this.getAllCourseWithUsersAndCategories();
      }
    )
  }

  openAddNewCourseDialogBox(){
    let dialogRef;
    dialogRef = this.dialog.open(AdminCourseInsertionComponent,);

    dialogRef.afterClosed().subscribe(
      (result)=>{
        this.getAllCourseWithUsersAndCategories();
      }
    )
  }

   getAllCourseWithUsersAndCategories(): void {
      this.api.getAllCoursesWithUsersAndCategories().subscribe({
        next: (courses) => {
          this.courseData = courses;
          // console.log(courses)
        },
        error: (err) => {
          console.error('Error fetching categories:', err);
          Swal.fire('Error', 'There was an issue fetching categories', 'error');
        }
      });
    }

    routeToLectureManagement(course_id:number){
      this.router.navigate([`lecture-manage/${course_id}`]);
    }
    

    get filteredData(): any[] {
      const query = this.searchQuery.toLowerCase();
      return this.courseData.filter(course =>
        course.course_name.toLowerCase().includes(query)
      );
    }

}
