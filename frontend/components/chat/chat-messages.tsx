"use client";

import { useEffect, useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import type { Message, User } from "@/lib/types";

interface ChatMessagesProps {
  messages: Message[];
  currentUserId: string;
  currentUser: User;
  otherUser: User;
}

export function ChatMessages({
  messages,
  currentUserId,
  currentUser,
  otherUser,
}: ChatMessagesProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getUser = (senderId: string) => {
    return senderId === currentUserId ? currentUser : otherUser;
  };

  return (
    <div className="flex-1 overflow-y-auto bg-muted/30 px-4 py-6">
      <div className="mx-auto flex max-w-3xl flex-col gap-4">
        {messages.map((message) => {
          const isCurrentUser = message.senderId === currentUserId;
          const user = getUser(message.senderId);

          return (
            <div
              key={message.id}
              className={cn(
                "flex items-end gap-2",
                isCurrentUser ? "flex-row-reverse" : "flex-row",
              )}
            >
              <Avatar className="h-8 w-8 shrink-0">
                {/*<AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.name} />*/}
                <AvatarImage src={undefined} alt={user.phone} />
                <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                  {user.phone.slice(1, 3).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div
                className={cn(
                  "flex max-w-[70%] flex-col gap-1",
                  isCurrentUser ? "items-end" : "items-start",
                )}
              >
                <div
                  className={cn(
                    "rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                    isCurrentUser
                      ? "rounded-br-md bg-primary text-primary-foreground"
                      : "rounded-bl-md bg-card text-card-foreground shadow-sm",
                  )}
                >
                  {message.content}
                </div>
                <span className="px-1 text-[10px] text-muted-foreground">
                  {formatTime(message.timestamp)}
                </span>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>
    </div>
  );
}
