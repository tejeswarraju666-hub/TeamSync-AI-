'use client';

import type { TeamMember } from "@/lib/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Mail, Briefcase, Copy, Shield, ShieldCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "../ui/button";
import { getInitials } from "@/lib/utils";

interface TeamMemberCardProps {
    member: TeamMember;
}

export function TeamMemberCard({ member }: TeamMemberCardProps) {
    const { toast } = useToast();

    const copyInviteCode = () => {
        if(member.teamInviteCode) {
            navigator.clipboard.writeText(member.teamInviteCode);
            toast({
                title: 'Copied to Clipboard!',
                description: 'The invite code has been copied.'
            })
        }
    }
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
                        {member.role === 'admin' ? (
                            <ShieldCheck className="h-4 w-4 text-primary" />
                        ) : (
                            <Briefcase className="h-4 w-4" />
                        )}
                        <span>{member.role === 'admin' ? 'Admin' : 'Developer'}</span>
                    </div>
                </div>
                {member.teamInviteCode && (
                    <div className="mt-4 w-full">
                        <p className="text-xs text-muted-foreground mb-1">Invite Code</p>
                        <div className="flex items-center justify-center gap-2 bg-muted p-2 rounded-md">
                            <span className="font-mono text-sm">{member.teamInviteCode}</span>
                            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={copyInviteCode}>
                                <Copy className="h-4 w-4"/>
                            </Button>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
