import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CustomizedListsPage } from './customized-lists.page';

describe('CustomizedListsPage', () => {
  let component: CustomizedListsPage;
  let fixture: ComponentFixture<CustomizedListsPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(CustomizedListsPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
