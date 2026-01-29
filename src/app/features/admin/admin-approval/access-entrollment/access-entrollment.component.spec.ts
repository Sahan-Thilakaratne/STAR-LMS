import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AccessEntrollmentComponent } from './access-entrollment.component';

describe('AccessEntrollmentComponent', () => {
  let component: AccessEntrollmentComponent;
  let fixture: ComponentFixture<AccessEntrollmentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AccessEntrollmentComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AccessEntrollmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
