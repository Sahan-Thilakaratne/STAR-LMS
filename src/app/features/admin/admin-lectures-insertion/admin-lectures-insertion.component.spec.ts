import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminLecturesInsertionComponent } from './admin-lectures-insertion.component';

describe('AdminLecturesInsertionComponent', () => {
  let component: AdminLecturesInsertionComponent;
  let fixture: ComponentFixture<AdminLecturesInsertionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdminLecturesInsertionComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminLecturesInsertionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
