import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeclineDialogComponent } from './decline-dialog.component';

describe('DeclineDialog', () => {
  let component: DeclineDialogComponent;
  let fixture: ComponentFixture<DeclineDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeclineDialogComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DeclineDialogComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
