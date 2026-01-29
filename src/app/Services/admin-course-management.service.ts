import { Injectable } from '@angular/core';
import { Observable } from "rxjs";
import axios from "axios";
import { AuthenticationService } from "../core/services/auth.service";
import { NotificationService } from "../core/services/notification.service";
import { environment } from "src/environments/environment.prod";

@Injectable({
  providedIn: 'root'
})
export class AdminCourseManagementService {

  private baseUrl: string = environment.apiUrl + "api/v1/courses";
  public token: string = "";

  constructor(
    private authenticationService: AuthenticationService
  ) { }

  public assignToken(): string {
    let user = this.authenticationService.getCurrentUser();
    this.token = user.token;
    return user.token;
  }

  updateCourseStatus(course: any): Observable<any> {
    return new Observable((observer) => {
      if (!this.token) {
        this.token = this.assignToken();
      }
  
      const headers = {
        Authorization: `bearer ${this.token}`,
      };
  
      const fullUrl = `${this.baseUrl}/updatecoursestatus`;
 
      axios
        .put(fullUrl, {course}, { headers })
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

  getAllCoursesWithUsersAndCategories(): Observable<any> {
    return new Observable((observer) => {
      const headers = {
        Authorization: `bearer ${this.token}`,
      };
      const fullUrl = `${this.baseUrl}/getallcourseswithusersandcat`;

      axios
        .get(fullUrl, { headers })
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
