import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AcceptanceService } from '../../services/acceptance.service';
import { LocationCardComponent } from '../location-card/location-card.component';
import { LocationDetailComponent } from '../location-detail/location-detail.component';
import { AcceptDialogComponent, AcceptResult } from '../accept-dialog/accept-dialog.component';
import { DeclineDialogComponent } from '../decline-dialog/decline-dialog.component';
import { LocationAssignment } from '../../models/location.model';

@Component({
  selector: 'app-location-panel',
  standalone: true,
  imports: [
    CommonModule,
    LocationCardComponent,
    LocationDetailComponent,
    AcceptDialogComponent,
    DeclineDialogComponent,
  ],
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

  // View state
  view: 'list' | 'detail' = 'list';
  showAcceptDialog = false;
  showDeclineDialog = false;
  showDeclineAllConfirm = false;
  dialogLocationId: string | null = null;

  onSelectLocation(id: string): void {
    this.acceptance.selectLocation(id);
    this.view = 'detail';
  }

  onBackToList(): void {
    this.acceptance.selectLocation(null);
    this.view = 'list';
  }

  // Accept flow
  onAcceptClicked(id: string): void {
    this.dialogLocationId = id;
    this.showAcceptDialog = true;
  }

  onAcceptConfirmed(result: AcceptResult): void {
    this.acceptance.acceptLocation(
      result.id,
      result.screenings,
      result.deadline,
      result.comment || undefined
    );
    this.showAcceptDialog = false;
    this.dialogLocationId = null;
  }

  onAcceptCancelled(): void {
    this.showAcceptDialog = false;
    this.dialogLocationId = null;
  }

  // Decline flow
  onDeclineClicked(id: string): void {
    this.dialogLocationId = id;
    this.showDeclineDialog = true;
  }

  onDeclineConfirmed(id: string): void {
    this.acceptance.declineLocation(id);
    this.showDeclineDialog = false;
    this.dialogLocationId = null;
  }

  onDeclineCancelled(): void {
    this.showDeclineDialog = false;
    this.dialogLocationId = null;
  }

  // Decline all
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
}