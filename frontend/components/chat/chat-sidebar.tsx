"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import type { Conversation } from "@/lib/types";
import { Search } from "lucide-react";

interface ChatSidebarProps {
  conversations: Conversation[];
  selectedUserId: string | null;
  onSelectConversation: (userId: string) => void;
}

function formatTime(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days === 0) {
    return date.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  } else if (days === 1) {
    return "Ontem";
  } else if (days < 7) {
    return date.toLocaleDateString("pt-BR", { weekday: "short" });
  }
  return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
}

export function ChatSidebar({
  conversations,
  selectedUserId,
  onSelectConversation,
}: ChatSidebarProps) {
  return (
    <div className="flex h-full w-100 flex-col border-r border-border bg-card">
      <div className="border-b border-border p-4">
        <h1 className="mb-4 text-xl font-semibold text-foreground">
          Mensagens
        </h1>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar conversa..."
            className="pl-9 bg-muted/50 border-0 focus-visible:ring-1 focus-visible:ring-ring"
          />
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2">
          {conversations.map((conversation) => (
            <button
              key={conversation.user.phone}
              onClick={() => onSelectConversation(conversation.user.phone)}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg p-3 text-left transition-colors hover:bg-muted/50",
                selectedUserId === conversation.user.phone && "bg-muted",
              )}
            >
              <div className="relative">
                <Avatar className="h-12 w-12">
                  <AvatarImage
                    // src={"/placeholder.svg"}
                    alt={conversation.user.phone}
                  />
                  <AvatarImage src={undefined} alt={conversation.user.phone} />
                  <AvatarFallback className="bg-primary/10 text-primary">
                    {/*{conversation.user.phone}*/}
                    {/*{conversation.user.phone}*/}
                    {conversation.user.phone.slice(1, 3).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                {conversation.user.isOnline && (
                  <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-card bg-emerald-500" />
                )}
              </div>

              <div className="flex-1 overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-foreground">
                    {conversation.user.phone}
                  </span>
                  {conversation.lastMessage && (
                    <span className="text-xs text-muted-foreground">
                      {formatTime(conversation.lastMessage.timestamp)}
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <p className="truncate text-sm text-muted-foreground">
                    {conversation.lastMessage?.content ||
                      "Nenhuma mensagem ainda"}
                  </p>
                  {conversation.unreadCount > 0 && (
                    <span className="ml-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-medium text-primary-foreground">
                      {conversation.unreadCount}
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
