import { Injectable } from '@angular/core';
import { environment} from "../../environments/environment.prod";
import { AuthenticationService } from '../core/services/auth.service';
import { NotificationService } from '../core/services/notification.service';
import { Observable } from 'rxjs';
import { Users } from '../features/admin/admin-approval/approvalModel';
import axios from 'axios';

@Injectable({
  providedIn: 'root'
})
export class AdminApprovalService {

  private baseUrl: string = environment.apiUrl + "api/v1/User";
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

  getAllUsers():Observable<Users[]>{
    const headers={
      Authorization:`bearer ${this.token}`
    };

    return new Observable(observer =>{
      axios.get(`${this.baseUrl}/getallusers`,{headers}).then(res=>{
        observer.next(res.data);
        observer.complete();
        // this.notification.openSnackBar('Data Loaded')

      }).catch(err=>{
        console.log(err.response.data.message)
        observer.error(err);
        this.notification.openSnackBar(err.response.data.message)
      })
    })
  }

  updateUserStatus(userId:number,Status:number): Observable<any> {
    const headers = {
      Authorization: `bearer ${this.token}`,
    };
    return new Observable((observer) => {
      const body = { user:{userId, Status} }; 
      // console.log(body)
      axios.put(`${this.baseUrl}/changeuserstatus`, body, { headers }).then((res) => {
          observer.next(res.data); 
          observer.complete(); 
          // this.notification.openSnackBar('Data Loaded')
        })
        .catch((err) => {
          console.log(err.response.data.message)
        observer.error(err);
        this.notification.openSnackBar(err.response.data.message)
        });
    });
  }
  }
