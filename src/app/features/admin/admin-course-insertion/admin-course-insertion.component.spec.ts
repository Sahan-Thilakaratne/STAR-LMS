import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminCourseInsertionComponent } from './admin-course-insertion.component';

describe('AdminCourseInsertionComponent', () => {
  let component: AdminCourseInsertionComponent;
  let fixture: ComponentFixture<AdminCourseInsertionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdminCourseInsertionComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminCourseInsertionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
