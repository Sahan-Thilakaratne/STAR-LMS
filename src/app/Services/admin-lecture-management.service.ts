import { Injectable } from '@angular/core';
import { environment} from "../../environments/environment.prod";
import { AuthenticationService } from '../core/services/auth.service';
import { Observable } from 'rxjs';
import axios from "axios";
import {HttpClient} from "@angular/common/http";

@Injectable({
  providedIn: 'root'
})
export class AdminLectureManagementService {

  private baseUrl: string = environment.apiUrl + "api/v1/lecture";
  public token: string = "";

constructor(
  private authenticationService: AuthenticationService,
  private http: HttpClient
) { }

public assignToken(): string {
  let user = this.authenticationService.getCurrentUser();
  this.token = user.token;
  return user.token;
}

getLecturesByCourseId(courseId:number): Observable<any> {
  return new Observable((observer) => {
    const headers = {
      Authorization: `bearer ${this.token}`,
    };
    const fullUrl = `${this.baseUrl}/getlecturesbycourseid`;

    axios
      .post(fullUrl,{courseId}, { headers })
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

updateLectureStatus(lecture:any): Observable<any> {
  return new Observable((observer) => {
    if (!this.token) {
      this.token = this.assignToken();
    }

    const headers = {
      Authorization: `bearer ${this.token}`,
    };

    const fullUrl = `${this.baseUrl}/updatelecturestatus`;

    axios
      .put(fullUrl, {lecture}, { headers })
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

// Add this method to your AdminLectureManagementService

  addMcqToCourse(mcqData: any): Observable<any> {
    const url = `${environment.apiUrl}admin/mcq/add`; // Adjust URL according to your API
    return this.http.post(url, mcqData, {
      headers: {
        'Authorization': `Bearer ${this.token}`,
        'Content-Type': 'application/json'
      }
    });
  }

}
