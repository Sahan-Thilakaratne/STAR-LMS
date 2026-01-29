import { Component, Inject, OnInit } from '@angular/core';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AdminLectureEditService } from 'src/app/Services/admin-lecture-edit.service';
import { AdminLectureInsertionService } from 'src/app/Services/admin-lecture-insertion.service';
import { environment } from 'src/environments/environment.prod';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-admin-lectures-edit',
  templateUrl: './admin-lectures-edit.component.html',
  styleUrls: ['./admin-lectures-edit.component.css']
})
export class AdminLecturesEditComponent implements OnInit {

  constructor(
    private api:AdminLectureEditService,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<AdminLecturesEditComponent>
  ) { }

 ngOnInit(): void {
     this.createForm();
     this.api.token = this.api.assignToken();
     this.getLectureById(this.data.lecture_id)
    
   }
 
    lectureForm!: UntypedFormGroup;
    loading: boolean = false;
    selectedPDFFile!: File;
    receivedLecture:any = null;
    pdfUrl:string = environment.apiUrl+"uploads/pdfs/";
    currenVideoUrl:string = "";

   private createForm() {
     this.lectureForm = new UntypedFormGroup({
      videoUrlCtr: new UntypedFormControl(''),
      lessonNameCtr:new UntypedFormControl('', Validators.required),
      positionCtr:new UntypedFormControl('', Validators.required),
      descriptionCtr:new UntypedFormControl('', Validators.required),
      pdfCtr:new UntypedFormControl('')
     });
   }

    getLectureById(lectureId:number){
           this.api.getLectureById(lectureId).subscribe(
             {
               next:(lecture:any)=>{

                this.receivedLecture = lecture;
                
                 this.lectureForm.get('lessonNameCtr')?.setValue(lecture.title)
                 this.lectureForm.get('descriptionCtr')?.setValue(lecture.description)
                 this.lectureForm.get('videoUrlCtr')?.setValue(lecture.video_url)
                 this.lectureForm.get('positionCtr')?.setValue(lecture.lecture_position)

                 if(lecture.video_url){
                
                  this.currenVideoUrl = environment.videoUrls.vimeo1 + lecture.video_url.split("/").at(-1)
                  this.checkVideo()
                 }
       
                 // get pdf frame
                 let pdfRef = document.querySelector('#currentPdf') as HTMLIFrameElement;
                 pdfRef.src = this.pdfUrl+lecture.pdf_url;
                 this.checkVideo();
       
               },
               error:(error)=>{
                 Swal.fire({
                   icon: 'error',
                   text: 'Unable to fetch the course',
                 })
               }
             }
           )
         }
   

triggerFileInput(): void {
    const fileInput = document.getElementById('pdfInput') as HTMLElement;
    fileInput.click();
  }

  onPDFSelected(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      

      if (file.type !== 'application/pdf') {
        Swal.fire({
          icon: 'error',
          text: 'Invalid File type please upload a PDF'
        })
        return;
      }

      this.selectedPDFFile =file;

  }

    
  }

   checkVideo() {
    const iframe = document.getElementById("video-player") as HTMLIFrameElement;
    const videoInput = document.getElementById("videoUrlInput") as HTMLInputElement;

    const url = videoInput.value;
    const splitCount = url.split("/");

    if(url.includes(environment.videoUrls.vimeo1) && splitCount.length<=5){
        iframe.src = environment.videoUrls.vimeo2+splitCount[splitCount.length-1];;
    }
    else{
        iframe.src = ""
        this.lectureForm.get('videoUrlCtr')?.setValue(this.currenVideoUrl)
    }
   
  }

    uploadFile(): void {
  
      if (this.lectureForm.invalid) {
        Swal.fire({
          icon: 'warning',
          title: 'missed some required field',
          text: 'Make sure to fill all the required fields',
        })
        return;
      }
      
  
      const formData = new FormData();

      if(this.selectedPDFFile){
        formData.append('pdf', this.selectedPDFFile);
      }

  
      const lessonName = this.lectureForm.get('lessonNameCtr')?.value;
      const description = this.lectureForm.get('descriptionCtr')?.value;
      let videoURL = this.lectureForm.get('videoUrlCtr')?.value;
      const position = this.lectureForm.get('positionCtr')?.value;
      const pdf_url = this.selectedPDFFile?.name ? this.selectedPDFFile.name : this.receivedLecture.pdf_url
    
         
      if(!videoURL && !(document.querySelector('#currentPdf') as HTMLIFrameElement).src) {
        Swal.fire({
          icon: "error",
          text: "please insert at least video or a pdf",
        });
        return;
      } 

      videoURL = environment.videoUrls.vimeo1 + videoURL.split("/").at(-1);
   

      this.api.updateLecture(this.receivedLecture.lecture_id,this.receivedLecture.course_id,lessonName,description,formData,pdf_url,videoURL,position,
        this.receivedLecture.Status
      ).subscribe(
        {
          next:(result)=>{
          
            Swal.fire({
              icon: 'success',
              title: 'Lecture added',
            })
            this.dialogRef.close();
  
          },error:(error)=>{

            if(error.response.data.videoInvalid){
              Swal.fire({
                icon: 'error',
                title: 'Video URL is not a valid URL'
              })
            }
            else{
              Swal.fire({
                icon: 'error',
                title: 'Adding Lecture failed',
                text:error.message
              })
            }
  
         
            
          }
        }
      )
      
  
  
    }


  updateLecture(){

    this.uploadFile();

  }

   

}
