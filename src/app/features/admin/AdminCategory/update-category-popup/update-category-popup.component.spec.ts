import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UpdateCategoryPopupComponent } from './update-category-popup.component';

describe('UpdateCategoryPopupComponent', () => {
  let component: UpdateCategoryPopupComponent;
  let fixture: ComponentFixture<UpdateCategoryPopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UpdateCategoryPopupComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UpdateCategoryPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
