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
export class EnrollmentService {
  private baseUrl: string = environment.apiUrl + "api/v1/enrollment";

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

  

  insertEnrollment(user_id: number, course_id: number, completed: number): Observable<any> {
    return new Observable((observer) => {
      if (!this.token) {
        this.token = this.assignToken();
      }
  
      const headers = {
        Authorization: `bearer ${this.token}`,
      };
  
      const fullUrl = `${this.baseUrl}/insertenrollment`;
      const body = { enrollment : {user_id, course_id, completed} }; 
 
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

  checkUserEnrollment(user_id: number, course_id: number): Observable<any> {
    return new Observable((observer) => {
      if (!this.token) {
        this.token = this.assignToken();
      }
  
      const headers = {
        Authorization: `bearer ${this.token}`,
      };
  
      const fullUrl = `${this.baseUrl}/checkuserenrollment`;
      const body = { enrollment : {user_id, course_id} }; 
 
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

  getEnrolledUserCountByCourseId(course_id: number): Observable<any> {
    return new Observable((observer) => {
      if (!this.token) {
        this.token = this.assignToken();
      }
  
      const headers = {
        Authorization: `bearer ${this.token}`,
      };
  
      const fullUrl = `${this.baseUrl}/getenrolledusercountbycourseid`;
      const body = { course_id }; 
  
  
      axios
        .post(fullUrl, body, { headers })
        .then((response) => {
          observer.next(response.data); 
          observer.complete();
        })
        .catch((error) => {
          observer.error(error);
          this.notification.openSnackBar(
            error.response?.data?.message || "Failed to load enroll count."
          );
          console.error("Axios request failed:", error.message);
          console.error("Request configuration:", error.config);
        });
    });
  }

  getEnrollmentDetailsByUserAndCourse(user_id: number, course_id: number): Observable<any> {
    return new Observable((observer) => {
      if (!this.token) {
        this.token = this.assignToken();
      }
  
      const headers = {
        Authorization: `bearer ${this.token}`,
      };
  
      const fullUrl = `${this.baseUrl}/getenrollmentbyuseridandcourseid`;
      const body = { enrollment : {user_id, course_id} }; 
 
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
            error.response?.data?.message || "Failed to get enroll details."
          );
          console.error("Axios request failed:", error.message);
          console.error("Request configuration:", error.config);
        });
    });
  }

  updateCompleteStatus(enrollmentId: number): Observable<any> {
    return new Observable((observer) => {
      if (!this.token) {
        this.token = this.assignToken();
      }
  
      const headers = {
        Authorization: `bearer ${this.token}`,
      };
  
      const fullUrl = `${this.baseUrl}/updateenrollmentstatus`;
      const body = { enrollmentId }; 
 
      axios
        .put(fullUrl, body, { headers })
        .then((response) => {
          observer.next(response.data); 
          observer.complete(); 
          // this.notification.openSnackBar("updated successfully.");
        })
        .catch((error) => {
          observer.error(error);
          this.notification.openSnackBar(
            error.response?.data?.message || "Failed to update enroll details."
          );
          console.error("Axios request failed:", error.message);
          console.error("Request configuration:", error.config);
        });
    });
  }

  
}  