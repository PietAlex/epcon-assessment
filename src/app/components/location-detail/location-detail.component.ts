import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LocationAssignment } from '../../models/location.model';

@Component({
  selector: 'app-location-detail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './location-detail.component.html',
  styleUrl: './location-detail.component.scss',
})
export class LocationDetailComponent {
  @Input({ required: true }) location!: LocationAssignment;

  @Output() accept = new EventEmitter<string>();
  @Output() decline = new EventEmitter<string>();
  @Output() screeningsChanged = new EventEmitter<{ id: string; value: number }>();
  @Output() deadlineChanged = new EventEmitter<{ id: string; value: string }>();

  get isAcceptedByOther(): boolean {
    return this.location.status === 'accepted';
  }

  get isOpen(): boolean {
    return this.location.status === 'open';
  }

  get currentScreenings(): number {
    return this.location.userScreenings ?? this.location.screenings;
  }

  get currentDeadline(): string {
    return this.location.userDeadline ?? this.location.deadline;
  }

  get originalScreenings(): number {
    return this.location.screenings;
  }

  get originalDeadline(): string {
    return this.location.deadline;
  }

  get hasUserModifiedScreenings(): boolean {
    return (
      this.location.userScreenings !== undefined &&
      this.location.userScreenings !== this.location.screenings
    );
  }

  get hasUserModifiedDeadline(): boolean {
    return (
      this.location.userDeadline !== undefined &&
      this.location.userDeadline !== this.location.deadline
    );
  }

  // For locations accepted by others, show their modified values
  get acceptedScreenings(): number {
    return this.location.modifiedScreenings ?? this.location.screenings;
  }

  get acceptedDeadline(): string {
    return this.location.modifiedDeadline ?? this.location.deadline;
  }

  get hasModifiedValues(): boolean {
    return (
      this.location.modifiedScreenings !== undefined ||
      this.location.modifiedDeadline !== undefined
    );
  }

  formatDate(iso: string): string {
    const date = new Date(iso);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  }

  onAccept(): void {
    this.accept.emit(this.location.id);
  }

  onDecline(): void {
    this.decline.emit(this.location.id);
  }

  onScreeningsChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = parseInt(input.value, 10);
    if (!isNaN(value) && value >= 0) {
      this.screeningsChanged.emit({ id: this.location.id, value });
    }
  }

  onDeadlineChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.value) {
      this.deadlineChanged.emit({ id: this.location.id, value: input.value });
    }
  }
}