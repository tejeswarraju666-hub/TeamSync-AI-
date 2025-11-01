'use client';

import { useCollection, useFirebase, useMemoFirebase, useUser } from '@/firebase';
import { ContributionChart } from '@/components/dashboard/contribution-chart';
import { RecentPrsCard } from '@/components/dashboard/recent-prs-card';
import { StatCard } from '@/components/dashboard/stat-card';
import type { Contribution, PullRequest, Stat } from '@/lib/types';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { useEffect, useMemo } from 'react';
import { Loader2 } from 'lucide-react';
import { seedDatabase } from '@/lib/seed-data';

export default function DashboardPage() {
  const { firestore } = useFirebase();

  // Seed database on initial load
  useEffect(() => {
    if (firestore) {
      seedDatabase(firestore);
    }
  }, [firestore]);


  const contributionsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'contributions'));
  }, [firestore]);

  const prsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'pullRequests'), orderBy('createdAt', 'desc'), limit(5));
  }, [firestore]);

  const { data: contributions, isLoading: isLoadingContributions } = useCollection<Contribution>(contributionsQuery);
  const { data: pullRequests, isLoading: isLoadingPrs } = useCollection<PullRequest>(prsQuery);

  const projectStats: Stat[] = useMemo(() => {
    if (!contributions) {
      return [
        { label: 'Total Commits', value: 0 },
        { label: 'Lines of Code', value: 0 },
        { label: 'Open PRs', value: 0 },
        { label: 'Active Tasks', value: 'N/A' },
      ];
    }
    const totalCommits = contributions.reduce((acc, curr) => acc + curr.commits, 0);
    const totalLines = contributions.reduce((acc, curr) => acc + curr.linesOfCode, 0);
    const openPrs = pullRequests?.filter(pr => pr.status === 'Open').length || 0;

    return [
      { label: 'Total Commits', value: totalCommits.toLocaleString() },
      { label: 'Lines of Code', value: totalLines.toLocaleString() },
      { label: 'Open PRs', value: openPrs },
      { label: 'Active Tasks', value: '12' }, // This remains static for now
    ];
  }, [contributions, pullRequests]);

  const isLoading = isLoadingContributions || isLoadingPrs;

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
        <h1 className="text-3xl font-bold font-headline tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          An overview of your team's contributions and project status.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {projectStats.map((stat) => (
          <StatCard key={stat.label} label={stat.label} value={stat.value.toString()} />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ContributionChart data={contributions || []} />
        <RecentPrsCard pullRequests={pullRequests || []} />
      </div>
    </div>
  );
}
