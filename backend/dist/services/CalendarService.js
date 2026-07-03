"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createCalendarEvent = createCalendarEvent;
exports.updateCalendarEvent = updateCalendarEvent;
exports.deleteCalendarEvent = deleteCalendarEvent;
const googleapis_1 = require("googleapis");
const env_1 = __importDefault(require("../config/env"));
const SCOPES = ['https://www.googleapis.com/auth/calendar'];
let authClient = null;
function getAuthClient() {
    if (!authClient) {
        authClient = new googleapis_1.google.auth.OAuth2(env_1.default.GOOGLE_CLIENT_ID, env_1.default.GOOGLE_CLIENT_SECRET, env_1.default.GOOGLE_REDIRECT_URI);
        authClient.setCredentials({ refresh_token: env_1.default.GOOGLE_REFRESH_TOKEN });
    }
    return authClient;
}
function isCalendarConfigured() {
    return !!env_1.default.GOOGLE_CLIENT_ID && !!env_1.default.GOOGLE_CLIENT_SECRET && !!env_1.default.GOOGLE_REFRESH_TOKEN;
}
async function createCalendarEvent(params) {
    if (!isCalendarConfigured()) {
        console.warn('Google Calendar not configured. Skipping event creation.');
        return { success: false, error: 'Google Calendar not configured' };
    }
    try {
        const auth = getAuthClient();
        const calendar = googleapis_1.google.calendar({ version: 'v3', auth });
        const startDateTime = new Date(`${params.date}T${params.startTime}:00`);
        const endDateTime = new Date(`${params.date}T${params.endTime}:00`);
        const event = {
            summary: params.summary,
            description: params.description,
            start: {
                dateTime: startDateTime.toISOString(),
                timeZone: 'UTC',
            },
            end: {
                dateTime: endDateTime.toISOString(),
                timeZone: 'UTC',
            },
            attendees: params.attendeeEmails.map((email) => ({ email })),
            reminders: {
                useDefault: false,
                overrides: [
                    { method: 'email', minutes: 24 * 60 },
                    { method: 'popup', minutes: 30 },
                ],
            },
        };
        const response = await calendar.events.insert({
            calendarId: 'primary',
            requestBody: event,
            sendUpdates: 'all',
        });
        return { success: true, eventId: response.data.id || undefined };
    }
    catch (error) {
        console.error('Google Calendar event creation error:', error.message);
        return { success: false, error: error.message };
    }
}
async function updateCalendarEvent(eventId, params) {
    if (!isCalendarConfigured())
        return { success: false, error: 'Not configured' };
    try {
        const auth = getAuthClient();
        const calendar = googleapis_1.google.calendar({ version: 'v3', auth });
        const patchBody = {};
        if (params.summary)
            patchBody.summary = params.summary;
        if (params.description)
            patchBody.description = params.description;
        if (params.startTime && params.date) {
            patchBody.start = {
                dateTime: new Date(`${params.date}T${params.startTime}:00`).toISOString(),
                timeZone: 'UTC',
            };
        }
        if (params.endTime && params.date) {
            patchBody.end = {
                dateTime: new Date(`${params.date}T${params.endTime}:00`).toISOString(),
                timeZone: 'UTC',
            };
        }
        if (params.attendeeEmails) {
            patchBody.attendees = params.attendeeEmails.map((email) => ({ email }));
        }
        await calendar.events.patch({
            calendarId: 'primary',
            eventId,
            requestBody: patchBody,
            sendUpdates: 'all',
        });
        return { success: true };
    }
    catch (error) {
        console.error('Google Calendar event update error:', error.message);
        return { success: false, error: error.message };
    }
}
async function deleteCalendarEvent(eventId) {
    if (!isCalendarConfigured())
        return { success: false, error: 'Not configured' };
    try {
        const auth = getAuthClient();
        const calendar = googleapis_1.google.calendar({ version: 'v3', auth });
        await calendar.events.delete({
            calendarId: 'primary',
            eventId,
            sendUpdates: 'all',
        });
        return { success: true };
    }
    catch (error) {
        console.error('Google Calendar event deletion error:', error.message);
        return { success: false, error: error.message };
    }
}
//# sourceMappingURL=CalendarService.js.map