import { Injectable, signal, computed } from '@angular/core';
import { WorkPackage, LocationAssignment } from '../models/location.model';

const MOCK_DATA: WorkPackage = {
    id: 'wp-001',
    region: 'Bicol Region',
    description:
        'The Bicol Region (Region V) is a major administrative area in the Philippines, ' +
        'comprising six provinces (Albay, Camarines Norte, Camarines Sur, Catanduanes, ' +
        'Masbate, and Sorsogon) with Legazpi City as its regional center. It is known for ' +
        'its agricultural economy, focusing on coconut, abaca, and rice, along with a high ' +
        'incidence of tuberculosis (TB).',
    locations: [
        {
            id: 'loc-001',
            name: 'Zamboanga Peninsula',
            status: 'accepted',
            screenings: 2000,
            deadline: '2026-04-21',
            acceptedBy: 'Carlo Mendoza',
            acceptedDate: '2026-04-21',
        },
        {
            id: 'loc-002',
            name: 'Davao Region',
            status: 'open',
            screenings: 2000,
            deadline: '2026-05-31',
        },
        {
            id: 'loc-003',
            name: 'Northern Mindanao',
            status: 'accepted',
            screenings: 2000,
            deadline: '2026-04-21',
            acceptedBy: 'Antonio Castillo',
            acceptedDate: '2026-04-21',
            modifiedScreenings: 1000,
            modifiedDeadline: '2026-05-30',
        },
        {
            id: 'loc-004',
            name: 'Central Visayas',
            status: 'open',
            screenings: 2000,
            deadline: '2026-04-21',
        },
        {
            id: 'loc-005',
            name: 'Western Visayas',
            status: 'open',
            screenings: 2000,
            deadline: '2026-05-15',
        },
    ],
};

@Injectable({ providedIn: 'root' })
export class AcceptanceService {
    // --- State ---
    private workPackage = signal<WorkPackage>(structuredClone(MOCK_DATA));
    private selectedLocationId = signal<string | null>(null);

    // --- Public reads ---
    readonly region = computed(() => this.workPackage().region);
    readonly description = computed(() => this.workPackage().description);
    readonly locations = computed(() => this.workPackage().locations);

    readonly selectedLocation = computed(() => {
        const id = this.selectedLocationId();
        if (!id) return null;
        return this.locations().find((loc) => loc.id === id) ?? null;
    });

    readonly acceptedCount = computed(
        () => this.locations().filter((loc) => loc.status === 'accepted').length
    );

    readonly totalCount = computed(() => this.locations().length);

    readonly canSubmit = computed(() =>
        this.locations().some(
            (loc) => loc.userAction === 'accept' || loc.userAction === 'decline'
        )
    );

    // --- Actions ---
    selectLocation(id: string | null): void {
        this.selectedLocationId.set(id);
    }

    acceptLocation(id: string): void {
        this.updateLocation(id, (loc) => {
            loc.userAction = 'accept';
        });
    }

    declineLocation(id: string): void {
        this.updateLocation(id, (loc) => {
            loc.userAction = 'decline';
            // Clear any user edits when declining
            loc.userScreenings = undefined;
            loc.userDeadline = undefined;
        });
    }

    declineAll(): void {
        const current = structuredClone(this.workPackage());
        current.locations.forEach((loc) => {
            if (loc.status === 'open') {
                loc.userAction = 'decline';
                loc.userScreenings = undefined;
                loc.userDeadline = undefined;
            }
        });
        this.workPackage.set(current);
    }

    updateLocationScreenings(id: string, value: number): void {
        this.updateLocation(id, (loc) => {
            loc.userScreenings = value;
        });
    }

    updateLocationDeadline(id: string, value: string): void {
        this.updateLocation(id, (loc) => {
            loc.userDeadline = value;
        });
    }

    submitChoices(): void {
        // In a real app, this would POST to an API
        console.log('Submitting choices:', this.locations());
        alert('Choices submitted successfully!');
    }

    // --- Private helpers ---
    private updateLocation(
        id: string,
        updater: (loc: LocationAssignment) => void
    ): void {
        const current = structuredClone(this.workPackage());
        const location = current.locations.find((loc) => loc.id === id);
        if (location) {
            updater(location);
            this.workPackage.set(current);
        }
    }
}