import { HttpClient } from '@angular/common/http';
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import axios from "axios";
import { AuthenticationService } from "../core/services/auth.service";
import { NotificationService } from "../core/services/notification.service";
import { environment } from "src/environments/environment.prod";

@Injectable({
  providedIn: "root",
})
export class TransactionService {
  // Base URL for pf the API
  private baseUrl: string = environment.apiUrl + "api/v1/CourseTransaction";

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


  insertCompleteLecture(userId: number, courseId: number, lectureId: number): Observable<any> {
    return new Observable((observer) => {
      if (!this.token) {
        this.token = this.assignToken();
      }
  
      const headers = {
        Authorization: `bearer ${this.token}`,
      };
  
      const fullUrl = `${this.baseUrl}/addCourseTransaction`;
      const body = {  userId, courseId, lectureId}; 
 
      axios
        .post(fullUrl, body, { headers })
        .then((response) => {
          observer.next(response.data); 
          observer.complete(); 
          // this.notification.openSnackBar("lecture complete successfully.");
        })
        .catch((error) => {
          observer.error(error);
          this.notification.openSnackBar(
            error.response?.data?.message || "Failed to enroll."
          );
          console.error("Axios request failed:", error.message);
          console.error("Request configuration:", error.config);
        });
    });
  }

  getCompletedLecture(userId: number, courseId: number): Observable<any> {
    return new Observable((observer) => {
      if (!this.token) {
        this.token = this.assignToken();
      }
  
      const headers = {
        Authorization: `bearer ${this.token}`,
      };
  
      const fullUrl = `${this.baseUrl}/gettransactionbycourseidanduserid`;
      const body = { userId, courseId }; 
 
      axios
        .post(fullUrl, body, { headers })
        .then((response) => {
          observer.next(response.data); 
          observer.complete(); 
          // this.notification.openSnackBar("enrolled successfully.");
        })
        .catch((error) => {
          observer.error(error);
          this.notification.openSnackBar(
            error.response?.data?.message || "Failed to enroll."
          );
          console.error("Axios request failed:", error.message);
          console.error("Request configuration:", error.config);
        });
    });
  }

  





  
}  