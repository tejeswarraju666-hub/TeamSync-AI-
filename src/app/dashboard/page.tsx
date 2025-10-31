import { ContributionChart } from '@/components/dashboard/contribution-chart';
import { RecentPrsCard } from '@/components/dashboard/recent-prs-card';
import { StatCard } from '@/components/dashboard/stat-card';
import { contributionData, projectStats, recentPullRequests } from '@/lib/data';

export default function DashboardPage() {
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
          <StatCard key={stat.label} label={stat.label} value={stat.value} />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ContributionChart data={contributionData} />
        <RecentPrsCard pullRequests={recentPullRequests} />
      </div>
    </div>
  );
}
