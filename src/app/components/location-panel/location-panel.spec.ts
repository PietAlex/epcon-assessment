import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LocationPanelComponent } from './location-panel.component';

describe('LocationPanel', () => {
  let component: LocationPanelComponent;
  let fixture: ComponentFixture<LocationPanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LocationPanelComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LocationPanelComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
