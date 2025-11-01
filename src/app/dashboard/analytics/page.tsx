'use client';

import { useCollection, useFirebase, useMemoFirebase, useUser } from '@/firebase';
import { ContributionChart } from '@/components/dashboard/contribution-chart';
import { WorkloadDistributionChart } from '@/components/dashboard/workload-distribution-chart';
import type { Contribution, Task, TeamMember } from '@/lib/types';
import { collection, query } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';

export default function AnalyticsPage() {
  const router = useRouter();
  const { firestore } = useFirebase();
  const { user, isUserLoading: isAuthLoading } = useUser();

  const contributionsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(collection(firestore, 'contributions'));
  }, [firestore, user]);

  const tasksQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(collection(firestore, 'tasks'));
  }, [firestore, user]);

  const { data: contributions, isLoading: isLoadingContributions } = useCollection<Contribution>(contributionsQuery);
  const { data: tasks, isLoading: isLoadingTasks } = useCollection<Task>(tasksQuery);
  
  const usersQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(collection(firestore, 'users'));
  }, [firestore, user]);

  const { data: users, isLoading: isLoadingUsers } = useCollection<TeamMember>(usersQuery);
  
  useEffect(() => {
    if (!isAuthLoading && !user) {
        router.replace('/login');
    }
  }, [user, isAuthLoading, router]);

  const workloadData = useMemo(() => {
    if (!tasks || !users) return [];
    
    return users.map((user, index) => {
      const userTasks = tasks.filter(task => task.assigneeId === user.id && task.status !== 'Done');
      return {
        name: user.username,
        tasks: userTasks.length,
        fill: `hsl(var(--chart-${(index % 5) + 1}))`
      }
    });

  }, [tasks, users]);


  const isLoading = isLoadingContributions || isLoadingTasks || isLoadingUsers || isAuthLoading;

  if (isLoading || !user) {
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
