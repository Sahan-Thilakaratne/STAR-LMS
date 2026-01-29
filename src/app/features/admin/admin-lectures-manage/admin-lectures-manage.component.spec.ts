import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminLecturesManageComponent } from './admin-lectures-manage.component';

describe('AdminLecturesManageComponent', () => {
  let component: AdminLecturesManageComponent;
  let fixture: ComponentFixture<AdminLecturesManageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdminLecturesManageComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminLecturesManageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
