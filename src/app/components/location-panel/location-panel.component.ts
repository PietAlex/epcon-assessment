import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AcceptanceService } from '../../services/acceptance.service';
import { LocationCardComponent } from '../location-card/location-card.component';
import { LocationAssignment } from '../../models/location.model';
import { LocationDetailComponent } from '../location-detail/location-detail.component';

@Component({
  selector: 'app-location-panel',
  standalone: true,
  imports: [CommonModule, LocationCardComponent, LocationDetailComponent],
  templateUrl: './location-panel.component.html',
  styleUrl: './location-panel.component.scss',
})
export class LocationPanelComponent {
  private acceptance = inject(AcceptanceService);

  region = this.acceptance.region;
  description = this.acceptance.description;
  locations = this.acceptance.locations;
  selectedLocation = this.acceptance.selectedLocation;
  acceptedCount = this.acceptance.acceptedCount;
  totalCount = this.acceptance.totalCount;
  canSubmit = this.acceptance.canSubmit;

  showDeclineAllConfirm = false;

  onSelectLocation(id: string): void {
    const currentId = this.selectedLocation()?.id;
    // Toggle: clicking the same card deselects it
    this.acceptance.selectLocation(currentId === id ? null : id);
  }

  onAccept(id: string): void {
    this.acceptance.acceptLocation(id);
  }

  onDecline(id: string): void {
    this.acceptance.declineLocation(id);
  }

  onDeclineAll(): void {
    this.showDeclineAllConfirm = true;
  }

  confirmDeclineAll(): void {
    this.acceptance.declineAll();
    this.showDeclineAllConfirm = false;
  }

  cancelDeclineAll(): void {
    this.showDeclineAllConfirm = false;
  }

  onSubmit(): void {
    this.acceptance.submitChoices();
  }

  trackByLocationId(index: number, location: LocationAssignment): string {
    return location.id;
  }

  onScreeningsChanged(event: { id: string; value: number }): void {
    this.acceptance.updateLocationScreenings(event.id, event.value);
  }

  onDeadlineChanged(event: { id: string; value: string }): void {
    this.acceptance.updateLocationDeadline(event.id, event.value);
  }
}