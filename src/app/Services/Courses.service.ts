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
export class CoursesService {
  // Base URL for pf the API
  private baseUrl: string = environment.apiUrl + "api/v1/courses";

  // Token for authentication
  public token: string = "";

  constructor(
    private authenticationService: AuthenticationService,
    private notification: NotificationService,
    private http: HttpClient
  ) { }

  // Method to assign token from the current user
  public assignToken(): string {
    let user = this.authenticationService.getCurrentUser();
    this.token = user.token;
    return user.token;
    // console.log(this.token)
  }

  // Function to get all courses
  getAllCourses(): Observable<any> {
    return new Observable((observer) => {
      
      // this.token = this.assignToken();

      const headers = {
        Authorization: `bearer ${this.token}`,
      };

      const fullUrl = `${this.baseUrl}/getallcourses`;

      axios
        .get(fullUrl, { headers })
        .then((response) => {
          observer.next(response.data);
          observer.complete();
          // this.notification.openSnackBar("Courses Loaded Successfully");
        })
        .catch((error) => {
          observer.error(error);
          this.notification.openSnackBar("Failed to Load Courses");
          console.error("Axios request failed:", error.message);
          console.error("Request configuration:", error.config);
        });
    });
  }

  getEnrolledCoursesByUserId(userId: Number): Observable<any> {
    return new Observable((observer) => {
      if (!this.token) {
        this.token = this.assignToken();
      }
  
      const headers = {
        Authorization: `bearer ${this.token}`,
      };
  
      const fullUrl = `${this.baseUrl}/getenrolledcoursesbyuserid`;
      const body = { userId }; 
 
      axios
        .post(fullUrl, body, { headers })
        .then((response) => {
          observer.next(response.data); 
          observer.complete(); 
          // this.notification.openSnackBar("Courses loaded successfully.");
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

  getAllCoursesByCatId(categoryId: Number): Observable<any> {
    return new Observable((observer) => {
      if (!this.token) {
        this.token = this.assignToken();
      }
  
      const headers = {
        Authorization: `bearer ${this.token}`,
      };
  
      const fullUrl = `${this.baseUrl}/getactivecoursebycategoryid`;
      const body = { categoryId }; 
 
      axios
        .post(fullUrl, body, { headers })
        .then((response) => {
          observer.next(response.data); 
          observer.complete(); 
          // this.notification.openSnackBar("Courses loaded successfully.");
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

  getCourseDetailByCourseId(courseId: Number): Observable<any> {
    return new Observable((observer) => {
      if (!this.token) {
        this.token = this.assignToken();
      }
  
      const headers = {
        Authorization: `bearer ${this.token}`,
      };
  
      const fullUrl = `${this.baseUrl}/getcoursebycourseid`;
      const body = { courseId }; 
 
      axios
        .post(fullUrl, body, { headers })
        .then((response) => {
          observer.next(response.data); 
          observer.complete(); 
          // this.notification.openSnackBar("Courses detail successfully.");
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

  getallactivecourses(): Observable<any> {
    return new Observable((observer) => {

      const headers = {
        Authorization: `bearer ${this.token}`,
      };

      const fullUrl = `${this.baseUrl}/getallactivecourses`;

      axios
        .get(fullUrl, { headers })
        .then((response) => {
          // console.log(response.data)
          observer.next(response.data);
          observer.complete();
          // this.notification.openSnackBar("Courses Loaded Successfully");
        })
        .catch((error) => {
          observer.error(error);
          this.notification.openSnackBar("Failed to Load Courses");
          console.error("Axios request failed:", error.message);
          console.error("Request configuration:", error.config);
        });
    });
  }


  
}  