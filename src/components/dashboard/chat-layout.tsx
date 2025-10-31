'use client';
import { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, Send } from "lucide-react";
import type { ChatMessage, TeamMember } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useFirebase } from '@/firebase';
import { collection, serverTimestamp, Timestamp } from 'firebase/firestore';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { format } from 'date-fns';


interface ChatLayoutProps {
  messages: ChatMessage[];
  team: TeamMember[];
  currentUser?: TeamMember;
  isLoading: boolean;
}

export function ChatLayout({ messages, team, currentUser, isLoading }: ChatLayoutProps) {
  const { firestore } = useFirebase();
  const [newMessage, setNewMessage] = useState('');

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !currentUser || !firestore) return;

    const messagesColRef = collection(firestore, 'chatRooms', 'general', 'messages');

    addDocumentNonBlocking(messagesColRef, {
      authorName: currentUser.name,
      authorAvatarUrl: currentUser.avatarUrl,
      authorInitials: currentUser.initials,
      message: newMessage,
      timestamp: serverTimestamp(),
    });

    setNewMessage('');
  };
  
  const formatTimestamp = (timestamp: any) => {
    if (timestamp instanceof Timestamp) {
      return format(timestamp.toDate(), 'p');
    }
    return 'Just now';
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 h-[calc(100vh-8rem)] gap-4">
      {/* Team List */}
      <div className="hidden md:flex flex-col border-r-2 border-border">
        <div className="p-4 border-b-2 border-border">
          <h2 className="text-xl font-bold font-headline">Team Chat</h2>
        </div>
        <ScrollArea className="flex-1">
          <div className="p-4 space-y-4">
            {team.map((member) => (
              <div key={member.name} className="flex items-center gap-3">
                <Avatar className="h-10 w-10 border-2 border-black">
                  <AvatarImage src={member.avatarUrl} alt={member.name} data-ai-hint="person face" />
                  <AvatarFallback>{member.initials}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">{member.name}</p>
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-green-500"></span>
                    <span className="text-xs text-muted-foreground">Online</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Chat Area */}
      <div className="md:col-span-2 lg:col-span-3 flex flex-col h-full bg-card rounded-xl">
        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4">
            {isLoading && (
              <div className="flex justify-center items-center h-full">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            )}
            {!isLoading && messages.map((msg) => {
              const isCurrentUserMsg = msg.author.name === currentUser?.name;
              return (
                <div
                  key={msg.id}
                  className={cn(
                    "flex items-end gap-2",
                    isCurrentUserMsg ? "justify-end" : "justify-start"
                  )}
                >
                  {!isCurrentUserMsg && (
                    <Avatar className="h-8 w-8 border-2 border-black">
                       <AvatarImage src={msg.author.avatarUrl} alt={msg.author.name} data-ai-hint="person face" />
                       <AvatarFallback>{msg.author.initials}</AvatarFallback>
                    </Avatar>
                  )}
                  <div
                    className={cn(
                      "max-w-xs lg:max-w-md rounded-lg p-3 text-sm",
                      isCurrentUserMsg
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    )}
                  >
                    {!isCurrentUserMsg && <p className="font-semibold text-xs mb-1">{msg.author.name}</p>}
                    <p>{msg.message}</p>
                    <p className={cn("text-xs mt-1", isCurrentUserMsg ? "text-primary-foreground/70" : "text-muted-foreground/70")}>
                        {formatTimestamp(msg.timestamp)}
                    </p>
                  </div>
                  {isCurrentUserMsg && currentUser && (
                    <Avatar className="h-8 w-8 border-2 border-black">
                      <AvatarImage src={currentUser.avatarUrl} alt={currentUser.name} data-ai-hint="person face"/>
                      <AvatarFallback>{currentUser.initials}</AvatarFallback>
                    </Avatar>
                  )}
                </div>
              );
            })}
          </div>
        </ScrollArea>
        <div className="p-4 border-t-2 border-border">
          <form onSubmit={handleSendMessage} className="flex items-center gap-2">
            <Input
              placeholder="Type a message..."
              className="flex-1"
              autoComplete="off"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              disabled={!currentUser}
            />
            <Button type="submit" size="icon" disabled={!currentUser || !newMessage.trim()}>
              <Send className="h-4 w-4" />
              <span className="sr-only">Send</span>
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
