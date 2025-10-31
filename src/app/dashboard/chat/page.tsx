import { ChatLayout } from "@/components/dashboard/chat-layout";
import { chatMessages, teamMembers } from "@/lib/data";

export default function ChatPage() {
  return <ChatLayout messages={chatMessages} team={teamMembers} />;
}
