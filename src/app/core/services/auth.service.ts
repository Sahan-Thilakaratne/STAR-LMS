import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { delay, map } from 'rxjs/operators';
import * as jwt_decode from 'jwt-decode';
import axios, { AxiosRequestConfig } from 'axios';


import { environment } from '../../../environments/environment.prod';
import { of, EMPTY, Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class AuthenticationService {

    private baseUrl: string = environment.apiUrl;


    constructor(
        private http: HttpClient, 
        @Inject('LOCALSTORAGE') 
        private localStorage: Storage) {}


    login(email: string, password: string): Observable<any> {
        const data = { email, password };
        return this.http.post(`${this.baseUrl}api/v1/login`, data);
    }

    signin(username: string, email: string, password_hash: string, role: number, ApprovedBy: string, epf: string, firstname: string, lastname: string): Observable<any> {
        const data = { user : { username, email, password_hash, role, ApprovedBy, epf, firstname, lastname } };
        return this.http.post(`${this.baseUrl}api/v1/users/register`, data);
    }
        
    logout(): void {
        this.localStorage.removeItem('currentUser');
    }

    getCurrentUser(): any {
    const currentUser = this.localStorage.getItem('currentUser');
        return currentUser ? JSON.parse(currentUser) : null;
    }

    //---------------------------------------------

    passwordResetRequest(email: string) {
        const data = { email };
        return this.http.post(`${this.baseUrl}api/v1/resetpassword/checkemail`, data);
    }

    changePassword(email: string, currentPwd: string, newPwd: string) {    
        const user = this.getCurrentUser();

        const baseUrl= 'https://www.stargarments.lk:8443/api/v1/users'

        const token = user.token;
        console.log("Auth Servicetoken", token);
        const config: AxiosRequestConfig = {
        headers: {
            Authorization: `bearer ${token}`
        }
        };

        axios.put(baseUrl, {username:email,password:newPwd}, config)
        .then(response => console.log(response))
        .catch(err => console.log(err))

        return true
   }

    sendOtp(email: string) {
        const data = { email };
        return this.http.post(`${this.baseUrl}api/v1/resetpassword/sendotp`, data);
    }

    verifyOtp(email: string, otp: string) {
        const data = { email, otp };
        return this.http.post(`${this.baseUrl}api/v1/resetpassword/verifyotp`, data);
    }

    passwordReset(email: string, token: string, password: string, confirmPassword: string): Observable<any> {
        const data = { email, newPassword: password }; // Match what Postman sends
        return this.http.post(`${this.baseUrl}api/v1/resetpassword/updateuserpassword`, data);
    }
    
}
