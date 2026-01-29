import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { UntypedFormControl, Validators, UntypedFormGroup } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { AuthenticationService } from 'src/app/core/services/auth.service';
import { NotificationService } from 'src/app/core/services/notification.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-signin',
  templateUrl: './signin.component.html',
  styleUrls: ['./signin.component.css']
})
export class SigninComponent implements OnInit {

  createForm!: UntypedFormGroup;
  loading: boolean = false;

  constructor(
    private router: Router,
    private titleService: Title,
    private notificationService: NotificationService,
    private authenticationService: AuthenticationService
  ) {}

  ngOnInit() {
    this.titleService.setTitle('Star API WorkBench - Register');
    this.createForms();
  }

  private createForms() {
    this.createForm = new UntypedFormGroup({
      userName: new UntypedFormControl('', [Validators.required]),
      userId: new UntypedFormControl('', [Validators.required, Validators.email]),
      password: new UntypedFormControl('', Validators.required),
      Cpassword: new UntypedFormControl('', Validators.required),
      firstName: new UntypedFormControl('', Validators.required),
      lastName: new UntypedFormControl('', Validators.required),
      epf: new UntypedFormControl('', Validators.required),
    });
  }

  create() {
    if (this.createForm.invalid) {
      Swal.fire({
        icon: 'warning',
        title: 'Validation Error',
        text: 'Please fill all required fields correctly.'
      });
      return;
    }
  
    const { userName, userId, password, Cpassword, firstName, lastName, epf } = this.createForm.value;
    // console.log(this.createForm.value);
  
    if (password !== Cpassword) {
      Swal.fire({
        icon: 'error',
        title: 'Passwords Mismatch',
        text: 'Passwords do not match.'
      });
      return;
    }
  
    this.loading = true;
  
    const requestBody = {
      user: {
        username: userName,
        email: userId,
        password_hash: password,
        role: 1,
        ApprovedBy: "0",
        epf: epf,
        firstname: firstName,
        lastname: lastName
      }
    };
  
    // console.log('Request Body:', requestBody);
  
    this.authenticationService.signin(
      requestBody.user.username, 
      requestBody.user.email, 
      requestBody.user.password_hash, 
      requestBody.user.role, 
      requestBody.user.ApprovedBy,
      requestBody.user.epf,
      requestBody.user.firstname,
      requestBody.user.lastname
    ).subscribe(
      (response) => {
        // console.log('Registration Response:', response);
        if (response && response.message) {
          Swal.fire({
            icon: 'success',
            title: 'Registration Successful',
            text: response.message
          }).then(() => {
            this.router.navigate(['/auth/login']); 
          });
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Unexpected Response',
            text: 'Unexpected response from server.'
          });
        }
      },
      (error) => {
        // console.error('Error during registration:', error);
  
        const errorMessage =
          error?.error?.error?.originalError?.info?.message || 
          error?.error?.message || 
          'Registration failed. Please try again.';
  
        Swal.fire({
          icon: 'error',
          title: 'Registration Failed',
          text: errorMessage
        });
        this.loading = false;
      },
      () => {
        this.loading = false;
      }
    );
  }
}
