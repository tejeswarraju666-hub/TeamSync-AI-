'use client';

import { ChatLayout } from "@/components/dashboard/chat-layout";
import { useCollection, useFirebase, useMemoFirebase, useUser } from "@/firebase";
import { collection, query, orderBy } from 'firebase/firestore';
import { TeamMember, ChatMessage as ChatMessageType } from "@/lib/types";
import { teamMembers as staticTeamMembers } from "@/lib/data";

export default function ChatPage() {
  const { firestore } = useFirebase();
  const { user } = useUser();
  
  const messagesQuery = useMemoFirebase(() => {
    // Only create the query if the user is authenticated and firestore is available.
    if (!firestore || !user) return null;
    return query(collection(firestore, 'chatRooms', 'general', 'messages'), orderBy('timestamp', 'asc'));
  }, [firestore, user]);

  const { data: messages, isLoading } = useCollection<Omit<ChatMessageType, 'id' | 'author'>>(messagesQuery);

  const currentUser: TeamMember | undefined = user ? {
    name: user.displayName || user.email || 'Anonymous',
    avatarUrl: user.photoURL || staticTeamMembers[0].avatarUrl, // fallback avatar
    initials: user.displayName ? user.displayName.charAt(0).toUpperCase() : (user.email ? user.email.charAt(0).toUpperCase() : 'A')
  } : undefined;

  const enrichedMessages = messages?.map(msg => {
    const author = staticTeamMembers.find(member => member.name === msg.authorName) || {
      name: msg.authorName,
      avatarUrl: staticTeamMembers[0].avatarUrl,
      initials: msg.authorName.charAt(0)
    };
    return { ...msg, id: msg.id, author };
  }) || [];


  return <ChatLayout messages={enrichedMessages as ChatMessageType[]} team={staticTeamMembers} currentUser={currentUser} isLoading={isLoading} />;
}
