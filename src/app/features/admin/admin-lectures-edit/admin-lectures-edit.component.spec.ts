import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminLecturesEditComponent } from './admin-lectures-edit.component';

describe('AdminLecturesEditComponent', () => {
  let component: AdminLecturesEditComponent;
  let fixture: ComponentFixture<AdminLecturesEditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdminLecturesEditComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminLecturesEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
