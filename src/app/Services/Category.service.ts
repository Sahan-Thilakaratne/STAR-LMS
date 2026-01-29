import { HttpClient } from '@angular/common/http';
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import axios from "axios";
import { AuthenticationService } from "../core/services/auth.service";
import { NotificationService } from "../core/services/notification.service";
import { environment} from "../../environments/environment.prod";

@Injectable({
  providedIn: "root",
})
export class CategoryService {
  private baseUrl: string = environment.apiUrl + "api/v1/Category";

  public token: string = "";

  constructor(
    private authenticationService: AuthenticationService,
    private notification: NotificationService,
    private http: HttpClient
  ) { }

  public assignToken(): string {
    let user = this.authenticationService.getCurrentUser();
    this.token = user.token;
    return user.token;
    // console.log(this.token)
  }

  getAllCategories(): Observable<any> {
    return new Observable((observer) => {
      const headers = {
        Authorization: `bearer ${this.token}`,
      };
  
      const fullUrl = `${this.baseUrl}/getallcategory`;
  
      axios
        .get(fullUrl, { headers })
        .then((response) => {
          observer.next(response.data);
          observer.complete();
          // this.notification.openSnackBar("Categories Loaded Successfully");
        })
        .catch((error) => {
          observer.error(error);
          this.notification.openSnackBar("Failed to Load Categories");
          console.error("Axios request failed:", error.message);
          console.error("Request configuration:", error.config);
        });
    });
  }

  getAllActiveCategories(): Observable<any> {
    return new Observable((observer) => {
      const headers = {
        Authorization: `bearer ${this.token}`,
      };
      const fullUrl = `${this.baseUrl}/getallactivecategory`;
  
      axios
        .get(fullUrl, { headers })
        .then((response) => {
          observer.next(response.data);
          observer.complete();
          // this.notification.openSnackBar("Active Categories Loaded Successfully");
        })
        .catch((error) => {
          observer.error(error);
          this.notification.openSnackBar("Failed to Load active Categories");
          console.error("Axios request failed:", error.message);
          console.error("Request configuration:", error.config);
        });
    });
  }

  getCategoryById(CategoryId: Number): Observable<any> {
    return new Observable((observer) => {
      if (!this.token) {
        this.token = this.assignToken();
      }
  
      const headers = {
        Authorization: `bearer ${this.token}`,
      };
  
      const fullUrl = `${this.baseUrl}/getcategorybyid`;
      const body = { CategoryId }; 
  
      // console.log("Fetching courses for category ID:", categoryId);
      // console.log("Request URL:", fullUrl);
      // console.log("Request Headers:", headers);
  
      axios
        .post(fullUrl, body, { headers })
        .then((response) => {
          observer.next(response.data[0]); 
          observer.complete(); 
          //this.notification.openSnackBar("category loaded successfully.");
        })
        .catch((error) => {
          observer.error(error);
          this.notification.openSnackBar(
            error.response?.data?.message || "Failed to load courses."
          );
          console.error("Axios request failed:", error.message);
          console.error("Request configuration:", error.config);
        });
    });
  }

  updateCategoryStatus(categoryId: number, status: number): Observable<any> {
    return new Observable((observer) => {
      if (!this.token) {
        this.token = this.assignToken();
      }
  
      const headers = {
        Authorization: `bearer ${this.token}`,
      };
  
      const fullUrl = `${this.baseUrl}/setstatus`;
      const body = { categoryId, status }; 
 
      axios
        .put(fullUrl, body, { headers })
        .then((response) => {
          observer.next(response.data); 
          observer.complete(); 
          // this.notification.openSnackBar("status changed successfully.");
        })
        .catch((error) => {
          observer.error(error);
          this.notification.openSnackBar(
            error.response?.data?.message || "Failed to load courses."
          );
          console.error("Axios request failed:", error.message);
          console.error("Request configuration:", error.config);
        });
    });
  }


  insertNewCategory(category: { category_name: string; Status: number; image_url: string }): Observable<any> {
    const payload = { category };
    return this.http.post<any>(`${this.baseUrl}/insertnewcategory`, payload);
  }


  getCourseById(courseId:number): Observable<any> {
    return new Observable((observer) => {
      const headers = {
        Authorization: `bearer ${this.token}`,
      };
      const fullUrl = `${this.baseUrl}/getcoursebycourseid`;
  
      axios
        .post(fullUrl,{courseId}, { headers })
        .then((response) => {
          observer.next(response.data[0]);
          observer.complete();
        })
        .catch((error) => {
          observer.error(error);
          console.error("Axios request failed:", error.message);
          console.error("Request configuration:", error.config);
        });
    });
  }
//update category
  updateCategory(CategoryId:number,CategoryName:string,ImageUrl:string,formData:FormData,Status:number){

    return new Observable(observer=>{
      const headers = {
        Authorization: `bearer ${this.token}`,
      };
      const url=`${this.baseUrl}/updatecategory`;
      const category = { 
          CategoryId: CategoryId,
          CategoryName: CategoryName,
          Status: Status, 
          ImageUrl: ImageUrl
      };

      formData.append('category',JSON.stringify(category))
      // console.log("update category:",category,"formData:",formData)
      axios
      .put(url, formData,{headers:{'Content-Type': 'multipart/form-data', ...headers }})
      .then((response) => {
        observer.next(response.data);
        observer.complete();
      })
      .catch((error) => {
        observer.error(error);
        console.error("Axios request failed:", error.message);
        console.error("Request configuration:", error.config);
      });
  });
  }

  insertCategory(CategoryName: string, ImageUrl: string, formData: FormData, Status: number) {
    return new Observable(observer => {
      const headers = {
        Authorization: `bearer ${this.token}`,
      };
      const url = `${this.baseUrl}/insertnewcategory`; 
  
      const category = {
        category_name: CategoryName,
        Status: Status,
        image_url: ImageUrl
      };
  
      formData.append('category', JSON.stringify(category));
      // console.log("Insert category:", category, "formData:", formData);
  
      axios
        .post(url, formData, { headers: { 'Content-Type': 'multipart/form-data', ...headers } })
        .then((response) => {
          observer.next(response.data);
          observer.complete();
        })
        .catch((error) => {
          observer.error(error);
          console.error("Axios request failed:", error.message);
          console.error("Request configuration:", error.config);
        });
    });
  }
  
}  