"use server";

import { suggestTaskDistribution, SuggestedTaskDistributionInput } from "@/ai/flows/ai-suggested-task-distribution";

export interface TaskDistributionState {
  result?: {
    taskName: string;
    teamMemberName: string;
    reason: string;
  }[];
  error?: string;
}

export async function getTaskSuggestions(
  prevState: TaskDistributionState,
  formData: FormData
): Promise<TaskDistributionState> {
  const teamMembersStr = formData.get("teamMembers") as string;
  const tasksStr = formData.get("tasks") as string;
  const projectDescription = formData.get("projectDescription") as string;

  if (!teamMembersStr || !tasksStr || !projectDescription) {
    return { error: "All fields are required." };
  }

  try {
    const teamMembers = JSON.parse(teamMembersStr);
    const tasks = JSON.parse(tasksStr);

    const input: SuggestedTaskDistributionInput = {
      teamMembers,
      tasks,
      projectDescription,
    };
    
    const result = await suggestTaskDistribution(input);
    
    if (!result || result.length === 0) {
        return { error: "The AI could not generate suggestions. Please check your input." };
    }

    return { result };
  } catch (e) {
    console.error(e);
    if (e instanceof SyntaxError) {
      return { error: "Invalid JSON format. Please check the team and task data." };
    }
    return { error: "An unexpected error occurred while generating suggestions." };
  }
}
