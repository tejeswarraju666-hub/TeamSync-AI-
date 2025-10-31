'use client';

import { useMemo } from 'react';
import { ChatLayout } from "@/components/dashboard/chat-layout";
import { useCollection, useFirebase, useMemoFirebase, useUser } from "@/firebase";
import { collection, query, orderBy } from 'firebase/firestore';
import { TeamMember, ChatMessage as ChatMessageType } from "@/lib/types";

// Helper to get initials from a name
const getInitials = (name: string) => {
    if (!name) return '';
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
}


export default function ChatPage() {
  const { firestore } = useFirebase();
  const { user } = useUser();
  
  const messagesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    // In a real app, you might want to get the chatRoomId from the URL or state
    return query(collection(firestore, 'chatRooms', 'general', 'messages'), orderBy('timestamp', 'asc'));
  }, [firestore]);

  const { data: messages, isLoading: isLoadingMessages } = useCollection<Omit<ChatMessageType, 'id' | 'author'>>(messagesQuery);
  
  const team: TeamMember[] = useMemo(() => {
    if (!messages) return [];
    const members: { [key: string]: TeamMember } = {};
    messages.forEach(msg => {
      if (!members[msg.authorName]) {
        members[msg.authorName] = {
          id: msg.authorName, // In a real app this would be a user ID
          name: msg.authorName,
          avatarUrl: msg.authorAvatarUrl,
          initials: msg.authorInitials,
          email: '', // Not available in message data
          role: 'Member' // Not available in message data
        };
      }
    });
    return Object.values(members);
  }, [messages]);

  const currentUser: TeamMember | undefined = user ? {
    id: user.uid,
    name: user.displayName || user.email || 'Anonymous',
    avatarUrl: user.photoURL || '',
    initials: getInitials(user.displayName || user.email || 'A'),
    email: user.email || '',
    role: 'Member'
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


  return <ChatLayout messages={enrichedMessages as ChatMessageType[]} team={team} currentUser={currentUser} isLoading={isLoadingMessages} />;
}
