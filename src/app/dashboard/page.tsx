'use client';

import { useCollection, useFirebase, useMemoFirebase, useUser } from '@/firebase';
import { StatCard } from '@/components/dashboard/stat-card';
import type { Project, PullRequest, TeamMember } from '@/lib/types';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { useEffect, useMemo } from 'react';
import { Activity, FolderKanban, BotMessageSquare, Users, Smile, LineChart, Loader2, GitPullRequest } from 'lucide-react';
import { seedDatabase } from '@/lib/seed-data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import Link from 'next/link';
import { Tooltip, TooltipProvider, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useRouter } from 'next/navigation';

const getStatusVariant = (status: Project['status']) => {
    switch (status) {
        case 'On Track':
            return 'default';
        case 'At Risk':
            return 'secondary';
        case 'Off Track':
            return 'destructive';
        default:
            return 'outline';
    }
};

const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('');
}


export default function DashboardPage() {
  const router = useRouter();
  const { firestore } = useFirebase();
  const { user, isUserLoading: isAuthLoading } = useUser();

  // Seed database on initial load only if authenticated
  useEffect(() => {
    if (firestore && user) {
      seedDatabase(firestore);
    }
  }, [firestore, user]);

  useEffect(() => {
    if (!isAuthLoading && !user) {
        router.replace('/login');
    }
  }, [user, isAuthLoading, router]);


  const projectsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(collection(firestore, 'projects'), orderBy('title', 'desc'));
  }, [firestore, user]);

  const prsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(collection(firestore, 'pullRequests'), orderBy('createdAt', 'desc'), limit(3));
  }, [firestore, user]);
  
  const usersQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(collection(firestore, 'users'));
  }, [firestore, user]);

  const { data: projects, isLoading: isLoadingProjects } = useCollection<Project>(projectsQuery);
  const { data: pullRequests, isLoading: isLoadingPrs } = useCollection<PullRequest>(prsQuery);
  const { data: users, isLoading: isLoadingUsers } = useCollection<TeamMember>(usersQuery);
  
  const isLoading = isLoadingProjects || isLoadingPrs || isLoadingUsers || isAuthLoading;

  if (isLoading || !user) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard 
            title="Active Projects" 
            value={projects?.length || 0} 
            icon={FolderKanban}
            description="since last month"
            trend="+2.1%"
            trendDirection="up"
          />
          <StatCard 
            title="Tasks Due Soon" 
            value="12" 
            icon={GitPullRequest}
            description="in the next 7 days"
            trend="+5"
            trendDirection="up"
          />
          <StatCard 
            title="Team Members" 
            value={users?.length || 0}
            icon={Users}
            description="active on projects"
          />
          <StatCard 
            title="Overall Sentiment" 
            value="Positive" 
            icon={Smile}
            description="team-wide sentiment"
            trend="92%"
            trendDirection="up"
          />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
            <Card>
                <CardHeader>
                    <CardTitle>Project Overview</CardTitle>
                    <CardDescription>An overview of your active projects.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Project</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Team</TableHead>
                                <TableHead className='text-right'>Progress</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {projects?.map((project) => (
                                <TableRow key={project.id}>
                                    <TableCell>
                                        <div className="font-medium">{project.title}</div>
                                        <div className="text-sm text-muted-foreground truncate max-w-xs">{project.description}</div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={getStatusVariant(project.status)}>{project.status}</Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center -space-x-2">
                                            <TooltipProvider>
                                                {project.members.slice(0, 3).map((member, index) => (
                                                    <Tooltip key={index}>
                                                        <TooltipTrigger>
                                                            <Avatar className="h-8 w-8 border-2 border-card">
                                                                
                                                                <AvatarFallback>{member.initials}</AvatarFallback>
                                                            </Avatar>
                                                        </TooltipTrigger>
                                                        <TooltipContent>
                                                            <p>{member.name}</p>
                                                        </TooltipContent>
                                                    </Tooltip>
                                                ))}
                                            </TooltipProvider>
                                            {project.members.length > 3 && (
                                                <Avatar className="h-8 w-8 border-2 border-card">
                                                <AvatarFallback>+{project.members.length - 3}</AvatarFallback>
                                                </Avatar>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <span className='w-12 text-sm font-medium'>{project.progress}%</span>
                                            <Progress value={project.progress} className="h-2 w-24" />
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Recent Activity</CardTitle>
                    <CardDescription>What's been happening across your projects.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {pullRequests?.map(pr => (
                        <div key={pr.id} className="flex items-start gap-3">
                            <Avatar className="h-9 w-9">
                                
                                <AvatarFallback>{getInitials(pr.authorName)}</AvatarFallback>
                            </Avatar>
                            <div className='text-sm'>
                                <p>
                                    <span className="font-medium">{pr.authorName}</span> opened a new pull request.
                                </p>
                                <p className='text-muted-foreground truncate max-w-xs'>"{pr.title}"</p>
                            </div>
                        </div>
                    ))}
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
