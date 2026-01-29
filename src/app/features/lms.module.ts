import {ErrorHandler, NgModule} from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../shared/shared.module';
import { DashboardHomeComponent } from './dashboard/dashboard-home/dashboard-home.component';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { LMSRoutingModule } from './lms_routing.module';
import { AdminCategoryComponent } from './admin/AdminCategory/AdminCategory/admin-category.component';
import { AdminCourseInsertionComponent } from './admin/admin-course-insertion/admin-course-insertion.component';
import { CourseDetailComponent } from './courses/course-details/course-details.component';
import { UpdateCategoryPopupComponent } from './admin/AdminCategory/update-category-popup/update-category-popup.component';
import { AdminApprovalComponent } from './admin/admin-approval/admin-approval.component';
import { CoursesComponent } from './courses/courses/courses.component';
import { AdminLecturesInsertionComponent } from './admin/admin-lectures-insertion/admin-lectures-insertion.component';
import { AdminCoursesManageComponent } from './admin/admin-courses-manage/admin-courses-manage.component';
import { AdminCoursesEditComponent } from './admin/admin-courses-edit/admin-courses-edit.component';
import { AdminLecturesEditComponent } from './admin/admin-lectures-edit/admin-lectures-edit.component';
import { AdminLecturesManageComponent } from './admin/admin-lectures-manage/admin-lectures-manage.component';
import { EnrolledCoursesComponent } from './courses/enrolled-courses/enrolled-courses.component';
import { LectureViewComponent } from './lecture/lecture-view/lecture-view.component';
import { UserProfileComponent } from './user/user-profile/user-profile.component';
import { AccessEntrollmentComponent } from './admin/admin-approval/access-entrollment/access-entrollment.component';
import { UserProfileUpdateComponent } from './user/user-profile-update/user-profile-update.component';
import {MatRadioModule} from "@angular/material/radio";
import {LoggerService} from "../core/services/logger.service";
import {GlobalErrorHandler} from "../core/services/globar-error.handler";
import {HTTP_INTERCEPTORS} from "@angular/common/http";
import {LoggingInterceptor} from "../core/services/logging-interceptor";
import {AdminMcqManageComponent} from "./admin/admin-mcq-manage/admin-mcq-manage.component";
import {ExamViewComponent} from "./lecture/mcq/exam-view.copmponent";




@NgModule({


    declarations: [
      DashboardHomeComponent,
      AdminCategoryComponent,
      CoursesComponent,
      CourseDetailComponent,
      UpdateCategoryPopupComponent,
      AdminApprovalComponent,
      AdminCourseInsertionComponent,
      AdminLecturesInsertionComponent,
      AdminCoursesManageComponent,
      AdminCoursesEditComponent,
      AdminLecturesEditComponent,
      AdminLecturesManageComponent,
      CourseDetailComponent,
      EnrolledCoursesComponent,
      LectureViewComponent,
      UserProfileComponent,
      AccessEntrollmentComponent,
      UserProfileUpdateComponent,
        AdminMcqManageComponent,
        ExamViewComponent

    ],

  
    imports: [
      CommonModule,
      SharedModule,
      MatCardModule,
      MatTableModule,
      FormsModule,
      MatIconModule,
      LMSRoutingModule,
      // PdfViewerModule,
      FormsModule,
      MatRadioModule,

    ],

    exports: [],
    providers: [
      LoggerService,
      {
        provide: ErrorHandler,
        useClass: GlobalErrorHandler
      },
      {
        provide: HTTP_INTERCEPTORS,
        useClass: LoggingInterceptor,
        multi: true
      }
    ]
  
  })
  export class LMSModule { }