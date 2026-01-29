import { UntypedFormGroup, UntypedFormControl, Validators } from '@angular/forms';
import { ActivatedRoute, Router, ParamMap } from '@angular/router';
import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { AuthenticationService } from 'src/app/core/services/auth.service';
import { NotificationService } from 'src/app/core/services/notification.service';

@Component({
  selector: 'app-password-reset',
  templateUrl: './password-reset.component.html',
  styleUrls: ['./password-reset.component.css']
})
export class PasswordResetComponent implements OnInit {

  private token!: string;
  email!: string;
  form!: UntypedFormGroup;
  loading!: boolean;
  hideNewPassword: boolean;
  hideNewPasswordConfirm: boolean;
  otpVerified: boolean = false;

  constructor(private activeRoute: ActivatedRoute,
    private router: Router,
    private authService: AuthenticationService,
    private notificationService: NotificationService,
    private titleService: Title) {

    this.titleService.setTitle('Api-Workbench - Password Reset');
    this.hideNewPassword = true;
    this.hideNewPasswordConfirm = true;
  }

  ngOnInit() {
    this.activeRoute.queryParamMap.subscribe((params: ParamMap) => {
      this.token = params.get('token') + '';
      this.email = params.get('email') + '';

      if (!this.token || !this.email) {
        this.router.navigate(['/']);
      } else {
        // Send OTP when component initializes
        this.sendOtp();
      }
    });

    this.form = new UntypedFormGroup({
      otp: new UntypedFormControl('', Validators.required),
      newPassword: new UntypedFormControl({value: '', disabled: true}, Validators.required),
      newPasswordConfirm: new UntypedFormControl({value: '', disabled: true}, Validators.required)
    });
  }

  resetPassword() {

    const password = this.form.get('newPassword')?.value;
    const passwordConfirm = this.form.get('newPasswordConfirm')?.value;

    if (password !== passwordConfirm) {
      this.notificationService.openSnackBar('Passwords do not match');
      return;
    }

    this.loading = true;

    this.authService.passwordReset(this.email, this.token, password, passwordConfirm)
      .subscribe(
        () => {
          this.notificationService.openSnackBar('Your password has been changed.');
          this.router.navigate(['/auth/login']);
        },
        (error: any) => {
          this.notificationService.openSnackBar(error.error);
          this.loading = false;
        }
      );
  }

  sendOtp() {
    this.loading = true;
    
    this.authService.sendOtp(this.email)
      .subscribe(
        (response: any) => {
          this.notificationService.openSnackBar('OTP sent to your email');
          this.loading = false;
        },
        (error: any) => {
          this.notificationService.openSnackBar(error.error || 'Failed to send OTP');
          this.loading = false;
        }
      );
  }

  verifyOtp() {
    const otp = this.form.get('otp')?.value;
    
    if (!otp) {
      this.notificationService.openSnackBar('Please enter OTP');
      return;
    }

    this.loading = true;

    this.authService.verifyOtp(this.email, otp)
      .subscribe(
        (response: any) => {
          this.notificationService.openSnackBar('OTP verified successfully');
          this.otpVerified = true;
          // Enable password fields after successful OTP verification
          this.form.get('newPassword')?.enable();
          this.form.get('newPasswordConfirm')?.enable();
          this.loading = false;
        },
        (error: any) => {
          this.notificationService.openSnackBar(error.error || 'OTP verification failed');
          this.loading = false;
        }
      );
  }

  cancel() {
    this.router.navigate(['/auth/login']);
  }
}
