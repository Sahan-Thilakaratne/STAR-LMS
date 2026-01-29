import { Injectable } from '@angular/core';
import { Observable } from "rxjs";
import axios from "axios";
import { AuthenticationService } from "../core/services/auth.service";
import { NotificationService } from "../core/services/notification.service";
import { environment } from "src/environments/environment.prod";

@Injectable({
  providedIn: 'root'
})
export class AdminLectureInsertionService {

  private baseUrl: string = environment.apiUrl + "api/v1/lecture";
 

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

  getLectureLastPosition(course_id:number){
    return new Observable((observer) => {
      const headers = {
        Authorization: `bearer ${this.token}`,
      };
      const fullUrl = `${this.baseUrl}/getlastposition`;
  
      axios
        .post(fullUrl,{course_id},{ headers })
        .then((response) => {
          // console.log(response.data[0])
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

  public addLecture(courseId:number,lessonName:string,description:string,formData:FormData,fileName:string,videoURL:string,position:number){

    return new Observable((observer) => {
      const headers = {
        Authorization: `bearer ${this.token}`,
      };

      const splitCount = videoURL.split("/");
  
      const fullUrl = `${this.baseUrl}/insertnewlecture`;
      const lecture = {
        course_id:courseId,
        title:lessonName,
        description:description,
        video_url:videoURL===""?"":environment.videoUrls.vimeo2+splitCount[splitCount.length-1],
        Status:0,
        lecture_position:position,
        pdf_url:fileName
      }
  
      formData.append('lecture', JSON.stringify(lecture))
     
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
