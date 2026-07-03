export declare function generatePreVisitSummary(symptoms: string): Promise<{
    success: boolean;
    data?: {
        urgencyLevel: string;
        chiefComplaint: string;
        suggestedQuestions: string[];
        rawResponse: string;
    };
    error?: string;
}>;
export declare function generatePostVisitSummary(notes: string): Promise<{
    success: boolean;
    data?: {
        diagnosis: string;
        medicationSchedule: string;
        followUpSteps: string;
        rawResponse: string;
    };
    error?: string;
}>;
//# sourceMappingURL=LLMService.d.ts.map