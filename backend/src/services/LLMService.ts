import OpenAI from 'openai';
import env from '../config/env';
import { preVisitPrompt, postVisitPrompt } from '../prompts/llmPrompts';

let openai: OpenAI | null = null;

function getClient(): OpenAI {
  if (!openai) {
    openai = new OpenAI({ apiKey: env.OPENAI_API_KEY, timeout: 5000, maxRetries: 0 });
  }
  return openai;
}

function isLLMConfigured(): boolean {
  return !!env.OPENAI_API_KEY && !env.OPENAI_API_KEY.startsWith('sk-your') && env.OPENAI_API_KEY.length > 20;
}

export async function generatePreVisitSummary(symptoms: string): Promise<{
  success: boolean;
  data?: {
    urgencyLevel: string;
    chiefComplaint: string;
    suggestedQuestions: string[];
    rawResponse: string;
  };
  error?: string;
}> {
  if (!isLLMConfigured()) {
    return {
      success: false,
      error: 'LLM service not configured (missing API key)',
    };
  }

  try {
    const client = getClient();
    const prompt = preVisitPrompt.replace('<symptoms>', symptoms);

    const response = await client.chat.completions.create({
      model: env.LLM_MODEL,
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
  } catch (error: any) {
    console.error('LLM pre-visit summary error:', error.message);
    return {
      success: false,
      error: `Failed to generate pre-visit summary: ${error.message}`,
    };
  }
}

export async function generatePostVisitSummary(notes: string): Promise<{
  success: boolean;
  data?: {
    diagnosis: string;
    medicationSchedule: string;
    followUpSteps: string;
    rawResponse: string;
  };
  error?: string;
}> {
  if (!isLLMConfigured()) {
    return {
      success: false,
      error: 'LLM service not configured (missing API key)',
    };
  }

  try {
    const client = getClient();
    const prompt = postVisitPrompt.replace('<notes>', notes);

    const response = await client.chat.completions.create({
      model: env.LLM_MODEL,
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
  } catch (error: any) {
    console.error('LLM post-visit summary error:', error.message);
    return {
      success: false,
      error: `Failed to generate post-visit summary: ${error.message}`,
    };
  }
}
