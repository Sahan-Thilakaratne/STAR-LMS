import { Component, importProvidersFrom, Inject, OnInit } from "@angular/core";
import { MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";
import { UserService } from "src/app/Services/User.service";
import { AuthenticationService } from "src/app/core/services/auth.service";
import { UserProfileComponent } from "../user-profile/user-profile.component";
import Swal from "sweetalert2";
import { Router } from "@angular/router";

@Component({
  selector: "app-user-profile-update",
  templateUrl: "./user-profile-update.component.html",
  styleUrls: ["./user-profile-update.component.css"],
})
export class UserProfileUpdateComponent implements OnInit {
  userId!: number;
  firstName!: string;
  lastName!: string;
  epf!: string;

  constructor(
    public dialogRef: MatDialogRef<UserProfileUpdateComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private userService: UserService,
    private authenticationService: AuthenticationService,
    private router: Router 
  ) {}

  ngOnInit(): void {
    // Fetch user ID

    const user = this.authenticationService.getCurrentUser();
   
    this.userId = user?.userId || 0; // Ensure userId is set or defaults to 0

    if (this.data) {
      // Check if this.data exists before accessing its properties
      this.firstName = this.data.firstName || "";
      this.lastName = this.data.lastName || "";
      this.epf = this.data.epf || "";
    } else {
      console.warn("Warning: No data provided");
    }
  }

  onSave(): void {
    if (!this.firstName.trim() || !this.lastName.trim() || !this.epf.trim()) {
      Swal.fire({
        title: "Validation Error",
        text: "Please fill out all required fields before saving.",
        icon: "warning",
        confirmButtonColor: "#f27474",
      });
      return; // Stop execution if fields are empty
    }
    this.userService
      .updateUserDetails(this.userId, this.firstName, this.lastName, this.epf)
      .subscribe({
        next: () => {
          Swal.fire({
            title: "Success",
            text: "User profile updated successfully!",
            icon: "success",
            confirmButtonColor: "#1c768e",
          }).then(() => {
            this.dialogRef.close({
              userId: this.userId,
              firstName: this.firstName,
              lastName: this.lastName,
              epf: this.epf,
            });
        
              this.router.navigate(['/user-profile']);
            
          });
        },
        error: (error) => {
          console.error("Error updating user details:", error);
          Swal.fire({
            title: "Error",
            text: "Failed to update user details. Please try again.",
            icon: "error",
            confirmButtonColor: "#f27474",
          });
        },
      });
  }

  onCancel(): void {
    this.dialogRef.close(); // Close the popup without saving
  }
}
