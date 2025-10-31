'use client';

import { ChatLayout } from "@/components/dashboard/chat-layout";
import { useCollection, useFirebase, useMemoFirebase, useUser } from "@/firebase";
import { collection, query, orderBy } from 'firebase/firestore';
import { TeamMember, ChatMessage as ChatMessageType } from "@/lib/types";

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
    avatarUrl: user.photoURL || `https://i.pravatar.cc/150?u=${user.uid}`, // fallback avatar
    initials: user.displayName ? user.displayName.charAt(0).toUpperCase() : (user.email ? user.email.charAt(0).toUpperCase() : 'A')
  } : undefined;

  const enrichedMessages = messages?.map(msg => {
    const author = {
      name: msg.authorName,
      avatarUrl: `https://i.pravatar.cc/150?u=${msg.authorName}`,
      initials: msg.authorName.charAt(0)
    };
    return { ...msg, id: msg.id, author };
  }) || [];


  return <ChatLayout messages={enrichedMessages as ChatMessageType[]} team={[]} currentUser={currentUser} isLoading={isLoading} />;
}
