export declare function createCalendarEvent(params: {
    summary: string;
    description: string;
    startTime: string;
    endTime: string;
    date: string;
    attendeeEmails: string[];
}): Promise<{
    success: boolean;
    eventId?: string;
    error?: string;
}>;
export declare function updateCalendarEvent(eventId: string, params: {
    summary?: string;
    description?: string;
    startTime?: string;
    endTime?: string;
    date?: string;
    attendeeEmails?: string[];
}): Promise<{
    success: boolean;
    error?: string;
}>;
export declare function deleteCalendarEvent(eventId: string): Promise<{
    success: boolean;
    error?: string;
}>;
//# sourceMappingURL=CalendarService.d.ts.map