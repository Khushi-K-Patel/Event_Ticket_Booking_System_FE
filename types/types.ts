export interface EventListItem {
    id: string;
    name: string;
    date: string;
}

export interface RowAvailability {
    name: string;
    availableSeats: number;
    totalSeats: number;
    bookedSeats: number;
}

export interface SectionAvailability {
    name: string;
    rows: RowAvailability[];
}

export interface PurchaseRequest {
    sectionName: string;
    rowName: string;
    quantity: number;
}

export interface PurchaseResponse {
    success: boolean;
    message: string;
    groupDiscount: boolean;
    error?: string;
}

export interface CreateEventRequest {
    name: string;
    date: string;
    sections: {
        name: string;
        rows: {
            name: string;
            totalSeats: number;
        }[];
    }[];
}
