"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.postVisitPrompt = exports.preVisitPrompt = void 0;
exports.preVisitPrompt = `Analyse these symptoms and return a JSON object with:
- urgencyLevel: "Low", "Medium", or "High"
- chiefComplaint: brief summary of the main issue
- suggestedQuestions: array of 3 questions the patient should ask the doctor

Symptoms: <symptoms>

Return ONLY valid JSON with these three keys. Example:
{
  "urgencyLevel": "Medium",
  "chiefComplaint": "Persistent headache with visual disturbances",
  "suggestedQuestions": [
    "Could this be related to eye strain or screen time?",
    "What diagnostic tests would you recommend?",
    "Are there any lifestyle changes that could help?"
  ]
}`;
exports.postVisitPrompt = `Convert these clinical notes into a patient-friendly summary. Return a JSON object with:
- diagnosis: simple explanation of the diagnosis
- medicationSchedule: clear medication instructions
- followUpSteps: what the patient should do next

Clinical Notes: <notes>

Return ONLY valid JSON. Example:
{
  "diagnosis": "Acute sinusitis - inflammation of the sinus cavities causing congestion and pressure",
  "medicationSchedule": "Take Amoxicillin 500mg three times daily with meals for 7 days. Take Ibuprofen 400mg every 6 hours as needed for pain.",
  "followUpSteps": "Use saline nasal rinse twice daily. Apply warm compresses to face. Return if symptoms worsen or persist beyond 7 days."
}`;
//# sourceMappingURL=llmPrompts.js.map