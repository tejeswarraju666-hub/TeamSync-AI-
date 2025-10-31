"use server";

import { suggestTaskDistribution, SuggestedTaskDistributionInput, SuggestedTaskDistributionOutput } from "@/ai/flows/ai-suggested-task-distribution";

export interface TaskDistributionState {
  result?: SuggestedTaskDistributionOutput;
  error?: string;
}

export async function getTaskSuggestions(
  prevState: TaskDistributionState,
  formData: FormData
): Promise<TaskDistributionState> {
  const projectContext = formData.get("projectContext") as string;
  const images = formData.getAll("images") as string[];
  const links = formData.getAll("links") as string[];


  if (!projectContext) {
    return { error: "Please provide the project context." };
  }

  try {
    const input: SuggestedTaskDistributionInput = {
      projectContext,
      images,
      links,
    };
    
    const result = await suggestTaskDistribution(input);
    
    if (!result || !result.assignments || result.assignments.length === 0) {
        return { error: "The AI could not generate suggestions. Please check your input." };
    }

    return { result };
  } catch (e) {
    console.error(e);
    return { error: "An unexpected error occurred while generating suggestions." };
  }
}
