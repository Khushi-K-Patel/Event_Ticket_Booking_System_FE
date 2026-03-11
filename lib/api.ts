import { API_BASE_URL } from "@/constant";
import { CreateEventRequest, EventListItem, PurchaseRequest, PurchaseResponse, SectionAvailability } from "@/types/types";


export const api = {
    async getEvents(): Promise<EventListItem[]> {
        const response = await fetch(`${API_BASE_URL}/events`);
        if (!response.ok) {
            throw new Error('Failed to fetch events');
        }
        return response.json();
    },

    async createEvent(data: CreateEventRequest): Promise<EventListItem> {
        const response = await fetch(`${API_BASE_URL}/events`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        });
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to create event');
        }
        return response.json();
    },

    async getEventAvailability(id: string): Promise<SectionAvailability[]> {
        const response = await fetch(`${API_BASE_URL}/events/${id}/availability`);
        if (!response.ok) {
            throw new Error('Failed to fetch event availability');
        }
        return response.json();
    },

    async purchaseTickets(id: string, data: PurchaseRequest): Promise<PurchaseResponse> {
        const response = await fetch(`${API_BASE_URL}/events/${id}/purchase`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        });

        const result = await response.json();
        console.log("RESULT", result);

        if (!response.ok) {
            return {
                success: false,
                message: result.error || 'Failed to purchase tickets',
                groupDiscount: false,
                error: result.error
            };
        }

        return result;
    }
};
