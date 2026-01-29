import { NgModule } from "@angular/core";
import { Routes, RouterModule } from "@angular/router";
import { LayoutComponent } from "../shared/layout/layout.component";
import { DashboardHomeComponent } from "./dashboard/dashboard-home/dashboard-home.component";
import { AdminCategoryComponent } from "./admin/AdminCategory/AdminCategory/admin-category.component";
import { CoursesComponent } from "./courses/courses/courses.component";
import { CourseDetailComponent } from "./courses/course-details/course-details.component";
import { AdminApprovalComponent } from "./admin/admin-approval/admin-approval.component";
import { AdminCourseInsertionComponent } from "./admin/admin-course-insertion/admin-course-insertion.component";
import { AdminLecturesInsertionComponent } from "./admin/admin-lectures-insertion/admin-lectures-insertion.component";
import { AdminCoursesManageComponent } from "./admin/admin-courses-manage/admin-courses-manage.component";
import { AdminCoursesEditComponent } from "./admin/admin-courses-edit/admin-courses-edit.component";
import { AdminLecturesManageComponent } from "./admin/admin-lectures-manage/admin-lectures-manage.component";
import { AdminLecturesEditComponent } from "./admin/admin-lectures-edit/admin-lectures-edit.component";
import { AdminGuard } from "../core/guards/admin.guard";
import { EnrolledCoursesComponent } from "./courses/enrolled-courses/enrolled-courses.component";
import { LectureViewComponent } from "./lecture/lecture-view/lecture-view.component";
import { UserProfileComponent } from "./user/user-profile/user-profile.component";
import {AdminMcqManageComponent} from "./admin/admin-mcq-manage/admin-mcq-manage.component";
import {ExamViewComponent} from "./lecture/mcq/exam-view.copmponent";

const routes: Routes = [
  {
    path: "dashboard",
    component: LayoutComponent,
    children: [{ path: "", component: DashboardHomeComponent }],
  },
  {
    path: "Course/:categoryId",
    component: LayoutComponent,
    children: [{ path: "", component: CoursesComponent }],
  },
  {
    path: "CourseDetail/:courseId",
    component: LayoutComponent,
    children: [{ path: "", component: CourseDetailComponent }],
  },
  {
    path: "MyCourses",
    component: LayoutComponent,
    children: [{ path: "", component: EnrolledCoursesComponent }],
  },
  {
    path: "lecture/:courseId",
    component: LayoutComponent,
    children: [{ path: "", component: LectureViewComponent }],
  },
  {
    path: "admincat",
    component: LayoutComponent,
    children: [{ path: "", component: AdminCategoryComponent }],
    canActivate: [AdminGuard],
  },

  {
    path: "adminApproval",
    component: LayoutComponent,
    children: [{ path: "", component: AdminApprovalComponent }],
    canActivate: [AdminGuard],
  },

  {
    path: "course-insertion",
    component: LayoutComponent,
    children: [{ path: "", component: AdminCourseInsertionComponent }],
    canActivate: [AdminGuard],
  },
  {
    path: "lecture-insertion/:courseId",
    component: LayoutComponent,
    children: [{ path: "", component: AdminLecturesInsertionComponent }],
    canActivate: [AdminGuard],
  },
  {
    path: "course-manage",
    component: LayoutComponent,
    children: [{ path: "", component: AdminCoursesManageComponent }],
    canActivate: [AdminGuard],
  },
  {
    path: "course-edit",
    component: LayoutComponent,
    children: [{ path: "", component: AdminCoursesEditComponent }],
    canActivate: [AdminGuard],
  },
  {
    path: "lecture-edit",
    component: LayoutComponent,
    children: [{ path: "", component: AdminLecturesEditComponent }],
    canActivate: [AdminGuard],
  },
  {
    path: "lecture-manage/:courseId",
    component: LayoutComponent,
    children: [{ path: "", component: AdminLecturesManageComponent }],
    canActivate: [AdminGuard],
  },
  {
    path: "mcq/:courseId",
    component: LayoutComponent,
    children: [{ path: "", component: ExamViewComponent }],
  },

  {
    path: "userprofile",
    component: LayoutComponent,
    children: [{ path: "", component: UserProfileComponent }],
  },
  {
    path: 'admin/mcq/add/:courseId',
    component: AdminMcqManageComponent
  }

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class LMSRoutingModule {}
