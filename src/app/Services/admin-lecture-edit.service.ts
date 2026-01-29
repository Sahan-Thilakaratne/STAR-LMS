import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment.prod';
import { AuthenticationService } from '../core/services/auth.service';
import axios from "axios";

@Injectable({
  providedIn: 'root'
})
export class AdminLectureEditService {


  private baseUrl: string = environment.apiUrl + "api/v1/lecture";
  public token: string = "";
  
constructor(
   private authenticationService: AuthenticationService
) { }

public assignToken(): string {
  let user = this.authenticationService.getCurrentUser();
  this.token = user.token;
  return user.token;
}

getLectureById(lectureId:number){
  return new Observable((observer) => {
    const headers = {
      Authorization: `bearer ${this.token}`,
    };
    const fullUrl = `${this.baseUrl}/getlecturebylectureid`;

    axios
      .post(fullUrl,{lectureId}, { headers })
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


updateLecture(lecture_id:number,courseId:number,lessonName:string,description:string,formData:FormData,fileName:string,videoURL:string,position:number,Status:number): Observable<any> {
  return new Observable((observer) => {
    const headers = {
      Authorization: `bearer ${this.token}`,
    };

    const splitCount = videoURL.split("/");

    const fullUrl = `${this.baseUrl}/updatelecture`;
    const lecture = {
      course_id:courseId,
      lecture_id:lecture_id,
      title:lessonName,
      description:description,
      video_url:videoURL===""?"":environment.videoUrls.vimeo2+splitCount[splitCount.length-1],
      Status:Status,
      lecture_position:position,
      pdf_url:fileName
    }


    formData.append('lecture', JSON.stringify(lecture))
   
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
