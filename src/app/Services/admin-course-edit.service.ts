import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment.prod';
import { Observable } from "rxjs";
import axios from "axios";
import { AuthenticationService } from "../core/services/auth.service";
import { NotificationService } from "../core/services/notification.service";

@Injectable({
  providedIn: 'root'
})
export class AdminCourseEditService {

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


public updateCourse(course_id:number,courseName:string,description:string,formData:FormData,fileName:string,prerequisites:string,
  category_id:number

){

  return new Observable((observer) => {
    const headers = {
      Authorization: `bearer ${this.token}`,
    };

    const fullUrl = `${this.baseUrl}/adminupdatecourse`;
    const course = {
      course_id:course_id,
      course_name:courseName,
      user_id:this.authenticationService.getCurrentUser().userId,
      description:description,
      Status:null,
      image_url:fileName,
      category_id:category_id,
      prerequisites:prerequisites
    }

    formData.append('course', JSON.stringify(course))
   
    axios
      .put(fullUrl, formData,{headers:{'Content-Type': 'multipart/form-data', ...headers }})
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
