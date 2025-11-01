'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCollection, useFirebase, useUser, useMemoFirebase } from '@/firebase';
import { collection, query } from 'firebase/firestore';
import { Loader2, Shield, ShieldCheck } from 'lucide-react';
import type { TeamMember } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getInitials } from '@/lib/utils';
import { UserRoleSwitcher } from '@/components/dashboard/admin/user-role-switcher';
import { useUserRole } from '@/hooks/use-user-role';

export default function AdminPage() {
    const router = useRouter();
    const { firestore } = useFirebase();
    const { user: currentUser, isUserLoading } = useUser();
    const { role: currentUserRole, isLoading: isRoleLoading } = useUserRole();

    const usersQuery = useMemoFirebase(() => {
        if (!firestore || !currentUser) return null;
        return query(collection(firestore, 'users'));
    }, [firestore, currentUser]);

    const { data: users, isLoading: isUsersLoading } = useCollection<TeamMember>(usersQuery);

    useEffect(() => {
        if (!isUserLoading && !currentUser) {
            router.replace('/login');
        }
        // Redirect if the role is loaded and the user is not an admin.
        if (!isUserLoading && !isRoleLoading && currentUser && currentUserRole !== 'admin') {
            router.replace('/dashboard');
        }
    }, [currentUser, isUserLoading, currentUserRole, isRoleLoading, router]);

    const isLoading = isUserLoading || isRoleLoading || isUsersLoading;

    if (isLoading || !currentUser) {
        return (
            <div className="flex h-full w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }
    
    // Final check to prevent flashing content for non-admins before redirect
    if (currentUserRole !== 'admin') {
        return null;
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold font-headline tracking-tight">Admin Panel</h1>
                <p className="text-muted-foreground">Manage user roles and application settings.</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>User Management</CardTitle>
                    <CardDescription>Grant or revoke administrator privileges for users.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>User</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead className='text-center'>Current Role</TableHead>
                                <TableHead className="text-right">Set Admin</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {users?.map((user) => (
                                <TableRow key={user.id}>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <Avatar className="h-10 w-10">
                                                
                                                <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                                            </Avatar>
                                            <span className="font-medium">{user.name}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>{user.email}</TableCell>
                                     <TableCell className="text-center">
                                        {user.role === 'admin' ? (
                                            <div className="inline-flex items-center gap-1.5 font-semibold text-primary">
                                                <ShieldCheck className="h-4 w-4"/> Admin
                                            </div>
                                        ) : (
                                            <div className="inline-flex items-center gap-1.5 text-muted-foreground">
                                                <Shield className="h-4 w-4"/> User
                                            </div>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <UserRoleSwitcher 
                                            targetUserId={user.id}
                                            isCurrentUser={user.id === currentUser?.uid}
                                            currentRole={user.role || 'user'}
                                        />
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
