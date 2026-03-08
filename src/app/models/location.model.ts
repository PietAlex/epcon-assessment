export type LocationStatus = 'open' | 'accepted' | 'declined';

export interface LocationAssignment {
    id: string;
    name: string;
    description?: string;
    status: LocationStatus;

    // Planning data (original values)
    screenings: number;
    deadline: string;

    // Accepted by someone else
    acceptedBy?: string;
    acceptedDate?: string;

    // Declined by someone else
    declinedBy?: string;
    declinedDate?: string;

    // When the acceptor modified the original values
    modifiedScreenings?: number;
    modifiedDeadline?: string;

    // The current user's action during this flow
    userAction?: 'accept' | 'partial-accept' | 'decline';
    userScreenings?: number;
    userDeadline?: string;
    userComment?: string;

    // Location metadata (shown in detail view)
    metadata?: LocationMetadata;
}

export interface LocationMetadata {
    barangay?: string;
    barangayCode?: string;
    municipality?: string;
    province?: string;
    region?: string;
    island?: string;
}

export interface WorkPackage {
    id: string;
    region: string;
    description: string;
    locations: LocationAssignment[];
}