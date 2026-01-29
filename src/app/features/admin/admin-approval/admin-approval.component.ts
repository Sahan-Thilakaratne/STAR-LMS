import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Users } from './approvalModel';
import { AdminApprovalService } from 'src/app/Services/admin-approval.service';
import Swal from 'sweetalert2';
import { AccessEntrollmentComponent } from './access-entrollment/access-entrollment.component';

@Component({
  selector: 'app-admin-approval',
  templateUrl: './admin-approval.component.html',
  styleUrls: ['./admin-approval.component.css']
})
export class AdminApprovalComponent implements OnInit {

  dataSource: any;
  userData: any[] = [];
  searchQuery: string = '';

  constructor(
    private api: AdminApprovalService,
    public dialog: MatDialog
  ) { }

  ngOnInit(): void {
    this.api.assignToken();
    this.getAllUserData();

  }

  getUsers: Users[] = [];
  async getAllUserData() {
    this.api.getAllUsers().subscribe({
      next: (res) => {
        //console.log("res:", res)
        this.userData = res;
      },
      error: (err) => {
        console.error('Error fetching categories:', err);
        Swal.fire('Error', 'There was an issue fetching users', 'error');
      }
    });
  }

  accessEntrollment(user: any):void{
    // console.log('Updating user enrolled courses:', user);
    
        let dialogRef;
      
        dialogRef = this.dialog.open(AccessEntrollmentComponent,{disableClose:true,data:user,width:'500px',height:'90%'});
        // console.log("Open update screen") 
      
        dialogRef.afterClosed().subscribe(result => {
          this.getAllUserData();
        });
  }

  changeStatus(user: any, status: number): void {
    this.api.updateUserStatus(user.user_id, status).subscribe({
      next: () => {
        Swal.fire('Success', `User status updated to ${status === 1 ? 'Active' : 'Inactive'}`, 'success');
        this.getAllUserData();
      },
      error: (err) => {
        console.error('Error changing user status:', err);
        Swal.fire('Error', 'There was an issue updating user status', 'error');
      }
    });
  }

  get filteredData(): any[] {
    const query = this.searchQuery.toLowerCase();
    return this.userData.filter(user =>
      user.username.toLowerCase().includes(query)
    );
  }
}
