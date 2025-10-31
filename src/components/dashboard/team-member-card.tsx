'use client';

import type { TeamMember } from "@/lib/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Mail, Briefcase } from "lucide-react";

interface TeamMemberCardProps {
    member: TeamMember;
}

const getInitials = (name: string) => {
    if (!name) return '';
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
}


export function TeamMemberCard({ member }: TeamMemberCardProps) {
    return (
        <Card>
            <CardContent className="flex flex-col items-center text-center p-6">
                <Avatar className="h-24 w-24 mb-4">
                    <AvatarImage src={member.avatarUrl} alt={member.name} data-ai-hint="person face" />
                    <AvatarFallback>{getInitials(member.name)}</AvatarFallback>
                </Avatar>
                <h3 className="text-xl font-semibold font-headline">{member.name}</h3>
                <div className="space-y-2 mt-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4" />
                        <span>{member.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Briefcase className="h-4 w-4" />
                        <span>{member.role || 'Developer'}</span>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
