import { Component, ViewChild, ElementRef, OnInit } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { CategoryService } from 'src/app/Services/Category.service';
import { environment } from 'src/environments/environment.prod';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-add-category-popup',
  templateUrl: './add-category-popup.component.html',
  styleUrls: ['./add-category-popup.component.css']
})
export class AddCategoryPopupComponent implements OnInit {
  @ViewChild('imageUpload', { static: false }) fileInput!: ElementRef;

  categoryForm!: UntypedFormGroup;
  loading: boolean = false;
  previewUrl: string | null = null;
  selectedImageFile?: File;
  public uploadUrl: string = environment.apiUrl + "uploads/categories/";
  timestamp:string = ""

  constructor(
    public dialogRef: MatDialogRef<AddCategoryPopupComponent>,
    private api: CategoryService
  ) {}

  ngOnInit(): void {
    this.createForm();
    this.api.token = this.api.assignToken();
  }

  private createForm() {
    this.categoryForm = new UntypedFormGroup({
      cateName: new UntypedFormControl('', Validators.required),
      imageCate: new UntypedFormControl('', Validators.required),
      status: new UntypedFormControl(1, Validators.required)
    });
  }

  triggerFileInput(): void {
    const fileInput = document.getElementById('imageUpload') as HTMLElement;
    fileInput.click();
  }

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const image = input.files[0];

      this.timestamp = Date.now().toString();
      const newFileName = `${this.timestamp}.${image.name.split('.').pop()}`;
      this.selectedImageFile = new File([image],newFileName,{type:image.type});


      const reader = new FileReader();
      reader.onload = () => this.previewUrl = reader.result as string;
      reader.readAsDataURL(image);
    }
  }

  insertCategory(): void {
    if (!this.categoryForm.valid) return;

    const formData = new FormData();
    if (this.selectedImageFile) {
      formData.append('image', this.selectedImageFile);
    }

    const cateName = this.categoryForm.get('cateName')?.value;
    const imageUrl = this.selectedImageFile ? this.selectedImageFile.name : '';
    const status = this.categoryForm.get('status')?.value;
    // console.log("status:",status)
    this.api.insertCategory(cateName, imageUrl, formData, status).subscribe({
      next: () => {
        
        Swal.fire({ 
          icon: 'success', 
          title: 'Successful',
          text: 'Category added successfully' });
        this.closeDialogBox();
      },
      error: (error) => {
        Swal.fire({ icon: 'error', title: 'Insertion failed', text: error.message });
      }
    });
  }

  closeDialogBox(): void {
    this.dialogRef.close();
  }
}
