import { Component, Inject, OnInit } from '@angular/core';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AdminCourseEditService } from 'src/app/Services/admin-course-edit.service';
import { environment } from 'src/environments/environment.prod';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-admin-courses-edit',
  templateUrl: './admin-courses-edit.component.html',
  styleUrls: ['./admin-courses-edit.component.css']
})
export class AdminCoursesEditComponent implements OnInit {

  constructor(
    private api:AdminCourseEditService,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<AdminCoursesEditComponent>

  ) { }

  ngOnInit(): void {
    this.createForm();
    this.api.assignToken()
    // console.log(this.data.course_id)
    this.getAllCategories()
    this.getCourseById(this.data.course_id)
  }


    courseForm!: UntypedFormGroup;
    loading: boolean = false;
    previewUrl: string | null = null;
    selectedImageFile!: File;
    timestamp:string = ""
    uploadURL:string = environment.apiUrl + "uploads/courses/";
    dropdownOptions = [
      {'category_id':-1,'category_name':'Select Course Category'}
    ];
  
    selectedValue: number = -1

      private createForm() {
        this.courseForm = new UntypedFormGroup({
          courseNameCtr: new UntypedFormControl('',Validators.required),
          imageCtr: new UntypedFormControl(''),
          descriptionCtr:new UntypedFormControl('',Validators.required),
          prereqCtr:new UntypedFormControl('')
        });
      }



      onDropDownChange(event: Event): void {
        const target = event.target as HTMLSelectElement;
        this.selectedValue = parseInt(target.value);
        // console.log(this.selectedValue)
      }

      getAllCategories(){
        this.api.getAllCategories().subscribe({
          next:(categories:any)=>{
            // console.log(categories)
    
            this.dropdownOptions = [...this.dropdownOptions,...categories];
          },
          error:()=>{
    
          }
        })
      }

      getCourseById(course_id:number){
        this.api.getCourseById(course_id).subscribe(
          {
            next:(course)=>{
  
              this.courseForm.get('courseNameCtr')?.setValue(course.course_name)
              this.courseForm.get('descriptionCtr')?.setValue(course.description)
              this.courseForm.get('prereqCtr')?.setValue(course.prerequisites)
              this.selectedValue = course.category_id;
              // console.log('selected value',this.selectedValue)
              let imageRef = document.querySelector('#imagePreviewOld') as HTMLImageElement;
              imageRef.src = this.uploadURL+course.image_url;
              // console.log(course)
    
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
        const fileInput = document.getElementById('imageUpload') as HTMLElement;
        fileInput.click();
      }

      onImageSelected(event: Event): void {
        const input = event.target as HTMLInputElement;
    
        if (input.files && input.files.length > 0) {
          const image = input.files[0];
          const reader = new FileReader();
          reader.onload = () => {
            this.previewUrl = reader.result as string;
          };
          
          let imageRef = document.querySelector('#imagePreview') as HTMLImageElement;
          imageRef.src = URL.createObjectURL(image);
          this.timestamp = Date.now().toString();
          const newFileName = `${this.timestamp}.${image.name.split('.').pop()}`;
          this.selectedImageFile = new File([image],newFileName,{type:image.type});

          // console.log(image.name)
    
          reader.readAsDataURL(image);
        }
        
      }

       uploadFile(): void {
      
          if(this.selectedValue<0){
            Swal.fire({
              icon: 'error',
              title: 'please select a course category',
            })
              return 
          }

    
          const formData = new FormData();
          formData.append('image', this.selectedImageFile);
      
          // console.log(this.data)
      
          const courseName = this.courseForm.get('courseNameCtr')?.value;
          const description = this.courseForm.get('descriptionCtr')?.value;
          const prereq = this.courseForm.get('prereqCtr')?.value;
       
          const image_url = this.selectedImageFile?.name ?this.selectedImageFile.name : this.data.image_url;
      
          this.api.updateCourse(this.data.course_id,courseName,description,formData,image_url,prereq,this.selectedValue).subscribe(
            {
              next:(result)=>{
              
                Swal.fire({
                  icon: 'success',
                  title: 'course updated',
                })

                this.closeDialogBox();

      
              },error:(error)=>{
      
                Swal.fire({
                  icon: 'error',
                  title: 'course update failed',
                  text:error.message
                })
                
              }
            }
          )
          
      
      
        }
      
         updateCourse(){
            this.uploadFile();
        }


        closeDialogBox(){
          this.dialogRef.close();
        }
 

}
