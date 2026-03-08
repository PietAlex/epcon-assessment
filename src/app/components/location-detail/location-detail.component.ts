import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LocationAssignment } from '../../models/location.model';

@Component({
  selector: 'app-location-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './location-detail.component.html',
  styleUrl: './location-detail.component.scss',
})
export class LocationDetailComponent {
  @Input({ required: true }) location!: LocationAssignment;

  @Output() back = new EventEmitter<void>();
  @Output() acceptClicked = new EventEmitter<string>();
  @Output() declineClicked = new EventEmitter<string>();

  showLocationMeta = true;

  get isOpen(): boolean {
    return this.location.status === 'open' && !this.location.userAction;
  }

  get isAcceptedByOther(): boolean {
    return this.location.status === 'accepted';
  }

  get isDeclinedByOther(): boolean {
    return this.location.status === 'declined';
  }

  get statusLabel(): string {
    if (this.location.userAction === 'accept') return 'You accepted';
    if (this.location.userAction === 'partial-accept') return 'You partially accepted';
    if (this.location.userAction === 'decline') return 'You declined';
    if (this.isAcceptedByOther) return 'Accepted';
    if (this.isDeclinedByOther) return 'DECLINED';
    return 'Open';
  }

  get statusClass(): string {
    if (this.location.userAction === 'accept') return 'status--accepted';
    if (this.location.userAction === 'partial-accept') return 'status--partial';
    if (this.location.userAction === 'decline') return 'status--declined';
    if (this.isAcceptedByOther) return 'status--accepted';
    if (this.isDeclinedByOther) return 'status--declined';
    return 'status--open';
  }

  get statusMeta(): string | null {
    if (this.location.acceptedBy) {
      return `${this.location.acceptedBy} - ${this.formatDate(this.location.acceptedDate!)}`;
    }
    if (this.location.declinedBy) {
      return `${this.location.declinedBy} - ${this.formatDate(this.location.declinedDate!)}`;
    }
    return null;
  }

  get displayScreenings(): number {
    if (this.location.userScreenings !== undefined) return this.location.userScreenings;
    if (this.location.modifiedScreenings !== undefined) return this.location.modifiedScreenings;
    return this.location.screenings;
  }

  get displayDeadline(): string {
    if (this.location.userDeadline) return this.formatDate(this.location.userDeadline);
    if (this.location.modifiedDeadline) return this.formatDate(this.location.modifiedDeadline);
    return this.formatDate(this.location.deadline);
  }

  get hasModifiedValues(): boolean {
    return (
      this.location.modifiedScreenings !== undefined ||
      this.location.modifiedDeadline !== undefined
    );
  }

  toggleLocationMeta(): void {
    this.showLocationMeta = !this.showLocationMeta;
  }

  onBack(): void {
    this.back.emit();
  }

  onAccept(): void {
    this.acceptClicked.emit(this.location.id);
  }

  onDecline(): void {
    this.declineClicked.emit(this.location.id);
  }

  formatDate(iso: string): string {
    const date = new Date(iso);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  }
}