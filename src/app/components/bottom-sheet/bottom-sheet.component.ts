import {
  Component,
  ElementRef,
  ViewChild,
  AfterViewInit,
  OnDestroy,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { AcceptanceService } from '../../services/acceptance.service';
import { LocationCardComponent } from '../location-card/location-card.component';
import { LocationDetailComponent } from '../location-detail/location-detail.component';
import { AcceptDialogComponent, AcceptResult } from '../accept-dialog/accept-dialog.component';
import { DeclineDialogComponent } from '../decline-dialog/decline-dialog.component';
import { LocationAssignment } from '../../models/location.model';

type SheetState = 'peeked' | 'expanded' | 'collapsed';

@Component({
  selector: 'app-bottom-sheet',
  standalone: true,
  imports: [
    CommonModule,
    LocationCardComponent,
    LocationDetailComponent,
    AcceptDialogComponent,
    DeclineDialogComponent,
  ],
  templateUrl: './bottom-sheet.component.html',
  styleUrl: './bottom-sheet.component.scss',
})
export class BottomSheetComponent implements AfterViewInit, OnDestroy {
  private acceptance = inject(AcceptanceService);

  @ViewChild('sheet') sheetRef!: ElementRef<HTMLDivElement>;

  // Service bindings
  region = this.acceptance.region;
  description = this.acceptance.description;
  locations = this.acceptance.locations;
  selectedLocation = this.acceptance.selectedLocation;
  acceptedCount = this.acceptance.acceptedCount;
  totalCount = this.acceptance.totalCount;
  canSubmit = this.acceptance.canSubmit;

  // View and sheet state
  view: 'list' | 'detail' = 'list';
  sheetState: SheetState = 'peeked';
  showAcceptDialog = false;
  showDeclineDialog = false;
  showDeclineAllConfirm = false;
  dialogLocationId: string | null = null;

  // Drag tracking
  private isDragging = false;
  private startY = 0;
  private currentTranslateY = 0;
  private sheetHeight = 0;

  private readonly PEEK_PERCENT = 35;
  private readonly EXPANDED_PERCENT = 92;

  private boundOnTouchMove = this.onTouchMove.bind(this);
  private boundOnTouchEnd = this.onTouchEnd.bind(this);

  ngAfterViewInit(): void {
    this.updateSheetPosition(false);
  }

  ngOnDestroy(): void {
    document.removeEventListener('touchmove', this.boundOnTouchMove);
    document.removeEventListener('touchend', this.boundOnTouchEnd);
  }

  // Sheet controls

  expand(): void {
    this.sheetState = 'expanded';
    this.updateSheetPosition(true);
  }

  peek(): void {
    this.sheetState = 'peeked';
    this.updateSheetPosition(true);
  }

  close(): void {
    this.sheetState = 'collapsed';
    this.updateSheetPosition(true);
  }

  reopen(): void {
    this.sheetState = 'peeked';
    this.updateSheetPosition(true);
  }

  // Touch drag

  onTouchStart(event: TouchEvent): void {
    if (this.view === 'detail') return; // Don't drag in detail view

    this.isDragging = true;
    this.startY = event.touches[0].clientY;
    this.sheetHeight = window.innerHeight;

    const sheet = this.sheetRef.nativeElement;
    const transform = getComputedStyle(sheet).transform;
    if (transform && transform !== 'none') {
      const matrix = new DOMMatrixReadOnly(transform);
      this.currentTranslateY = matrix.m42;
    }

    sheet.style.transition = 'none';
    document.addEventListener('touchmove', this.boundOnTouchMove, { passive: false });
    document.addEventListener('touchend', this.boundOnTouchEnd);
  }

  private onTouchMove(event: TouchEvent): void {
    if (!this.isDragging) return;
    event.preventDefault();

    const deltaY = event.touches[0].clientY - this.startY;
    const newTranslateY = this.currentTranslateY + deltaY;
    const minTranslate = this.getTranslateForState('expanded');
    const maxTranslate = this.sheetHeight;
    const clamped = Math.max(minTranslate, Math.min(maxTranslate, newTranslateY));

    this.sheetRef.nativeElement.style.transform = `translateY(${clamped}px)`;
  }

  private onTouchEnd(event: TouchEvent): void {
    if (!this.isDragging) return;
    this.isDragging = false;

    document.removeEventListener('touchmove', this.boundOnTouchMove);
    document.removeEventListener('touchend', this.boundOnTouchEnd);

    const sheet = this.sheetRef.nativeElement;
    sheet.style.transition = '';

    const endY = event.changedTouches[0].clientY;
    const dragDistance = endY - this.startY;

    if (dragDistance > 100 && this.sheetState === 'peeked') {
      this.close();
    } else if (dragDistance > 100 && this.sheetState === 'expanded') {
      this.peek();
    } else if (dragDistance < -80) {
      this.expand();
    } else {
      // Snap back
      this.updateSheetPosition(true);
    }
  }

  // Navigation

  onSelectLocation(id: string): void {
    this.acceptance.selectLocation(id);
    this.view = 'detail';
    this.expand();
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

  // Helpers

  private getTranslateForState(state: SheetState): number {
    const vh = window.innerHeight;
    switch (state) {
      case 'expanded':
        return vh * (1 - this.EXPANDED_PERCENT / 100);
      case 'peeked':
        return vh * (1 - this.PEEK_PERCENT / 100);
      case 'collapsed':
        return vh;
    }
  }

  private updateSheetPosition(animate: boolean): void {
    const sheet = this.sheetRef?.nativeElement;
    if (!sheet) return;

    if (!animate) {
      sheet.style.transition = 'none';
    } else {
      sheet.style.transition = '';
    }

    const translateY = this.getTranslateForState(this.sheetState);
    sheet.style.transform = `translateY(${translateY}px)`;

    if (!animate) {
      requestAnimationFrame(() => {
        sheet.style.transition = '';
      });
    }
  }
}