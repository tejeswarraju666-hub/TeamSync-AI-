'use client';

import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { ContributionChart } from '@/components/dashboard/contribution-chart';
import { WorkloadDistributionChart } from '@/components/dashboard/workload-distribution-chart';
import type { Contribution, Task } from '@/lib/types';
import { collection, query } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';
import { useMemo } from 'react';

export default function AnalyticsPage() {
  const { firestore } = useFirebase();

  const contributionsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'contributions'));
  }, [firestore]);

  const tasksQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'tasks'));
  }, [firestore]);

  const { data: contributions, isLoading: isLoadingContributions } = useCollection<Contribution>(contributionsQuery);
  const { data: tasks, isLoading: isLoadingTasks } = useCollection<Task>(tasksQuery);
  
  const usersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'users'));
  }, [firestore]);

  const { data: users, isLoading: isLoadingUsers } = useCollection(usersQuery);
  
  const workloadData = useMemo(() => {
    if (!tasks || !users) return [];
    
    const userTaskCounts = users.map(user => {
      const userTasks = tasks.filter(task => task.assigneeId === user.id && task.status !== 'Done');
      return {
        name: user.username,
        tasks: userTasks.length,
        fill: `hsl(var(--chart-${(users.findIndex(u => u.id === user.id) % 5) + 1}))`
      }
    });

    return userTaskCounts;
  }, [tasks, users]);


  const isLoading = isLoadingContributions || isLoadingTasks || isLoadingUsers;

  if (isLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline tracking-tight">Analytics Dashboard</h1>
        <p className="text-muted-foreground">
          Insights into your team's performance and workload.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ContributionChart data={contributions || []} />
        <WorkloadDistributionChart data={workloadData} />
      </div>
    </div>
  );
}
