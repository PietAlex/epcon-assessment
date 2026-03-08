import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-decline-dialog',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './decline-dialog.component.html',
  styleUrl: './decline-dialog.component.scss',
})
export class DeclineDialogComponent {
  @Input({ required: true }) locationId!: string;

  @Output() confirmed = new EventEmitter<string>();
  @Output() cancelled = new EventEmitter<void>();

  onConfirm(): void {
    this.confirmed.emit(this.locationId);
  }

  onCancel(): void {
    this.cancelled.emit();
  }
}