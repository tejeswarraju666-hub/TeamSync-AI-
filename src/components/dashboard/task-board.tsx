'use client';
import { useState } from 'react';
import { PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCollection, useFirebase, useUser, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { TaskCard } from './task-card';
import type { Task } from '@/lib/types';
import { Textarea } from '../ui/textarea';

const taskStatuses: Task['status'][] = ['Todo', 'In Progress', 'Done'];

export function TaskBoard() {
  const { firestore } = useFirebase();
  const { user } = useUser();
  const [open, setOpen] = useState(false);
  const [newTask, setNewTask] = useState({ name: '', description: '', priority: 'Medium' });

  const tasksQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(collection(firestore, 'tasks'), orderBy('dueDate', 'asc'));
  }, [firestore, user]);

  const { data: tasks, isLoading } = useCollection<Task>(tasksQuery);

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore || !user || !newTask.name) return;

    addDocumentNonBlocking(collection(firestore, 'tasks'), {
      ...newTask,
      status: 'Todo',
      assigneeId: user.uid, // Assign to current user by default
      dueDate: new Date().toISOString(),
    });

    setNewTask({ name: '', description: '', priority: 'Medium' });
    setOpen(false);
  };

  return (
    <div className="space-y-4">
       <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Create Task
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Create New Task</DialogTitle>
            <DialogDescription>
              Fill in the details below to create a new task.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateTask}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                  Task Name
                </Label>
                <Input
                  id="name"
                  value={newTask.name}
                  onChange={(e) => setNewTask({ ...newTask, name: e.target.value })}
                  className="col-span-3"
                  required
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="description" className="text-right">
                  Description
                </Label>
                <Textarea
                  id="description"
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  className="col-span-3"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit">Create Task</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {taskStatuses.map((status) => (
          <div key={status} className="bg-muted/50 rounded-lg p-4">
            <h3 className="text-lg font-semibold font-headline mb-4">{status}</h3>
            <div className="space-y-4">
              {isLoading && <p>Loading tasks...</p>}
              {tasks
                ?.filter((task) => task.status === status)
                .map((task) => (
                  <TaskCard key={task.id} task={task} />
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
