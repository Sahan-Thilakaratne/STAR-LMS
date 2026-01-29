import { Component, OnInit } from '@angular/core';
import { CategoryService } from 'src/app/Services/Category.service';
import Swal from 'sweetalert2';
import { environment } from 'src/environments/environment.prod';
import { Router } from '@angular/router';

@Component({
  selector: 'app-dashboard-home',
  templateUrl: './dashboard-home.component.html',
  styleUrls: ['./dashboard-home.component.css']
})
export class DashboardHomeComponent implements OnInit {
  public cards: { 
    image: string; 
    title: string;
    categoryId: number; 
  }[] = [];
  
  searchQuery: string = '';

  constructor(
    private categoryService: CategoryService,
    private router: Router
  ) {}

  private uploadUrl: string = environment.apiUrl + "uploads/categories/";

  ngOnInit(): void {
    this.categoryService.assignToken();
    this.fetchCategory(); 
  }

  fetchCategory(): void {
    this.categoryService.getAllActiveCategories().subscribe({
      next: (data: any[]) => { 
        // console.log('Category Data:', data);
        this.cards = data.map(category => ({
          image: this.uploadUrl + (category.image_url || 'default.jpg'), 
          title: category.category_name || 'Untitled Category', 
          categoryId: category.category_id
        }));
      },
      error: (error) => {
        console.error('Error fetching categories:', error);
        Swal.fire({
          title: 'Error',
          text: 'Failed to load categories. Please try again later.',
          icon: 'error',
          confirmButtonText: 'OK',
          confirmButtonColor: '#f27474'
        });
      }
    });
  }

  get filteredCards(): { image: string; title: string; categoryId: number }[] {
    const query = this.searchQuery.toLowerCase();
    return this.cards.filter(card =>
      card.title.toLowerCase().includes(query)
    );
  }

  onCardClick(categoryId: number): void {
    this.router.navigate(['/Course', categoryId]);
  }

}
