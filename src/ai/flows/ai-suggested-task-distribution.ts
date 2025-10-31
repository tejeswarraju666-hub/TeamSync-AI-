'use server';
/**
 * @fileOverview AI-powered task assignment flow.
 *
 * - suggestTaskDistribution - A function that suggests task distribution based on team member skills and project needs.
 * - SuggestedTaskDistributionInput - The input type for the suggestTaskDistribution function.
 * - SuggestedTaskDistributionOutput - The return type for the suggestTaskDistribution function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestedTaskDistributionInputSchema = z.object({
  projectContext: z
    .string()
    .describe(
      'A natural language description of the project, including team members (with skills and availability) and tasks (with descriptions, required skills, and priority).'
    ),
    images: z.array(z.string()).optional().describe("A list of image data URIs to provide visual context."),
    links: z.array(z.string()).optional().describe("A list of URLs for additional context."),
});
export type SuggestedTaskDistributionInput = z.infer<
  typeof SuggestedTaskDistributionInputSchema
>;

const SuggestedTaskDistributionOutputSchema = z.object({
  summary: z.string().describe("A brief, professional summary of the task distribution plan. This should be a natural language paragraph."),
  assignments: z.array(
    z.object({
      taskName: z.string().describe('The name of the task.'),
      teamMemberName: z.string().describe('The name of the assigned team member.'),
      reason: z
        .string()
        .describe('The reason for assigning the task to the team member.'),
    })
  ).describe("The list of task assignments.")
});

export type SuggestedTaskDistributionOutput = z.infer<
  typeof SuggestedTaskDistributionOutputSchema
>;

export async function suggestTaskDistribution(
  input: SuggestedTaskDistributionInput
): Promise<SuggestedTaskDistributionOutput> {
  return suggestTaskDistributionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestTaskDistributionPrompt',
  input: {schema: SuggestedTaskDistributionInputSchema},
  output: {schema: SuggestedTaskDistributionOutputSchema},
  prompt: `You are an expert AI project manager, acting as a helpful and insightful agent. Your task is to analyze the provided project context and distribute tasks to team members based on their skills, availability, and the project needs.

The user has provided the following context. Use all of it to inform your recommendation.

Project Description:
{{{projectContext}}}

{{#if links}}
Reference Links:
{{#each links}}
- {{{this}}}
{{/each}}
{{/if}}

{{#if images}}
Reference Images:
{{#each images}}
{{media url=this}}
{{/each}}
{{/if}}

Carefully analyze the team members' skills, their availability (e.g., full-time, part-time, hours per week), and the requirements and priority of each task based on ALL the provided information.

Start by providing a professional, natural language summary of your distribution plan. Then, suggest a task distribution plan as a list of assignments. For each task, assign it to the most suitable team member and provide a concise, clear reason for the assignment. Your reasoning should directly reference the team member's skills, availability, and how they align with the task's requirements.

Output the result in the required JSON format.
`,
});

const suggestTaskDistributionFlow = ai.defineFlow(
  {
    name: 'suggestTaskDistributionFlow',
    inputSchema: SuggestedTaskDistributionInputSchema,
    outputSchema: SuggestedTaskDistributionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
