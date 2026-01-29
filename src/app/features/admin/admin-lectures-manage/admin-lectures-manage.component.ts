import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { AdminLectureManagementService } from 'src/app/Services/admin-lecture-management.service';
import { environment } from 'src/environments/environment.prod';
import { AdminLecturesInsertionComponent } from '../admin-lectures-insertion/admin-lectures-insertion.component';
import { ActivatedRoute } from '@angular/router';
import Swal from 'sweetalert2';
import { AdminLecturesEditComponent } from '../admin-lectures-edit/admin-lectures-edit.component';
import { Router } from '@angular/router';
import {AdminMcqManageComponent} from "../admin-mcq-manage/admin-mcq-manage.component";
import {AdminMcqManageService} from "../../../Services/admin-mcq-manage.service";
@Component({
  selector: 'app-admin-lectures-manage',
  templateUrl: './admin-lectures-manage.component.html',
  styleUrls: ['./admin-lectures-manage.component.css']
})
export class AdminLecturesManageComponent implements OnInit {

   constructor(
     private api:AdminLectureManagementService,
     private mcqService:AdminMcqManageService,
     public dialog:MatDialog,
     private route: ActivatedRoute,
     private router: Router
   ) { }
 
   lectureData: any[] = [];
   public pdfUrl: string = environment.apiUrl + "uploads/pdfs/";
   selectedCourse:any = {};
   courseId:number=0;

   searchQuery: string = '';
 
   ngOnInit(): void {
     this.api.assignToken();
     this.route.paramMap.subscribe((params) => {

      try{
        this.courseId = parseInt(params.get('courseId')!);
        this.getAllLecturesWithCourseId();
        this.loadMcqs();
      }catch(e){
        console.log(e);
      }
      
    });
 
   }
 
   updateLecture(lecture:any){
 
     this.openLectureEditDialogBox(lecture)
 
   }
 
   addNewLecture(){
     this.openAddNewLectureDialogBox();
   }

   changeStatus(lecture:any, status:number){
     
     if(lecture?.course_id){
 
       // copying the code to avoid any references
       const lect = {...lecture};
       lect.Status = status;
 
       this.api.updateLectureStatus(lect).subscribe({
         next: (result) => {
           this.getAllLecturesWithCourseId();
         },
         error: (err) => {
           Swal.fire('Error', 'unable to change the status', 'error');
         }
       })
 
     }
 
   }
 
   openLectureEditDialogBox(lecture:any){
     let dialogRef;
     dialogRef = this.dialog.open(AdminLecturesEditComponent,{data:lecture});
 
     dialogRef.afterClosed().subscribe(
       (result)=>{
         this.getAllLecturesWithCourseId();
       }
     )
   }
 
   openAddNewLectureDialogBox(){
     let dialogRef;
     dialogRef = this.dialog.open(AdminLecturesInsertionComponent,{data:{courseId:this.courseId}});
 
     dialogRef.afterClosed().subscribe(
       (result)=>{
         this.getAllLecturesWithCourseId();
       }
     )
   }
 
   getAllLecturesWithCourseId(): void {
       this.api.getLecturesByCourseId(this.courseId).subscribe({
         next: (lectures) => {
           this.lectureData = lectures;
           if(lectures?.length===0){
            Swal.fire('Empty', 'No lectures added to the selected course', 'info');
           }
         },
         error: (err) => {
           console.error('Error fetching categories:', err);
           Swal.fire('Error', 'There was an issue fetching lectures', 'error');
         }
       });
     }

     get filteredData(): any[] {
      const query = this.searchQuery.toLowerCase();
      return this.lectureData.filter(lecture =>
        lecture.title.toLowerCase().includes(query)
      );
    }

    // MCQs-admin manage
    addNewMcq() {
        this.openAddNewMcqDialogBox();
        this.loadMcqs();
    }
    openAddNewMcqDialogBox() {
        const dialogRef = this.dialog.open(AdminMcqManageComponent, {
            width: '700px',
            data: { courseId: this.courseId },
            disableClose: true
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result === true) {
                Swal.fire('Success', 'MCQ added successfully!', 'success').then(() => {
                    this.loadMcqs();
                });
            }
        });
    }
    mcqData: any[] = [];
    filteredMcqData: any[] = [];


    loadMcqs(): void {
        const courseId = this.courseId;

        console.log("Inside the loadMcq",courseId);

        if (courseId) {
            this.mcqService.getMcqsByCourse(courseId).subscribe({
                next: (data) => {
                    this.mcqData = data;
                    this.filteredMcqData = [...this.mcqData];
                    console.log('admin lecture component: MCQs loaded successfully:', data);
                },
                error: (err) => {
                    console.error('Error loading MCQs:', err);
                    alert('Failed to load MCQs.');
                }
            });
        }
    }

    // For Update
    updateMcq(mcq: any): void {
        const dialogRef = this.dialog.open(AdminMcqManageComponent, {
            width: '600px',
            data: { courseId: mcq.course_id, mcq: mcq }
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this.loadMcqs(); // Refresh the MCQ list
            }
        });
    }

// Update your existing deleteMcq method
    deleteMcq(mcqid: number): void {
        if (confirm('Are you sure you want to delete this MCQ?')) {
            this.mcqService.deleteMcq(mcqid).subscribe({
                next: () => {
                    Swal.fire('Deleted!', 'MCQ deleted successfully.', 'success').then(() => {
                        this.loadMcqs(); // Make sure this updates filteredMcqData too
                    });
                },
                error: (err) => {
                    console.error('Error deleting MCQ:', err);
                    alert('Failed to delete MCQ.');
                }
            });
        }
    }
}
