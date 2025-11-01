'use client';
import type { Project } from '@/lib/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface ProjectCardProps {
    project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {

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

    const displayedMembers = project.members.slice(0, 3);
    const hiddenMembersCount = project.members.length > 3 ? project.members.length - 3 : 0;

    return (
        <Card className="flex flex-col">
            <CardHeader>
                <div className="flex justify-between items-start">
                    <CardTitle className="text-xl font-bold font-headline">{project.title}</CardTitle>
                    <Badge variant={getStatusVariant(project.status)}>{project.status}</Badge>
                </div>
                <p className="text-sm text-muted-foreground pt-1">{project.description}</p>
            </CardHeader>
            <CardContent className="flex-grow space-y-4">
                <div>
                    <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium text-muted-foreground">Progress</span>
                        <span className="text-sm font-semibold">{project.progress}%</span>
                    </div>
                    <Progress value={project.progress} className="h-2" />
                </div>
            </CardContent>
            <CardFooter className="flex justify-between items-end">
                <div className="flex items-center -space-x-2">
                    <TooltipProvider>
                        {displayedMembers.map((member, index) => (
                             <Tooltip key={index}>
                                <TooltipTrigger>
                                    <Avatar className="h-8 w-8 border-2 border-card">
                                        <AvatarImage src={member.avatarUrl} alt={member.name} data-ai-hint="person face" />
                                        <AvatarFallback>{member.initials}</AvatarFallback>
                                    </Avatar>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p>{member.name}</p>
                                </TooltipContent>
                            </Tooltip>
                        ))}
                    </TooltipProvider>
                     {hiddenMembersCount > 0 && (
                        <Avatar className="h-8 w-8 border-2 border-card">
                           <AvatarFallback>+{hiddenMembersCount}</AvatarFallback>
                        </Avatar>
                    )}
                </div>
                <Button variant="outline" size="sm">View</Button>
            </CardFooter>
        </Card>
    );
}
