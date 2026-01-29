import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminCoursesManageComponent } from './admin-courses-manage.component';

describe('AdminCoursesManageComponent', () => {
  let component: AdminCoursesManageComponent;
  let fixture: ComponentFixture<AdminCoursesManageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdminCoursesManageComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminCoursesManageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
