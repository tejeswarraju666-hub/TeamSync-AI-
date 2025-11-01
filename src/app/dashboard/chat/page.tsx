'use client';

import { useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { ChatLayout } from "@/components/dashboard/chat-layout";
import { useCollection, useFirebase, useMemoFirebase, useUser } from "@/firebase";
import { collection, query, orderBy } from 'firebase/firestore';
import { TeamMember, ChatMessage as ChatMessageType } from "@/lib/types";
import { Loader2 } from 'lucide-react';

// Helper to get initials from a name
const getInitials = (name: string) => {
    if (!name) return '';
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
}


export default function ChatPage() {
  const router = useRouter();
  const { firestore } = useFirebase();
  const { user, isUserLoading: isAuthLoading } = useUser();
  
  const messagesQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    // In a real app, you might want to get the chatRoomId from the URL or state
    return query(collection(firestore, 'chatRooms', 'general', 'messages'), orderBy('timestamp', 'asc'));
  }, [firestore, user]);

  const usersQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(collection(firestore, 'users'));
  }, [firestore, user]);

  const { data: messages, isLoading: isLoadingMessages } = useCollection<Omit<ChatMessageType, 'id' | 'author'>>(messagesQuery);
  const { data: team, isLoading: isLoadingTeam } = useCollection<TeamMember>(usersQuery);

  useEffect(() => {
    if (!isAuthLoading && !user) {
        router.replace('/login');
    }
  }, [user, isAuthLoading, router]);

  const currentUser: TeamMember | undefined = user ? {
    id: user.uid,
    name: user.displayName || user.email || 'Anonymous',
    avatarUrl: user.photoURL || '',
    initials: getInitials(user.displayName || user.email || 'A'),
    email: user.email || '',
    username: user.displayName || '',
    role: 'user'
  } : undefined;

  const enrichedMessages = useMemo(() => {
      if (!messages) return [];
      return messages.map(msg => ({
          ...msg,
          id: msg.id,
          author: {
              name: msg.authorName,
              avatarUrl: msg.authorAvatarUrl,
              initials: msg.authorInitials,
          }
      }))
  }, [messages])

  const isLoading = isLoadingMessages || isLoadingTeam || isAuthLoading;
  
  if (isLoading || !user) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return <ChatLayout messages={enrichedMessages as ChatMessageType[]} team={team || []} currentUser={currentUser} isLoading={isLoading} />;
}
