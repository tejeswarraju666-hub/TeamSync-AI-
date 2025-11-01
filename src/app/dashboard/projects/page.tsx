'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { PlusCircle, Loader2 } from 'lucide-react';
import { useCollection, useFirebase, useMemoFirebase, useUser } from '@/firebase';
import { collection, query, getDocs } from 'firebase/firestore';
import type { Project, TeamMember } from '@/lib/types';
import { ProjectCard } from '@/components/dashboard/project-card';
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
import { Textarea } from '@/components/ui/textarea';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';

export default function ProjectsPage() {
    const router = useRouter();
    const { firestore } = useFirebase();
    const { user, isUserLoading: isAuthLoading } = useUser();
    const [open, setOpen] = useState(false);
    const [newProject, setNewProject] = useState({ title: '', description: '' });

    const projectsQuery = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        return query(collection(firestore, 'projects'));
    }, [firestore, user]);

    const { data: projects, isLoading } = useCollection<Project>(projectsQuery);

    useEffect(() => {
        if (!isAuthLoading && !user) {
            router.replace('/login');
        }
    }, [user, isAuthLoading, router]);
    
    const handleCreateProject = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!firestore || !newProject.title || !user) return;

        const usersCollectionRef = collection(firestore, 'users');
        const usersSnapshot = await getDocs(usersCollectionRef);
        const users = usersSnapshot.docs.map(doc => doc.data() as TeamMember);

        let projectMembers: Pick<TeamMember, 'name' | 'avatarUrl' | 'initials'>[] = [];
        if (users.length > 0) {
             const shuffledUsers = users.sort(() => 0.5 - Math.random());
            const memberCount = Math.min(users.length, 2); // Assign up to 2 members
            projectMembers = shuffledUsers.slice(0, memberCount).map(u => ({
                name: u.name,
                avatarUrl: u.avatarUrl,
                initials: u.initials
            }));
        }

        addDocumentNonBlocking(collection(firestore, 'projects'), {
            ...newProject,
            status: 'On Track',
            progress: 0,
            members: projectMembers,
        });

        setNewProject({ title: '', description: '' });
        setOpen(false);
    }


    if (isLoading || isAuthLoading || !user) {
        return (
            <div className="flex h-full w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }
    
    return (
        <div className="space-y-6">
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-3xl font-bold font-headline tracking-tight">Projects</h1>
                    <p className="text-muted-foreground">Manage and track all your team's projects.</p>
                </div>
                 <Dialog open={open} onOpenChange={setOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <PlusCircle className="mr-2 h-4 w-4" />
                            New Project
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                            <DialogTitle>Create New Project</DialogTitle>
                            <DialogDescription>
                                Fill in the details for your new project. Click save when you're done.
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleCreateProject}>
                            <div className="grid gap-4 py-4">
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="title" className="text-right">
                                        Title
                                    </Label>
                                    <Input
                                        id="title"
                                        value={newProject.title}
                                        onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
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
                                        value={newProject.description}
                                        onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                                        className="col-span-3"
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button type="submit">Save project</Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {projects?.map((project) => (
                    <ProjectCard key={project.id} project={project} />
                ))}
            </div>
        </div>
    );
}
