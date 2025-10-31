'use server';

/**
 * @fileOverview This file defines a Genkit flow for sentiment analysis of team communications.
 *
 * The flow analyzes input text and determines the overall sentiment (positive, negative, or neutral).
 * It is designed to be used for monitoring team communications and identifying potential negative trends.
 *
 * @exports analyzeSentiment - The main function to analyze sentiment of a given text.
 * @exports SentimentAnalysisInput - The input type for the analyzeSentiment function.
 * @exports SentimentAnalysisOutput - The output type for the analyzeSentiment function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SentimentAnalysisInputSchema = z.object({
  text: z.string().describe('The text to analyze for sentiment.'),
});
export type SentimentAnalysisInput = z.infer<typeof SentimentAnalysisInputSchema>;

const SentimentAnalysisOutputSchema = z.object({
  sentiment: z
    .enum(['positive', 'negative', 'neutral'])
    .describe('The sentiment of the text.'),
  score: z.number().describe('The sentiment score, ranging from -1 to 1.'),
  reason: z.string().describe('Explanation for the sentiment detected.'),
});
export type SentimentAnalysisOutput = z.infer<typeof SentimentAnalysisOutputSchema>;

export async function analyzeSentiment(input: SentimentAnalysisInput): Promise<SentimentAnalysisOutput> {
  return sentimentAnalysisFlow(input);
}

const sentimentAnalysisPrompt = ai.definePrompt({
  name: 'sentimentAnalysisPrompt',
  input: {schema: SentimentAnalysisInputSchema},
  output: {schema: SentimentAnalysisOutputSchema},
  prompt: `You are an expert in team dynamics and communication, specializing in sentiment analysis within a professional context. Your task is to analyze the sentiment of the provided text.

Analyze the following text:
"{{text}}"

Based on your analysis, perform the following:
1.  **Determine the Sentiment:** Classify the sentiment as 'positive', 'negative', or 'neutral'.
2.  **Assign a Score:** Provide a sentiment score from -1.0 (very negative) to 1.0 (very positive).
3.  **Provide Reasoning:** Write a brief, professional analysis explaining your conclusion. This reasoning should be insightful and helpful for a team lead or manager trying to understand team morale.

Your output must be in the specified JSON format.
`,
});

const sentimentAnalysisFlow = ai.defineFlow(
  {
    name: 'sentimentAnalysisFlow',
    inputSchema: SentimentAnalysisInputSchema,
    outputSchema: SentimentAnalysisOutputSchema,
  },
  async input => {
    const {output} = await sentimentAnalysisPrompt(input);
    return output!;
  }
);
