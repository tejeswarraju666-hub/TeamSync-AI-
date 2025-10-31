'use client';

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import type { Contribution } from '@/lib/types';
import { useMemo } from 'react';

interface ContributionChartProps {
  data: Contribution[];
}

export function ContributionChart({ data }: ContributionChartProps) {
  const chartConfig = {
    contributions: {
      label: "Contributions",
      color: "hsl(var(--primary))",
    },
  };
  
  const chartData = useMemo(() => {
    return data.map(item => ({
        ...item,
        contributions: item.commits + item.pullRequests + (item.linesOfCode / 100) // Weight lines of code
    }))
  }, [data]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Team Contributions</CardTitle>
        <CardDescription>Total contributions (tasks, commits, etc.) per team member.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                <XAxis dataKey="name" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis />
                <Tooltip 
                    cursor={false} 
                    content={<ChartTooltipContent 
                        formatter={(value, name) => {
                            if (name === 'contributions') {
                                return [value.toFixed(0), 'Contributions'];
                            }
                            return [value, name];
                        }}
                    />} 
                />
                <Bar dataKey="contributions" fill="var(--color-contributions)" radius={4} />
            </BarChart>
            </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
