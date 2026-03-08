import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LocationAssignment } from '../../models/location.model';

export interface AcceptResult {
  id: string;
  screenings: number;
  deadline: string;
  comment: string;
}

@Component({
  selector: 'app-accept-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './accept-dialog.component.html',
  styleUrl: './accept-dialog.component.scss',
})
export class AcceptDialogComponent implements OnInit {
  @Input({ required: true }) location!: LocationAssignment;

  @Output() confirmed = new EventEmitter<AcceptResult>();
  @Output() cancelled = new EventEmitter<void>();

  screenings = 0;
  deadline = '';
  comment = '';

  ngOnInit(): void {
    this.screenings = this.location.screenings;
    this.deadline = this.location.deadline;
    this.comment = '';
  }

  get isModified(): boolean {
    return (
      this.screenings !== this.location.screenings ||
      this.deadline !== this.location.deadline
    );
  }

  get confirmLabel(): string {
    return this.isModified ? 'Partially accept' : 'Yes, accept work package';
  }

  get confirmClass(): string {
    return this.isModified ? 'btn--partial' : 'btn--accept';
  }

  onConfirm(): void {
    this.confirmed.emit({
      id: this.location.id,
      screenings: this.screenings,
      deadline: this.deadline,
      comment: this.comment,
    });
  }

  onCancel(): void {
    this.cancelled.emit();
  }
}