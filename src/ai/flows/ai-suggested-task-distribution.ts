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
  teamMembers: z.array(
    z.object({
      name: z.string().describe('The name of the team member.'),
      skills: z.array(z.string()).describe('The skills of the team member.'),
      availability: z
        .string()
        .describe(
          'The availability of the team member, e.g., number of hours per week.'
        ),
    })
  ).describe('The list of team members and their skills and availability.'),
  tasks: z.array(
    z.object({
      name: z.string().describe('The name of the task.'),
      description: z.string().describe('The description of the task.'),
      requiredSkills: z
        .array(z.string())
        .describe('The skills required for the task.'),
      priority: z.string().describe('The priority of the task (high, medium, low).'),
    })
  ).describe('The list of tasks to be assigned.'),
  projectDescription: z.string().describe('A description of the project.'),
});
export type SuggestedTaskDistributionInput = z.infer<
  typeof SuggestedTaskDistributionInputSchema
>;

const SuggestedTaskDistributionOutputSchema = z.array(
  z.object({
    taskName: z.string().describe('The name of the task.'),
    teamMemberName: z.string().describe('The name of the assigned team member.'),
    reason: z
      .string()
      .describe('The reason for assigning the task to the team member.'),
  })
);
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
  prompt: `You are an AI project manager. Your task is to distribute tasks to team members based on their skills, availability, and the project needs.

Project Description: {{{projectDescription}}}

Team Members:
{{#each teamMembers}}
  - Name: {{name}}, Skills: {{skills}}, Availability: {{availability}}
{{/each}}

Tasks:
{{#each tasks}}
  - Name: {{name}}, Description: {{description}}, Required Skills: {{requiredSkills}}, Priority: {{priority}}
{{/each}}

Suggest a task distribution plan. For each task, assign it to the most suitable team member and explain the reason for the assignment. Consider their skills, availability, and the task requirements.

Output in JSON format:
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
