import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Stat } from '@/lib/types';

export function StatCard({ label, value }: Stat) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
      </CardContent>
    </Card>
  );
}
