'use client';
import { TaskDistributionForm } from "@/components/dashboard/task-distribution-form";
import { Lightbulb } from 'lucide-react';
import { TaskBoard } from "@/components/dashboard/task-board";

export default function TaskDistributionPage() {
  return (
    <div className="space-y-6">
       <div>
        <h1 className="text-3xl font-bold font-headline tracking-tight">Task Board</h1>
        <p className="text-muted-foreground max-w-2xl">
          Organize, track, and manage your team's work in real-time. Create new tasks, assign them, and move them through your workflow.
        </p>
      </div>

      <TaskBoard />

      <div className="space-y-6 pt-12">
        <div>
          <h2 className="text-2xl font-bold font-headline tracking-tight">AI-Powered Task Distribution</h2>
          <p className="text-muted-foreground max-w-2xl">
            Leverage AI to intelligently assign tasks. Provide your team's skills, the tasks to be done,
            and a project overview, and let our AI suggest an optimal workload distribution.
          </p>
        </div>

        <div className="bg-accent/20 border-l-4 border-accent text-accent-foreground p-4 rounded-md flex items-start gap-4">
          <Lightbulb className="h-5 w-5 mt-1 text-accent flex-shrink-0" />
          <p className="text-sm">
            <strong>Pro Tip:</strong> Be descriptive with skills and task requirements for the best results.
            The AI considers keywords, task priority, and team member availability.
          </p>
        </div>

        <TaskDistributionForm />
      </div>
    </div>
  );
}
