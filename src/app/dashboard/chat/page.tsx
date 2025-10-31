'use client';

import { useMemo } from 'react';
import { ChatLayout } from "@/components/dashboard/chat-layout";
import { useCollection, useFirebase, useMemoFirebase, useUser } from "@/firebase";
import { collection, query, orderBy } from 'firebase/firestore';
import { TeamMember, ChatMessage as ChatMessageType } from "@/lib/types";

export default function ChatPage() {
  const { firestore } = useFirebase();
  const { user } = useUser();
  
  const messagesQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    // Query messages from a specific, public chat room.
    return query(collection(firestore, 'chatRooms', 'general', 'messages'), orderBy('timestamp', 'asc'));
  }, [firestore, user]);

  const { data: messages, isLoading: isLoadingMessages } = useCollection<Omit<ChatMessageType, 'id' | 'author'>>(messagesQuery);
  
  // Since we cannot query all users, we derive the team from the message authors.
  // This is a temporary measure for demonstration. A real app would manage members in the chatRoom document.
  const team: TeamMember[] = useMemo(() => {
    if (!messages) return [];
    const members: { [key: string]: TeamMember } = {};
    messages.forEach(msg => {
      if (!members[msg.authorName]) {
        members[msg.authorName] = {
          name: msg.authorName,
          avatarUrl: `https://i.pravatar.cc/150?u=${msg.authorName}`, // Generate consistent avatar
          initials: msg.authorName.charAt(0).toUpperCase()
        };
      }
    });
    return Object.values(members);
  }, [messages]);

  const currentUser: TeamMember | undefined = user ? {
    name: user.displayName || user.email || 'Anonymous',
    avatarUrl: user.photoURL || `https://i.pravatar.cc/150?u=${user.uid}`, // fallback avatar
    initials: user.displayName ? user.displayName.charAt(0).toUpperCase() : (user.email ? user.email.charAt(0).toUpperCase() : 'A')
  } : undefined;

  const enrichedMessages = messages?.map(msg => {
    // Find author from the dynamically generated team list or create a fallback.
    const author = team.find(t => t.name === msg.authorName) || {
      name: msg.authorName,
      avatarUrl: `https://i.pravatar.cc/150?u=${msg.authorName}`,
      initials: msg.authorName.charAt(0)
    };
    return { ...msg, id: msg.id, author };
  }) || [];


  return <ChatLayout messages={enrichedMessages as ChatMessageType[]} team={team} currentUser={currentUser} isLoading={isLoadingMessages} />;
}
