import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LocationAssignment } from '../../models/location.model';

@Component({
  selector: 'app-location-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './location-card.component.html',
  styleUrl: './location-card.component.scss',
})
export class LocationCardComponent {
  @Input({ required: true }) location!: LocationAssignment;
  @Input() isSelected = false;

  @Output() selected = new EventEmitter<string>();

  get isOpen(): boolean {
    return this.location.status === 'open';
  }

  get isAcceptedByOther(): boolean {
    return this.location.status === 'accepted';
  }

  get isDeclinedByOther(): boolean {
    return this.location.status === 'declined';
  }

  get hasModifiedValues(): boolean {
    return (
      this.location.modifiedScreenings !== undefined ||
      this.location.modifiedDeadline !== undefined
    );
  }

  get displayScreenings(): string {
    if (this.location.modifiedScreenings !== undefined) {
      return `${this.location.modifiedScreenings} / ${this.location.screenings}`;
    }
    return `${this.location.screenings}`;
  }

  get displayDeadline(): string {
    if (this.location.modifiedDeadline !== undefined) {
      return `${this.formatDate(this.location.modifiedDeadline)} / ${this.formatDate(this.location.deadline)}`;
    }
    return this.formatDate(this.location.deadline);
  }

  get userActionLabel(): string | null {
    if (!this.location.userAction) return null;
    switch (this.location.userAction) {
      case 'accept':
        return 'You accepted';
      case 'partial-accept':
        return 'You partially accepted';
      case 'decline':
        return 'You declined';
    }
  }

  onSelect(): void {
    this.selected.emit(this.location.id);
  }

  formatDate(iso: string): string {
    const date = new Date(iso);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  }
}