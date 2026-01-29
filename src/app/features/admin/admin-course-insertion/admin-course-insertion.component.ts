import { Component, OnInit } from '@angular/core';
import { UntypedFormControl, Validators, UntypedFormGroup } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { AuthenticationService } from 'src/app/core/services/auth.service';
import { NotificationService } from 'src/app/core/services/notification.service';
import { AdminCourseInsertionService } from 'src/app/Services/admin-course-insertion.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-admin-course-insertion',
  templateUrl: './admin-course-insertion.component.html',
  styleUrls: ['./admin-course-insertion.component.css']
})
export class AdminCourseInsertionComponent implements OnInit {

  constructor(
        private router: Router,
        private titleService: Title,
        private notificationService: NotificationService,
        private authenticationService: AuthenticationService,
        private dialogRef: MatDialogRef<AdminCourseInsertionComponent>,
        private api:AdminCourseInsertionService
  ) { }

  ngOnInit(): void {
    this.createForm();
    this.api.token = this.api.assignToken();
    this.getAllCategories()
  }

  courseForm!: UntypedFormGroup;
  loading: boolean = false;
  previewUrl: string | null = null;
  selectedImageFile!: File;
  dropdownOptions = [
    {'category_id':0,'category_name':'Select Course Category'}
  ];

  selectedValue: any = null
  timestamp:string = ""

  private createForm() {
    this.courseForm = new UntypedFormGroup({
      courseNameCtr: new UntypedFormControl('', Validators.required),
      imageCtr: new UntypedFormControl('', Validators.required),
      descriptionCtr:new UntypedFormControl('', Validators.required),
    });
  }

  onDropDownChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.selectedValue = target.value;
    // console.log(this.selectedValue)
  }

  triggerFileInput(): void {
    const fileInput = document.getElementById('imageUpload') as HTMLElement;
    fileInput.click();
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
      this.selectedImageFile =new File([image],newFileName,{type:image.type});
      // console.log(image.name)

      reader.readAsDataURL(image);
    }

    
  }

  uploadFile(): void {

    if (this.courseForm.invalid || this.selectedValue == null) {
      Swal.fire({
        icon: 'warning',
        title: 'missed some required field',
        text: 'Make sure to fill all the required fields',
      })
      return;
    }

    const formData = new FormData();
    formData.append('image', this.selectedImageFile);

    // console.log(this.selectedImageFile)

    const courseName = this.courseForm.get('courseNameCtr')?.value;
    const description = this.courseForm.get('descriptionCtr')?.value;
    const prereq = this.courseForm.get('prereqCtr')?.value;
   

    this.api.addCourse(courseName,description,formData,this.selectedImageFile.name,prereq,this.selectedValue).subscribe(
      {
        next:(result)=>{
        
          Swal.fire({
            icon: 'success',
            title: 'course added',
          })
         this.closeDialogBox();

        },error:(error)=>{

          Swal.fire({
            icon: 'error',
            title: 'course insertion failed',
            text:error.message
          })
          
        }
      }
    )

  }


  closeDialogBox(){
    this.dialogRef.close();
  }

   addCourse(){
      this.uploadFile();
  }

}
