export type LocationStatus = 'open' | 'accepted' | 'declined';

export interface LocationAssignment {
    id: string;
    name: string;
    description?: string;
    status: LocationStatus;

    // Planning data
    screenings: number;
    deadline: string; // ISO date string, e.g. '2026-04-21'

    // When accepted by someone else, these reflect their values
    acceptedBy?: string;
    acceptedDate?: string;

    // When the accepting user modifies the original values
    modifiedScreenings?: number;
    modifiedDeadline?: string;

    // The current user's action during this acceptance flow
    userAction?: 'accept' | 'decline';

    // User's adjusted values (if they change screenings or deadline)
    userScreenings?: number;
    userDeadline?: string;
}

export interface WorkPackage {
    id: string;
    region: string;
    description: string;
    locations: LocationAssignment[];
}