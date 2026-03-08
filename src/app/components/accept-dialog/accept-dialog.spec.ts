import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AcceptDialogComponent } from './accept-dialog.component';

describe('AcceptDialog', () => {
  let component: AcceptDialogComponent;
  let fixture: ComponentFixture<AcceptDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AcceptDialogComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AcceptDialogComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
