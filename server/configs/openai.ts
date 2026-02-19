import OpenAI from 'openai';

const openai = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.AI_API_KEY,
});

export const OPENROUTER_MODEL = process.env.OPENROUTER_MODEL || 'kwaipilot/kat-coder-pro';

const toNumber = (value: string | undefined, fallback: number) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

export const AI_MAX_TOKENS_ENHANCE = toNumber(process.env.AI_MAX_TOKENS_ENHANCE, 700);
export const AI_MAX_TOKENS_CODE = toNumber(process.env.AI_MAX_TOKENS_CODE, 8000);

export default openai
