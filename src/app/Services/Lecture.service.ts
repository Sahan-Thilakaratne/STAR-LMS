import { HttpClient } from '@angular/common/http';
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import axios from "axios";
import { AuthenticationService } from "../core/services/auth.service";
import { NotificationService } from "../core/services/notification.service";
import {environment} from "../../environments/environment.prod";

@Injectable({
  providedIn: "root",
})
export class LectureService {
  // Base URL for pf the API
  private baseUrl: string = environment.apiUrl + "api/v1/lecture";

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


  getLectureCountByCourseId(courseId: Number): Observable<any> {
    return new Observable((observer) => {
      if (!this.token) {
        this.token = this.assignToken();
      }
  
      const headers = {
        Authorization: `bearer ${this.token}`,
      };
  
      const fullUrl = `${this.baseUrl}/GetActiveLectureCountByCourseId`;
      const body = { courseId };
  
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
            error.response?.data?.message || "Failed to load courses count."
          );
          console.error("Axios request failed:", error.message);
          console.error("Request configuration:", error.config);
        });
    });
  }

  getLecturesByCourseId(courseId: Number): Observable<any> {
    return new Observable((observer) => {
      if (!this.token) {
        this.token = this.assignToken();
      }
  
      const headers = {
        Authorization: `bearer ${this.token}`,
      };
  
      const fullUrl = `${this.baseUrl}/getactivelecturesbycourseid`;
      const body = { courseId }; 
 
      axios
        .post(fullUrl, body, { headers })
        .then((response) => {
          observer.next(response.data); 
          observer.complete(); 
          // this.notification.openSnackBar("lecture loaded successfully.");
        })
        .catch((error) => {
          observer.error(error);
          this.notification.openSnackBar(
            error.response?.data?.message || "Failed to load lecture."
          );
          console.error("Axios request failed:", error.message);
          console.error("Request configuration:", error.config);
        });
    });
  }

  getCourseMaterialsByCourseId(courseId: number): Observable<any> {
    const fullUrl = `${this.baseUrl}/getcourseMaterialsbycourseid`;
    const body = { courseId };
    return this.http.post<any>(fullUrl, body); 
  }
}  