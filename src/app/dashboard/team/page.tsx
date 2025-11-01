'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Loader2, Mail, PlusCircle } from 'lucide-react';
import { TeamMemberCard } from '@/components/dashboard/team-member-card';
import type { TeamMember } from '@/lib/types';
import { useCollection, useFirebase, useMemoFirebase, useUser } from '@/firebase';
import { collection, query } from 'firebase/firestore';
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
import { useToast } from '@/hooks/use-toast';

export default function TeamPage() {
    const router = useRouter();
    const { firestore } = useFirebase();
    const { user, isUserLoading: isAuthLoading } = useUser();
    const [open, setOpen] = useState(false);
    const [inviteEmail, setInviteEmail] = useState('');
    const { toast } = useToast();

    const usersQuery = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        return query(collection(firestore, 'users'));
    }, [firestore, user]);

    const { data: users, isLoading } = useCollection<TeamMember>(usersQuery);

    useEffect(() => {
        if (!isAuthLoading && !user) {
            router.replace('/login');
        }
    }, [user, isAuthLoading, router]);
    
    const handleSendInvite = (e: React.FormEvent) => {
        e.preventDefault();
        // In a real app, you'd call a backend function here to send an email.
        // For now, we'll just show a toast notification.
        
        toast({
            title: 'Invite Sent!',
            description: `An invitation has been sent to ${inviteEmail}.`,
        });

        setInviteEmail('');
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
                    <h1 className="text-3xl font-bold font-headline tracking-tight">Team Members</h1>
                    <p className="text-muted-foreground">Manage your team and their roles.</p>
                </div>
                 <Dialog open={open} onOpenChange={setOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Invite Member
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
                         <form onSubmit={handleSendInvite}>
                            <DialogHeader>
                                <DialogTitle>Invite a Team Member</DialogTitle>
                                <DialogDescription>
                                    Enter the email address of the person you want to invite to your team.
                                </DialogDescription>
                            </DialogHeader>
                           
                            <div className="grid gap-4 py-4">
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="email" className="text-right">
                                        Email
                                    </Label>
                                    <div className="relative col-span-3">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            id="email"
                                            type="email"
                                            placeholder="name@example.com"
                                            value={inviteEmail}
                                            onChange={(e) => setInviteEmail(e.target.value)}
                                            className="pl-10"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>
                            <DialogFooter>
                                <Button type="submit">Send Invite</Button>
                            </DialogFooter>
                         </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {users?.map((member) => (
                    <TeamMemberCard key={member.id} member={member} />
                ))}
            </div>
        </div>
    );
}
