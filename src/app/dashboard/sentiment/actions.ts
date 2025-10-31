'use server';

import { analyzeSentiment } from '@/ai/flows/sentiment-analysis-notifications';

export interface SentimentAnalysisState {
  result?: {
    sentiment: 'positive' | 'negative' | 'neutral';
    score: number;
    reason: string;
  };
  error?: string;
}

export async function getSentimentAnalysis(
  prevState: SentimentAnalysisState,
  formData: FormData
): Promise<SentimentAnalysisState> {
  const text = formData.get('text') as string;

  if (!text || text.trim().length === 0) {
    return { error: 'Please enter some text to analyze.' };
  }

  try {
    const result = await analyzeSentiment({ text });
    return { result };
  } catch (e) {
    console.error(e);
    return { error: 'An unexpected error occurred while analyzing sentiment.' };
  }
}
