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
  prompt: `Analyze the sentiment of the following text:

{{text}}

Determine whether the sentiment is positive, negative, or neutral.
Also give a score between -1 and 1, where -1 is very negative and 1 is very positive.

Explain the reason for your sentiment detection.

Your output should be structured like this:
{
  "sentiment": "positive | negative | neutral",
  "score": -1 to 1,
  "reason": "Explanation"
}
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
