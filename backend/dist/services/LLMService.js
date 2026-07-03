"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generatePreVisitSummary = generatePreVisitSummary;
exports.generatePostVisitSummary = generatePostVisitSummary;
const openai_1 = __importDefault(require("openai"));
const env_1 = __importDefault(require("../config/env"));
const llmPrompts_1 = require("../prompts/llmPrompts");
let openai = null;
function getClient() {
    if (!openai) {
        openai = new openai_1.default({ apiKey: env_1.default.OPENAI_API_KEY });
    }
    return openai;
}
function isLLMConfigured() {
    return !!env_1.default.OPENAI_API_KEY;
}
async function generatePreVisitSummary(symptoms) {
    if (!isLLMConfigured()) {
        return {
            success: false,
            error: 'LLM service not configured (missing API key)',
        };
    }
    try {
        const client = getClient();
        const prompt = llmPrompts_1.preVisitPrompt.replace('<symptoms>', symptoms);
        const response = await client.chat.completions.create({
            model: env_1.default.LLM_MODEL,
            messages: [
                { role: 'system', content: 'You are a medical triage assistant. Analyse symptoms and return structured JSON only.' },
                { role: 'user', content: prompt },
            ],
            temperature: 0.3,
            response_format: { type: 'json_object' },
        });
        const content = response.choices[0]?.message?.content || '{}';
        const parsed = JSON.parse(content);
        return {
            success: true,
            data: {
                urgencyLevel: parsed.urgencyLevel || 'Low',
                chiefComplaint: parsed.chiefComplaint || '',
                suggestedQuestions: parsed.suggestedQuestions || [],
                rawResponse: content,
            },
        };
    }
    catch (error) {
        console.error('LLM pre-visit summary error:', error.message);
        return {
            success: false,
            error: `Failed to generate pre-visit summary: ${error.message}`,
        };
    }
}
async function generatePostVisitSummary(notes) {
    if (!isLLMConfigured()) {
        return {
            success: false,
            error: 'LLM service not configured (missing API key)',
        };
    }
    try {
        const client = getClient();
        const prompt = llmPrompts_1.postVisitPrompt.replace('<notes>', notes);
        const response = await client.chat.completions.create({
            model: env_1.default.LLM_MODEL,
            messages: [
                { role: 'system', content: 'You are a medical scribe. Convert clinical notes into patient-friendly summaries as JSON only.' },
                { role: 'user', content: prompt },
            ],
            temperature: 0.3,
            response_format: { type: 'json_object' },
        });
        const content = response.choices[0]?.message?.content || '{}';
        const parsed = JSON.parse(content);
        return {
            success: true,
            data: {
                diagnosis: parsed.diagnosis || '',
                medicationSchedule: parsed.medicationSchedule || '',
                followUpSteps: parsed.followUpSteps || '',
                rawResponse: content,
            },
        };
    }
    catch (error) {
        console.error('LLM post-visit summary error:', error.message);
        return {
            success: false,
            error: `Failed to generate post-visit summary: ${error.message}`,
        };
    }
}
//# sourceMappingURL=LLMService.js.map