import { Component, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { Title } from "@angular/platform-browser";
import { AuthenticationService } from "src/app/core/services/auth.service";
import { UserService } from "src/app/Services/User.service";
import Swal from "sweetalert2";
import { MatDialog } from "@angular/material/dialog";
import { UserProfileUpdateComponent } from "../user-profile-update/user-profile-update.component";
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';


@Component({
  selector: "app-user-profile",
  templateUrl: "./user-profile.component.html",
  styleUrls: ["./user-profile.component.css"],
})
export class UserProfileComponent implements OnInit {
  userId!: number;
  fullName: string = "";
  userName: string = "";
  userEmail: string = "";
  firstName: string = "";
  lastName: string = "";


  epf!: number;

  constructor(
    private router: Router,
    private titleService: Title,
    private authenticationService: AuthenticationService,
    private userService: UserService,
    private dialog: MatDialog,   //Add matDialog for popUp Coantainer
    private breakpointObserver: BreakpointObserver
  ) { }

  ngOnInit() {
    this.titleService.setTitle("User Profile");
    this.fetchCurrentUserInfo();
  }

  fetchCurrentUserInfo(): void {
    const user = this.authenticationService.getCurrentUser();
    this.userId = user.userId;
    this.fetchUserDetails(this.userId);
  }

  fetchUserDetails(userId: number): void {
    this.userService.getUserDetailsByUserId(userId).subscribe({
      next: (response: any[]) => {
        if (response && response.length > 0) {
          this.userName = response[0].username;
          this.userEmail = response[0].email;
          this.fullName = `${response[0].firstname} ${response[0].lastname}`;
          this.epf = response[0].epf;
          this.firstName = response[0].firstname;
          this.lastName = response[0].lastname; 


        } else {
          console.error("No user details found for the given ID");
        }
      },
      error: (error) => {
        console.error("Error fetching user details:", error);
        Swal.fire({
          title: "Error",
          text: "Failed to load user details. Please try again later.",
          icon: "error",
          confirmButtonText: "OK",
          confirmButtonColor: "#f27474",
        });
      },
    });
  }

  onUpdateProfile(): void {
    const isMobile = this.breakpointObserver.isMatched('(max-width: 768px)');
  
    this.dialog.open(UserProfileUpdateComponent, {
      width: isMobile ? '90%' : '40%',
      height: '450px',
      data: { 
        firstName: this.firstName,
        lastName: this.lastName || "", 
        epf: this.epf,
        userId: this.userId
      }
    });
  }

  onResetPassword(): void {
    // this.router.navigate(["/auth/password-reset-request"]);
  }
}
