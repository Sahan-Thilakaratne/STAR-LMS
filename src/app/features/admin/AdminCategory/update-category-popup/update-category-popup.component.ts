import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CategoryService } from 'src/app/Services/Category.service';
import { environment } from 'src/environments/environment.prod';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-update-category-popup',
  templateUrl: './update-category-popup.component.html',
  styleUrls: ['./update-category-popup.component.css']
})
export class UpdateCategoryPopupComponent implements OnInit {

  constructor(
    public dialogRef: MatDialogRef<UpdateCategoryPopupComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private api: CategoryService
  ) { }

  ngOnInit(): void {
    this.createForm();
    this.api.token = this.api.assignToken();
    // console.log("loading data:", this.data); //pass
    this.getCategoryById(this.data.category_id)
  }

  categoryForm!: UntypedFormGroup;
  loading: boolean = false;
  previewUrl: string | null = null;
  selectedImageFile!: File;
  public uploadUrl: string = environment.apiUrl + "uploads/categories/";
  timestamp:string = ""

  private createForm() {
    this.categoryForm = new UntypedFormGroup({
      cateName: new UntypedFormControl('', Validators.required),
      imageCate: new UntypedFormControl('')
    });
  }

  getCategoryById(category_id: number) {
    this.api.getCategoryById(category_id).subscribe(
      {
        next: (category) => {
          // console.log(category.category_name)
          this.categoryForm.get('cateName')?.setValue(category.category_name)

          let imageRef = document.querySelector('#imagePreviewOld') as HTMLImageElement;
          imageRef.src = this.uploadUrl + category.image_url;
          // console.log(category.image_url)

        },
        error: (error) => {
          Swal.fire({
            icon: 'error',
            text: 'Unable to fetch the category',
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

    const formData = new FormData();
    formData.append('image', this.selectedImageFile);

    // console.log(this.data)

    const cateName = this.categoryForm.get('cateName')?.value;
    const image_url = this.selectedImageFile?.name ? this.selectedImageFile.name : this.data.image_url;

    this.api.updateCategory(this.data.category_id, cateName,image_url,formData,this.data.Status).subscribe(
      {
        next: (result) => {

          Swal.fire({
            icon: 'success',
            title: 'Success',
            text: 'Category Updated Successfully'
          })

          this.closeDialogBox();


        }, error: (error) => {

          Swal.fire({
            icon: 'success',
            title: 'Unsuccess',
            text: error.message
          })

        }
      }
    )

  }

  updateCategory() {
    this.uploadFile();
  }


  closeDialogBox() {
    this.dialogRef.close();
  }

}
