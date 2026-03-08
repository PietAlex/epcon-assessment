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
import { LocationAssignment } from '../../models/location.model';

type SheetState = 'peeked' | 'expanded' | 'collapsed';

@Component({
  selector: 'app-bottom-sheet',
  standalone: true,
  imports: [CommonModule, LocationCardComponent, LocationDetailComponent],
  templateUrl: './bottom-sheet.component.html',
  styleUrl: './bottom-sheet.component.scss',
})
export class BottomSheetComponent implements AfterViewInit, OnDestroy {
  private acceptance = inject(AcceptanceService);

  @ViewChild('sheet') sheetRef!: ElementRef<HTMLDivElement>;
  @ViewChild('handle') handleRef!: ElementRef<HTMLDivElement>;

  // Service bindings
  region = this.acceptance.region;
  description = this.acceptance.description;
  locations = this.acceptance.locations;
  selectedLocation = this.acceptance.selectedLocation;
  acceptedCount = this.acceptance.acceptedCount;
  totalCount = this.acceptance.totalCount;
  canSubmit = this.acceptance.canSubmit;

  // Sheet state
  sheetState: SheetState = 'peeked';
  showDeclineAllConfirm = false;

  // Drag tracking
  private isDragging = false;
  private startY = 0;
  private currentTranslateY = 0;
  private sheetHeight = 0;

  // Snap positions as percentage of viewport height from the bottom
  // Peeked: sheet peeks 35% up from bottom
  // Expanded: sheet covers 92% of viewport
  private readonly PEEK_PERCENT = 35;
  private readonly EXPANDED_PERCENT = 92;

  // Bound event handlers (needed for proper removal)
  private boundOnTouchMove = this.onTouchMove.bind(this);
  private boundOnTouchEnd = this.onTouchEnd.bind(this);

  ngAfterViewInit(): void {
    this.updateSheetPosition(false);
  }

  ngOnDestroy(): void {
    document.removeEventListener('touchmove', this.boundOnTouchMove);
    document.removeEventListener('touchend', this.boundOnTouchEnd);
  }

  // --- Sheet controls ---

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

  // --- Touch drag handling ---

  onTouchStart(event: TouchEvent): void {
    this.isDragging = true;
    this.startY = event.touches[0].clientY;
    this.sheetHeight = window.innerHeight;

    const sheet = this.sheetRef.nativeElement;
    // Get current translateY from the computed transform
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

    // Clamp: don't let sheet go higher than expanded position
    const minTranslate = this.getTranslateForState('expanded');
    const maxTranslate = this.sheetHeight; // fully off screen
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

    // Determine which snap point to go to based on current position
    const transform = getComputedStyle(sheet).transform;
    let currentY = this.sheetHeight;
    if (transform && transform !== 'none') {
      const matrix = new DOMMatrixReadOnly(transform);
      currentY = matrix.m42;
    }

    const peekY = this.getTranslateForState('peeked');
    const expandedY = this.getTranslateForState('expanded');
    const midPoint = (peekY + expandedY) / 2;

    // Also detect velocity for quick flicks
    const endY = event.changedTouches[0].clientY;
    const dragDistance = endY - this.startY;

    if (dragDistance > 100 && this.sheetState === 'peeked') {
      // Flicked down from peeked — collapse
      this.close();
    } else if (dragDistance > 100 && this.sheetState === 'expanded') {
      // Flicked down from expanded — go to peeked
      this.peek();
    } else if (dragDistance < -80) {
      // Flicked up — expand
      this.expand();
    } else if (currentY < midPoint) {
      this.expand();
    } else if (currentY < this.sheetHeight - 50) {
      this.peek();
    } else {
      this.close();
    }
  }

  // --- Location actions (same as panel) ---

  onSelectLocation(id: string): void {
    const currentId = this.selectedLocation()?.id;
    this.acceptance.selectLocation(currentId === id ? null : id);

    // Auto-expand when selecting a location
    if (this.sheetState === 'peeked') {
      this.expand();
    }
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

  onScreeningsChanged(event: { id: string; value: number }): void {
    this.acceptance.updateLocationScreenings(event.id, event.value);
  }

  onDeadlineChanged(event: { id: string; value: string }): void {
    this.acceptance.updateLocationDeadline(event.id, event.value);
  }

  onSubmit(): void {
    this.acceptance.submitChoices();
  }

  trackByLocationId(index: number, location: LocationAssignment): string {
    return location.id;
  }

  // --- Helpers ---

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

    // Re-enable transitions after a frame if we disabled them
    if (!animate) {
      requestAnimationFrame(() => {
        sheet.style.transition = '';
      });
    }
  }
}