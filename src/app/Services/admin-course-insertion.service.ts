import { Injectable } from '@angular/core';
import { Observable } from "rxjs";
import axios from "axios";
import { AuthenticationService } from "../core/services/auth.service";
import { NotificationService } from "../core/services/notification.service";
import { environment } from "src/environments/environment.prod";

@Injectable({
  providedIn: 'root'
})
export class AdminCourseInsertionService {

 private baseUrl: string = environment.apiUrl + "api/v1/courses";
 

  public token: string = "";

  constructor(
    private authenticationService: AuthenticationService,
    private notification: NotificationService,
  ) { }

  public assignToken(): string {
    let user = this.authenticationService.getCurrentUser();
    this.token = user.token;
    return user.token;
  }

  public getAllCategories(){

      return new Observable((observer) => {
        const headers = {
          Authorization: `bearer ${this.token}`,
        };
        const fullUrl = `${environment.apiUrl}api/v1/Category/getallcategory`;
    
        axios
          .get(fullUrl, { headers })
          .then((response) => {
            // console.log(response.data)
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

  public addCourse(courseName:string,description:string,formData:FormData,fileName:string,prerequisites:string,
    crs_cat:number
  ){

    return new Observable((observer) => {
      const headers = {
        Authorization: `bearer ${this.token}`,
      };
  
      const fullUrl = `${this.baseUrl}/insertnewcourse`;
      const course = {
        course_name:courseName,
        user_id:this.authenticationService.getCurrentUser().userId,
        description:description,
        Status:0,
        image_url:fileName,
        category_id:crs_cat,
        prerequisites:prerequisites,
      }
  
      formData.append('course', JSON.stringify(course))
     
      axios
        .post(fullUrl, formData,{headers:{'Content-Type': 'multipart/form-data', ...headers }})
        .then((response) => {
          observer.next(response.data);
          observer.complete();
        })
        .catch((error) => {
          observer.error(error);
          this.notification.openSnackBar("Failed to Load Categories");
          console.error("Axios request failed:", error.message);
          console.error("Request configuration:", error.config);
        });
    });

  }

}
