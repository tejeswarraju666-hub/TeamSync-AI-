'use client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import type { Task } from '@/lib/types';
import { Badge } from '../ui/badge';

interface TaskCardProps {
  task: Task;
}

export function TaskCard({ task }: TaskCardProps) {
    const getPriorityVariant = (priority: Task['priority']) => {
        switch (priority) {
            case 'High':
                return 'destructive';
            case 'Medium':
                return 'secondary';
            case 'Low':
            default:
                return 'outline';
        }
    }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{task.name}</CardTitle>
        <Badge variant={getPriorityVariant(task.priority)} className="w-fit">{task.priority}</Badge>
      </CardHeader>
      <CardContent>
        <CardDescription>{task.description}</CardDescription>
        <p className="text-xs text-muted-foreground mt-4">
            Due: {new Date(task.dueDate).toLocaleDateString()}
        </p>
      </CardContent>
    </Card>
  );
}
