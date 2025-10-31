'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { getTaskSuggestions } from '@/app/dashboard/tasks/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Loader2, AlertCircle, Wand2 } from 'lucide-react';

const teamExample = `[
  { "name": "Alice", "skills": ["React", "AI", "Node.js"], "availability": "Full-time" },
  { "name": "Bob", "skills": ["UI/UX", "CSS", "Design Systems"], "availability": "Part-time" },
  { "name": "Charlie", "skills": ["Database", "Go", "CI/CD"], "availability": "20 hours/week" }
]`;

const taskExample = `[
  { "name": "Develop AI Chatbot", "description": "Create a new chatbot using the Genkit framework.", "requiredSkills": ["AI", "React"], "priority": "High" },
  { "name": "Design Landing Page", "description": "Create mockups for the new landing page.", "requiredSkills": ["UI/UX", "Figma"], "priority": "Medium" },
  { "name": "Setup Deployment Pipeline", "description": "Configure CI/CD for the new service.", "requiredSkills": ["CI/CD", "Go"], "priority": "High" }
]`;

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full sm:w-auto">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Generating...
        </>
      ) : (
        <>
          <Wand2 className="mr-2 h-4 w-4" />
          Generate Suggestions
        </>
      )}
    </Button>
  );
}

export function TaskDistributionForm() {
  const [state, formAction] = useActionState(getTaskSuggestions, {});

  return (
    <>
      <form action={formAction} className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>Project & Team Details</CardTitle>
            <CardDescription>Provide the context for the task distribution.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="projectDescription">Project Description</Label>
              <Input id="projectDescription" name="projectDescription" placeholder="e.g., Building a new AI-powered project management tool." />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="teamMembers">Team Members (JSON)</Label>
                <Textarea id="teamMembers" name="teamMembers" placeholder={teamExample} rows={10} className="font-code text-xs" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="tasks">Tasks (JSON)</Label>
                <Textarea id="tasks" name="tasks" placeholder={taskExample} rows={10} className="font-code text-xs" />
              </div>
            </div>
          </CardContent>
        </Card>
        <div className="flex justify-end">
          <SubmitButton />
        </div>
      </form>

      {state.error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      {state.result && (
        <Card>
          <CardHeader>
            <CardTitle>AI-Suggested Task Assignments</CardTitle>
            <CardDescription>Here is the optimal distribution of tasks based on your input.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Task</TableHead>
                  <TableHead>Assigned To</TableHead>
                  <TableHead>Reason</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {state.result.map((suggestion) => (
                  <TableRow key={suggestion.taskName}>
                    <TableCell className="font-medium">{suggestion.taskName}</TableCell>
                    <TableCell>{suggestion.teamMemberName}</TableCell>
                    <TableCell>{suggestion.reason}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </>
  );
}
