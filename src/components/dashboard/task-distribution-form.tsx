'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { getTaskSuggestions } from '@/app/dashboard/tasks/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Loader2, AlertCircle, Wand2 } from 'lucide-react';

const promptExample = `
Project: Build a new AI-powered project management tool.

Team:
- Alice: Expert in React, AI, and Node.js. Full-time availability.
- Bob: Specialist in UI/UX and Design Systems. Part-time.
- Charlie: Knows Databases, Go, and CI/CD. Available 20 hours/week.

Tasks:
- Develop an AI Chatbot using the Genkit framework. This is a high priority and requires AI and React skills.
- Design the new landing page mockups. This is a medium priority task for someone with UI/UX skills.
- Set up the deployment pipeline for the new service. High priority, needs CI/CD and Go expertise.
`;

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
            <CardTitle>Project Details</CardTitle>
            <CardDescription>
              Describe your project, team members (with their skills and availability), and the tasks that need to be done.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="projectContext">Project Context</Label>
              <Textarea
                id="projectContext"
                name="projectContext"
                placeholder={promptExample}
                rows={15}
                className="font-code text-sm"
              />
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
            <CardDescription>
              {state.result.summary}
            </CardDescription>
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
                {state.result.assignments.map((suggestion) => (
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
