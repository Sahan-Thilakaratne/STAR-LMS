import { Component, Inject, OnInit } from "@angular/core";
import {
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
} from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { Title } from "@angular/platform-browser";
import { ActivatedRoute, Router } from "@angular/router";
import { AuthenticationService } from "src/app/core/services/auth.service";
import { NotificationService } from "src/app/core/services/notification.service";
import { AdminLectureInsertionService } from "src/app/Services/admin-lecture-insertion.service";
import { environment } from "src/environments/environment.prod";
import Swal from "sweetalert2";

@Component({
  selector: "app-admin-lectures-insertion",
  templateUrl: "./admin-lectures-insertion.component.html",
  styleUrls: ["./admin-lectures-insertion.component.css"],
})
export class AdminLecturesInsertionComponent implements OnInit {
  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private api: AdminLectureInsertionService,
    private notification: NotificationService,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<AdminLecturesInsertionComponent>
  ) {}

  ngOnInit(): void {
    this.createForm();
    this.api.token = this.api.assignToken();
    this.setLastPosition();
  }

  lectureForm!: UntypedFormGroup;
  loading: boolean = false;
  selectedPDFFile!: File;
  minNumber: number = 0;

  private createForm() {
    this.lectureForm = new UntypedFormGroup({
      videoUrlCtr: new UntypedFormControl(""),
      pdfCtr: new UntypedFormControl(""),
      lessonNameCtr: new UntypedFormControl("", Validators.required),
      positionCtr: new UntypedFormControl("", Validators.required),
      descriptionCtr: new UntypedFormControl("", Validators.required),
    });
  }

  setLastPosition() {
    this.api.getLectureLastPosition(this.data.courseId).subscribe({
      next: (position: any) => {
        this.minNumber = position.last_position
          ? position.last_position + 1
          : 1;
        this.lectureForm.get("positionCtr")?.setValue(this.minNumber);
      },
      error: () => {
        this.notification.openSnackBar(
          "unable to get last index of lecture position"
        );
      },
    });
  }

  triggerFileInput(): void {
    const fileInput = document.getElementById("pdfInput") as HTMLElement;
    fileInput.click();
  }

  onPDFSelected(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {
      const file = input.files[0];

      if (file.type !== "application/pdf") {
        Swal.fire({
          icon: "error",
          text: "Invalid File type please upload a PDF",
        });
        return;
      }

      this.selectedPDFFile = file;
    }
  }

  uploadFile(): void {
    if (this.lectureForm.invalid) {
      Swal.fire({
        icon: "warning",
        title: "missed some required field",
        text: "Make sure to fill all the required fields",
      });
      return;
    }

    const formData = new FormData();

    if(this.selectedPDFFile){
      formData.append("pdf", this.selectedPDFFile);
    }

    const lessonName = this.lectureForm.get("lessonNameCtr")?.value;
    const description = this.lectureForm.get("descriptionCtr")?.value;
    const videoURL = this.lectureForm.get("videoUrlCtr")?.value;
    const position = this.lectureForm.get("positionCtr")?.value;

    if (!videoURL && !this.selectedPDFFile) {
      Swal.fire({
        icon: "error",
        text: "please insert at least video or a pdf",
      });
      return;
    }

    this.api
      .addLecture(
        this.data.courseId,
        lessonName,
        description,
        formData,
        this.selectedPDFFile?.name?this.selectedPDFFile?.name:"",
        videoURL,
        position
      )
      .subscribe({
        next: (result) => {
          Swal.fire({
            icon: "success",
            title: "Lecture added",
          });

          this.dialogRef.close();
        },
        error: (error) => {
          Swal.fire({
            icon: "error",
            title: "Adding Lecture failed",
            text: error.message,
          });
        },
      });
  }

  checkVideo() {
    const iframe = document.getElementById("video-player") as HTMLIFrameElement;
    const videoInput = document.getElementById(
      "videoUrlInput"
    ) as HTMLInputElement;

    const url = videoInput.value;
    const splitCount = url.split("/");

    if (url.includes(environment.videoUrls.vimeo1) && splitCount.length <= 5) {
      iframe.src = environment.videoUrls.vimeo2+splitCount[splitCount.length-1];
    } else {
      iframe.src = "";
      this.lectureForm.get("videoUrlCtr")?.setValue("");
    } 
  }

  addLecture() {
    this.uploadFile();
  }
}
