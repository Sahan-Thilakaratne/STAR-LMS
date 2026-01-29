import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminMcqManageComponent } from './admin-mcq-manage.component';

describe('AdminMcqManageComponent', () => {
  let component: AdminMcqManageComponent;
  let fixture: ComponentFixture<AdminMcqManageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdminMcqManageComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminMcqManageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
