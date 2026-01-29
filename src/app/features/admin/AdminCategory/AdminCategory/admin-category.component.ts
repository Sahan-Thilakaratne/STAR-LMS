import { Component, OnInit } from '@angular/core';
import { CategoryService } from '../../../../Services/Category.service';
import { environment } from 'src/environments/environment.prod';
import { MatDialog } from '@angular/material/dialog';
import { AddCategoryPopupComponent } from '../add-category-popup/add-category-popup.component';
import Swal from 'sweetalert2';
import { UpdateCategoryPopupComponent } from '../update-category-popup/update-category-popup.component';

@Component({
  selector: 'app-admin-category',
  templateUrl: './admin-category.component.html',
  styleUrls: ['./admin-category.component.css']
})
export class AdminCategoryComponent implements OnInit {
  categoryData: any[] = []; // To store fetched category data
  public uploadUrl: string = environment.apiUrl + "uploads/categories/";
  displayedColumns: string[] = ['category_id', 'category_name', 'status', 'image_url', 'actions']; // Columns for the table

  

  constructor(
    private categoryService: CategoryService,
    private dialog: MatDialog) {}

  searchQuery: string = '';
  ngOnInit(): void {
    this.categoryService.assignToken();
    this.getAllCategories();

  }

  
  getAllCategories(): void {
    this.categoryService.getAllCategories().subscribe({
      next: (categories) => {
        this.categoryData = categories;
        // console.log("category:",this.categoryData)
      },
      error: (err) => {
        console.error('Error fetching categories:', err);
        Swal.fire('Error', 'There was an issue fetching categories', 'error');
      }
    });
  }

  updateCategory(category: any): void {
    // console.log('Updating category:', category);
    // Navigate to the update page or open a dialog for editing
    // Example: this.router.navigate(['/update-category', category.category_id]);

    let dialogRef;
  
    dialogRef = this.dialog.open(UpdateCategoryPopupComponent,{data:category,width:'400px',height:'auto'});
    // console.log("Open update screen") 
  
    dialogRef.afterClosed().subscribe(result => {
      this.getAllCategories();
    });
  }

  changeStatus(category: any, status: number): void {
    this.categoryService.updateCategoryStatus(category.category_id, status).subscribe({
      next: () => {
        Swal.fire('Success', `Category status updated to ${status === 1 ? 'Active' : 'Inactive'}`, 'success');
        this.getAllCategories();
      },
      error: (err) => {
        console.error('Error changing category status:', err);
        Swal.fire('Error', 'There was an issue updating category status', 'error');
      }
    });
  }

  addNewCategory(): void {
    // console.log('Updating category:');

    let dialogRef;
  
    dialogRef = this.dialog.open(AddCategoryPopupComponent,{width:'400px',height:'auto'});
    // console.log("Open update screen") 
  
    dialogRef.afterClosed().subscribe(result => {
      this.getAllCategories();
    });
  }

  get filteredData(): any[] {
    const query = this.searchQuery ? this.searchQuery.toLowerCase() : '';
    return this.categoryData.filter(cat =>
      cat.category_name && cat.category_name.toLowerCase().includes(query)
    );
}

}
