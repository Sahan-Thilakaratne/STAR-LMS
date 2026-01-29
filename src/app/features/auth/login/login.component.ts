import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { UntypedFormControl, Validators, UntypedFormGroup } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { AuthenticationService } from 'src/app/core/services/auth.service';
import { NotificationService } from 'src/app/core/services/notification.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {

  loginForm!: UntypedFormGroup;
  loading: boolean = false;

  constructor(
    private router: Router,
    private titleService: Title,
    private notificationService: NotificationService,
    private authenticationService: AuthenticationService
  ) {}

  ngOnInit() {
    this.titleService.setTitle('Star API WorkBench - Login');
    this.authenticationService.logout();
    this.createForm();
  }

  private createForm() {
    this.loginForm = new UntypedFormGroup({
      userId: new UntypedFormControl('', [Validators.required, Validators.email]),
      password: new UntypedFormControl('', Validators.required),
    });
  }

  login() {
    if (this.loginForm.invalid) {
      Swal.fire({
        icon: 'warning',
        title: 'Validation Error',
        text: 'Please provide valid login credentials.',
      });
      return;
    }

    this.loading = true;

    const email = this.loginForm.get('userId')?.value;
    const password = this.loginForm.get('password')?.value;

    this.authenticationService.login(email, password).subscribe(
      (response) => {
        if (response && response.token) {
          if (response.user.status === 0) {
            Swal.fire({
              icon: 'info',
              title: 'Account Not Approved',
              text: 'Your account is not approved yet. Please contact the administrator.',
            });
            this.loading = false;
            return;
          }

          if (response.user.status === 1) {
            const currentUser = {
              token: response.token,
              userId: response.user.id,
              role: response.user.role,
              status: response.user.status,
              expiration: new Date(Date.now() + 23 * 60 * 60 * 1000),
            };
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
  
            Swal.fire({
              icon: 'success',
              title: 'Login Successful',
              text: 'Welcome to the Star API Workbench!',
            });

            if(currentUser.role==="Admin"){
              this.router.navigate(['/admin/dashboard']);
            }
            else{
              this.router.navigate(['/dashboard']);
            }
  
          }

          
        }
      },
      (error) => {
        Swal.fire({
          icon: 'error',
          title: 'Login Failed',
          text: error.error?.message || 'Login failed. Please try again.',
        });
        this.loading = false;
      },
      () => {
        this.loading = false;
      }
    );
  }

  resetPassword() {
    const email = this.loginForm.get('userId')?.value;
    
    this.router.navigate(['/auth/password-reset-request']);
  }
}
